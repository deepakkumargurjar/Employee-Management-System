
import express from "express";
import authMiddleware from "../middleware/authMiddleware.js";
import roleMiddleware from "../middleware/roleMiddleware.js";

import {
  addHR,
  getHREmployees,
  getHRDepartments,
} from "../controllers/hrController.js";

const router = express.Router();

// Admin can create HR account
router.post(
  "/add",
  authMiddleware,
  roleMiddleware(["admin"]),
  addHR
);

// HR can view all employees
router.get(
  "/employees",
  authMiddleware,
  roleMiddleware(["hr"]),
  getHREmployees
);

// HR can view all departments
router.get(
  "/departments",
  authMiddleware,
  roleMiddleware(["hr"]),
  getHRDepartments
);

export default router;
