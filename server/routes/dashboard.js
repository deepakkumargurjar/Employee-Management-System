
import express from "express";
import authMiddleware from "../middleware/authMiddleware.js";
import roleMiddleware from "../middleware/roleMiddleware.js";
import { getDashboardSummary } from "../controllers/dashboardController.js";

const router = express.Router();

router.get(
  "/summary",
  authMiddleware,
  roleMiddleware(["admin"]),
  getDashboardSummary
);

export default router;
