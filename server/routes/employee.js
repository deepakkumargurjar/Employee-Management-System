
import express from "express";

import authMiddleware from "../middleware/authMiddleware.js";
import roleMiddleware from "../middleware/roleMiddleware.js";

import {
  addEmployee,
  getEmployees,
  getEmployee,
  updateEmployee,
  fetchEmployeesByDepId,
  deleteEmployee,
  upload,
} from "../controllers/employeeController.js";

const router = express.Router();

router.get(
  "/",
  authMiddleware,
  roleMiddleware(["admin"]),
  getEmployees
);

router.post(
  "/add",
  authMiddleware,
  roleMiddleware(["admin"]),
  upload.single("image"),
  addEmployee
);

router.get(
  "/department/:id",
  authMiddleware,
  fetchEmployeesByDepId
);

router.get(
  "/:id",
  authMiddleware,
  getEmployee
);

router.put(
  "/:id",
  authMiddleware,
  roleMiddleware(["admin"]),
  updateEmployee
);

router.delete(
  "/:id",
  authMiddleware,
  roleMiddleware(["admin"]),
  deleteEmployee
);

export default router;
