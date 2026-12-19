
import express from "express";
import authMiddleware from "../middleware/authMiddleware.js";

import {
  getChatUsers,
  getMessages,
  markMessagesAsRead,
  createGroup,
  getGroups,
  addGroupMembers,
  removeGroupMember,
  updateGroupPermissions,
  deleteGroup,
  getGroupMessages,
  sendGroupMessage,
  markGroupMessagesAsRead,
} from "../controllers/chatController.js";

const router = express.Router();

router.get("/users", authMiddleware, getChatUsers);

router.get("/messages/:receiverId", authMiddleware, getMessages);

router.put("/read/:senderId", authMiddleware, markMessagesAsRead);

router.post("/groups", authMiddleware, createGroup);

router.get("/groups", authMiddleware, getGroups);

router.put(
  "/groups/:groupId/members",
  authMiddleware,
  addGroupMembers
);

router.delete(
  "/groups/:groupId/members/:memberId",
  authMiddleware,
  removeGroupMember
);

router.put(
  "/groups/:groupId/permissions",
  authMiddleware,
  updateGroupPermissions
);

router.delete(
  "/groups/:groupId",
  authMiddleware,
  deleteGroup
);

router.get(
  "/groups/:groupId/messages",
  authMiddleware,
  getGroupMessages
);

router.post(
  "/groups/:groupId/messages",
  authMiddleware,
  sendGroupMessage
);

router.put(
  "/groups/:groupId/read",
  authMiddleware,
  markGroupMessagesAsRead
);

export default router;
