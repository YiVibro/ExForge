module.exports = {
  apps: [
    {
      name: "api",
      cwd: "./apps/api",
      script: "dist/server.js",
      env: {
        NODE_ENV: "production",
      },
      max_memory_restart: "300M",
    },
    {
      name: "worker",
      cwd: "./apps/worker",
      script: "dist/worker.js",
      env: {
        NODE_ENV: "production",
        // t2.micro has 1GB RAM total — keep this at 1 until you
        // upgrade the instance or confirm headroom under load.
        WORKER_CONCURRENCY: "1",
      },
      max_memory_restart: "300M",
    },
  ],
};
