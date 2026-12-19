
import express from "express";

import {
  login,
  verify,
  updateProfile,
} from "../controllers/authController.js";

import authMiddleware from "../middleware/authMiddleware.js";

const router = express.Router();

router.post("/login", login);

router.get("/verify", authMiddleware, verify);

// Update User Profile
router.put("/update-profile", authMiddleware, updateProfile);

export default router;
