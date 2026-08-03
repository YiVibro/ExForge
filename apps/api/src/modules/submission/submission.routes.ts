import { Router } from "express";
import { SubmissionController } from "./submission.controller";

const router = Router();
const controller = new SubmissionController();

router.post("/submissions", controller.create);

export default router;
