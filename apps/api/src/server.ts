import express from "express";
import { createServer } from "http";
import { env } from "./config/env";
import { initSocket } from "./infra/socket";
import submissionRoutes from "./modules/submission/submission.routes";
import statusRoutes from "./modules/status/status.routes";

const app = express();
app.use(express.json());

app.get("/health", (_req, res) => res.json({ status: "ok" }));
app.use("/api", submissionRoutes);
app.use("/api", statusRoutes);

const httpServer = createServer(app);
initSocket(httpServer);

httpServer.listen(env.PORT, () => {
  // eslint-disable-next-line no-console
  console.log(`API listening on :${env.PORT} [${env.NODE_ENV}]`);
});
