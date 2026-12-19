
import express from "express";
import authMiddleware from "../middleware/authMiddleware.js";
import roleMiddleware from "../middleware/roleMiddleware.js";

import {
  AddSalary,
  getSalary,
  downloadSalarySlip,
} from "../controllers/salaryControllers.js";

const router = express.Router();

// Admin: Add Salary + Automatically Generate PDF
router.post(
  "/add",
  authMiddleware,
  roleMiddleware(["admin"]),
  AddSalary
);

// Admin or Employee: Download Salary Slip PDF
router.get(
  "/slip/:salaryId",
  authMiddleware,
  downloadSalarySlip
);

// Admin or Employee: Get Salary Records
router.get(
  "/:id",
  authMiddleware,
  getSalary
);

export default router;
