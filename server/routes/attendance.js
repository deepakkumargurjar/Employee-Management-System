
import express from "express";
import authMiddleware from "../middleware/authMiddleware.js";
import roleMiddleware from "../middleware/roleMiddleware.js";

import {
  checkIn,
  checkOut,
  getMyAttendance,
  getAllAttendance,
  getMonthlyAttendanceReport,
} from "../controllers/attendanceController.js";

const router = express.Router();

// Employee Check In
router.post(
  "/check-in",
  authMiddleware,
  roleMiddleware(["employee"]),
  checkIn
);

// Employee Check Out
router.post(
  "/check-out",
  authMiddleware,
  roleMiddleware(["employee"]),
  checkOut
);

// Employee Attendance History
router.get(
  "/my-attendance",
  authMiddleware,
  roleMiddleware(["employee"]),
  getMyAttendance
);

// Admin & HR: All Employees Attendance
router.get(
  "/all",
  authMiddleware,
  roleMiddleware(["admin", "hr"]),
  getAllAttendance
);

// Admin Only: Monthly Attendance Report
router.get(
  "/monthly-report",
  authMiddleware,
  roleMiddleware(["admin"]),
  getMonthlyAttendanceReport
);

export default router;
