import type { Server as HttpServer } from "http";
import { Server } from "socket.io";
import { SOCKET_EVENTS, type ExecutionResult } from "@code-exec/shared";

let io: Server | undefined;

export function initSocket(httpServer: HttpServer): Server {
  io = new Server(httpServer, {
    cors: { origin: "*" }, // tighten before any real deployment
  });

  io.on("connection", (socket) => {
    socket.on(SOCKET_EVENTS.JOB_SUBSCRIBE, ({ jobId }: { jobId: string }) => {
      // Room-per-job: keeps result delivery scoped to the client
      // that submitted it, without broadcasting to everyone.
      socket.join(jobId);
    });
  });

  return io;
}

export function emitJobUpdate(result: ExecutionResult): void {
  if (!io) return;
  io.to(result.jobId).emit(SOCKET_EVENTS.JOB_UPDATE, result);
}
