
import express from "express";
import authMiddleware from "../middleware/authMiddleware.js";
import roleMiddleware from "../middleware/roleMiddleware.js";

import {
  addLeave,
  getLeave,
  getLeaves,
  updateLeaveStatus,
} from "../controllers/leaveController.js";

const router = express.Router();

// Employee: Apply for leave
router.post(
  "/add",
  authMiddleware,
  roleMiddleware(["employee"]),
  addLeave
);

// Admin & HR: Get all employee leaves
router.get(
  "/",
  authMiddleware,
  roleMiddleware(["admin", "hr"]),
  getLeaves
);

// Employee: Get own leaves
router.get(
  "/:id",
  authMiddleware,
  roleMiddleware(["employee"]),
  getLeave
);

// Admin & HR: Approve or reject leave
router.put(
  "/:id/status",
  authMiddleware,
  roleMiddleware(["admin", "hr"]),
  updateLeaveStatus
);

export default router;
