import { Router } from "express";
import { StatusController } from "./status.controller";

const router = Router();
const controller = new StatusController();

router.get("/status/:jobId", controller.get);

export default router;
