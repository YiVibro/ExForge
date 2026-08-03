import Docker from "dockerode";
import { SANDBOX_LIMITS, LANGUAGE_IMAGE_MAP, type SupportedLanguage } from "@code-exec/shared";

const docker = new Docker(); // connects via /var/run/docker.sock by default

export interface RunResult {
  stdout: string;
  stderr: string;
  exitCode: number;
  timedOut: boolean;
}

/**
 * Command to execute submitted code inside the container, per language.
 * Code is passed via stdin to avoid writing to the (read-only) filesystem
 * outside the tmpfs scratch space.
 */
const RUN_COMMAND: Record<SupportedLanguage, string[]> = {
  python: ["python3", "-c"],
  javascript: ["node", "-e"],
};

export async function runInSandbox(
  language: SupportedLanguage,
  code: string,
  stdin: string | undefined,
  timeoutMs: number
): Promise<RunResult> {
  const image = LANGUAGE_IMAGE_MAP[language];
  const [bin, flag] = RUN_COMMAND[language];

  // Security posture (Feature 4): no network, read-only rootfs except
  // a size-capped tmpfs scratch dir, hard memory/cpu/pids ceilings,
  // non-root user. Every one of these is load-bearing — do not relax
  // any of them to "make it easier to debug."
  const container = await docker.createContainer({
    Image: image,
    Cmd: [bin, flag, code],
    AttachStdout: true,
    AttachStderr: true,
    AttachStdin: Boolean(stdin),
    OpenStdin: Boolean(stdin),
    StdinOnce: true,
    User: "1000:1000",
    HostConfig: {
      Memory: parseMemoryToBytes(SANDBOX_LIMITS.memory),
      NanoCpus: Math.round(Number(SANDBOX_LIMITS.cpus) * 1e9),
      PidsLimit: SANDBOX_LIMITS.pidsLimit,
      NetworkMode: SANDBOX_LIMITS.networkMode,
      ReadonlyRootfs: SANDBOX_LIMITS.readOnlyRootfs,
      Tmpfs: { "/tmp": `size=${SANDBOX_LIMITS.tmpfsSizeMb}m` },
      AutoRemove: false, // we remove explicitly after collecting logs
    },
  });

  const stream = await container.attach({
    stream: true,
    stdout: true,
    stderr: true,
    stdin: Boolean(stdin),
  });

  let stdout = "";
  let stderr = "";
  container.modem.demuxStream(
    stream,
    { write: (chunk: Buffer) => (stdout += chunk.toString()) },
    { write: (chunk: Buffer) => (stderr += chunk.toString()) }
  );

  await container.start();
  if (stdin) {
    stream.end(stdin);
  }

  let timedOut = false;
  const timeout = setTimeout(async () => {
    timedOut = true;
    try {
      await container.kill();
    } catch {
      // already stopped — fine
    }
  }, timeoutMs);

  const { StatusCode: exitCode } = await container.wait();
  clearTimeout(timeout);

  try {
    await container.remove({ force: true });
  } catch {
    // best-effort cleanup; a reaper job should sweep orphans periodically
  }

  return { stdout, stderr, exitCode, timedOut };
}

function parseMemoryToBytes(mem: string): number {
  const match = mem.match(/^(\d+)(m|g)$/i);
  if (!match) throw new Error(`Invalid memory limit: ${mem}`);
  const [, num, unit] = match;
  return unit.toLowerCase() === "g" ? Number(num) * 1024 ** 3 : Number(num) * 1024 ** 2;
}
