
import mongoose from "mongoose";
import Chat from "../models/Chat.js";
import User from "../models/User.js";
import ChatGroup from "../models/ChatGroup.js";

const chatSocket = (io, socket) => {
  const userId = socket.user._id.toString();

  socket.on("send_message", async (data, callback) => {
    try {
      const { receiverId, message } = data || {};

      if (
        !mongoose.Types.ObjectId.isValid(receiverId) ||
        !message ||
        typeof message !== "string" ||
        !message.trim()
      ) {
        return callback?.({
          success: false,
          message: "Valid receiver and message are required",
        });
      }

      if (receiverId === userId) {
        return callback?.({
          success: false,
          message: "You cannot send a message to yourself",
        });
      }

      const receiver = await User.findById(receiverId).select("_id");

      if (!receiver) {
        return callback?.({
          success: false,
          message: "Receiver not found",
        });
      }

      const newMessage = await Chat.create({
        sender: userId,
        receiver: receiverId,
        message: message.trim(),
      });

      const savedMessage = await Chat.findById(newMessage._id)
        .populate("sender", "name email role profileImage")
        .populate("receiver", "name email role profileImage");

      io.to(`user:${userId}`).emit("receive_message", savedMessage);
      io.to(`user:${receiverId}`).emit("receive_message", savedMessage);

      return callback?.({
        success: true,
        message: "Message sent successfully",
        data: savedMessage,
      });
    } catch (error) {
      console.error("Send Message Error:", error);

      return callback?.({
        success: false,
        message: "Failed to send message",
      });
    }
  });

  socket.on("typing", async (data) => {
    console.log("TYPING EVENT RECEIVED:", userId, data);

    try {
      const { receiverId } = data || {};

      if (
        !mongoose.Types.ObjectId.isValid(receiverId) ||
        receiverId === userId
      ) {
        return;
      }

      const receiver = await User.findById(receiverId).select("_id");

      if (!receiver) return;

      io.to(`user:${receiverId}`).emit("user_typing", {
        userId,
      });
    } catch (error) {
      console.error("Typing Error:", error);
    }
  });

  socket.on("stop_typing", async (data) => {
    try {
      const { receiverId } = data || {};

      if (
        !mongoose.Types.ObjectId.isValid(receiverId) ||
        receiverId === userId
      ) {
        return;
      }

      io.to(`user:${receiverId}`).emit("user_stop_typing", {
        userId,
      });
    } catch (error) {
      console.error("Stop Typing Error:", error);
    }
  });

  socket.on("join_group", async (data, callback) => {
    try {
      const { groupId } = data || {};

      if (!mongoose.Types.ObjectId.isValid(groupId)) {
        return callback?.({
          success: false,
          message: "Invalid group ID",
        });
      }

      const group = await ChatGroup.findOne({
        _id: groupId,
        members: userId,
      });

      if (!group) {
        return callback?.({
          success: false,
          message: "Group not found or access denied",
        });
      }

      socket.join(`group:${groupId}`);

      return callback?.({
        success: true,
        message: "Joined group successfully",
      });
    } catch (error) {
      console.error("Join Group Error:", error);

      return callback?.({
        success: false,
        message: "Failed to join group",
      });
    }
  });

  socket.on("leave_group", (data, callback) => {
    try {
      const { groupId } = data || {};

      if (!mongoose.Types.ObjectId.isValid(groupId)) {
        return callback?.({
          success: false,
          message: "Invalid group ID",
        });
      }

      socket.leave(`group:${groupId}`);

      return callback?.({
        success: true,
        message: "Left group successfully",
      });
    } catch (error) {
      console.error("Leave Group Error:", error);

      return callback?.({
        success: false,
        message: "Failed to leave group",
      });
    }
  });

  socket.on("group_typing", async (data) => {
    try {
      const { groupId } = data || {};

      if (!mongoose.Types.ObjectId.isValid(groupId)) {
        return;
      }

      const group = await ChatGroup.findOne({
        _id: groupId,
        members: userId,
      }).select("_id");

      if (!group) return;

      socket.to(`group:${groupId}`).emit("group_user_typing", {
        userId,
        groupId,
      });
    } catch (error) {
      console.error("Group Typing Error:", error);
    }
  });

  socket.on("group_stop_typing", async (data) => {
    try {
      const { groupId } = data || {};

      if (!mongoose.Types.ObjectId.isValid(groupId)) {
        return;
      }

      const group = await ChatGroup.findOne({
        _id: groupId,
        members: userId,
      }).select("_id");

      if (!group) return;

      socket.to(`group:${groupId}`).emit("group_user_stop_typing", {
        userId,
        groupId,
      });
    } catch (error) {
      console.error("Group Stop Typing Error:", error);
    }
  });

  socket.on("send_group_message", async (data, callback) => {
    try {
      const { groupId, message } = data || {};

      if (
        !mongoose.Types.ObjectId.isValid(groupId) ||
        !message ||
        typeof message !== "string" ||
        !message.trim()
      ) {
        return callback?.({
          success: false,
          message: "Valid group ID and message are required",
        });
      }

      const group = await ChatGroup.findOne({
        _id: groupId,
        members: userId,
      });

      if (!group) {
        return callback?.({
          success: false,
          message: "You are not a member of this group",
        });
      }

      const newMessage = await Chat.create({
        sender: userId,
        group: groupId,
        message: message.trim(),
        readBy: [userId],
      });

      const savedMessage = await Chat.findById(newMessage._id)
        .populate("sender", "name email role profileImage")
        .populate("readBy", "name");

      await ChatGroup.findByIdAndUpdate(groupId, {
        $set: { updatedAt: new Date() },
      });

      io.to(`group:${groupId}`).emit(
        "receive_group_message",
        savedMessage
      );

      io.to(`user:${userId}`).emit(
        "receive_group_message",
        savedMessage
      );

      return callback?.({
        success: true,
        message: "Group message sent successfully",
        data: savedMessage,
      });
    } catch (error) {
      console.error("Send Group Message Error:", error);

      return callback?.({
        success: false,
        message: "Failed to send message",
      });
    }
  });
};

export default chatSocket;
