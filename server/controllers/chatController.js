
import mongoose from "mongoose";
import Chat from "../models/Chat.js";
import User from "../models/User.js";
import ChatGroup from "../models/ChatGroup.js";

export const getChatUsers = async (req, res) => {
  try {
    const userId = new mongoose.Types.ObjectId(req.user._id);

    const users = await User.find({
      _id: { $ne: userId },
    })
      .select("_id name email role profileImage")
      .lean();

    const latestMessages = await Chat.aggregate([
      {
        $match: {
          group: null,
          $or: [{ sender: userId }, { receiver: userId }],
        },
      },
      {
        $addFields: {
          partnerId: {
            $cond: [
              { $eq: ["$sender", userId] },
              "$receiver",
              "$sender",
            ],
          },
        },
      },
      { $match: { partnerId: { $ne: null } } },
      { $sort: { createdAt: -1 } },
      {
        $group: {
          _id: "$partnerId",
          latestMessageAt: { $first: "$createdAt" },
        },
      },
    ]);

    const unreadMessages = await Chat.aggregate([
      {
        $match: {
          receiver: userId,
          group: null,
          $or: [
            { isRead: false },
            { isRead: { $exists: false } },
          ],
        },
      },
      {
        $group: {
          _id: "$sender",
          unreadCount: { $sum: 1 },
        },
      },
    ]);

    const latestMessageMap = new Map(
      latestMessages.map((item) => [
        String(item._id),
        item.latestMessageAt,
      ])
    );

    const unreadCountMap = new Map(
      unreadMessages.map((item) => [
        String(item._id),
        item.unreadCount,
      ])
    );

    const sortedUsers = users
      .map((chatUser) => ({
        ...chatUser,
        latestMessageAt:
          latestMessageMap.get(String(chatUser._id)) || null,
        unreadCount:
          unreadCountMap.get(String(chatUser._id)) || 0,
      }))
      .sort((a, b) => {
        if (!a.latestMessageAt) return 1;
        if (!b.latestMessageAt) return -1;

        return (
          new Date(b.latestMessageAt) -
          new Date(a.latestMessageAt)
        );
      });

    return res.status(200).json({
      success: true,
      users: sortedUsers,
    });
  } catch (error) {
    console.error("Get Chat Users Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch chat users",
    });
  }
};

export const getMessages = async (req, res) => {
  try {
    const userId = String(req.user._id);
    const { receiverId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(receiverId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid receiver ID",
      });
    }

    if (receiverId === userId) {
      return res.status(400).json({
        success: false,
        message: "You cannot open a chat with yourself",
      });
    }

    const receiverExists = await User.exists({
      _id: receiverId,
    });

    if (!receiverExists) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    const messages = await Chat.find({
      group: null,
      $or: [
        { sender: userId, receiver: receiverId },
        { sender: receiverId, receiver: userId },
      ],
    })
      .populate("sender", "name email profileImage role")
      .populate("receiver", "name email profileImage role")
      .sort({ createdAt: 1 });

    return res.status(200).json({
      success: true,
      messages,
    });
  } catch (error) {
    console.error("Get Messages Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch messages",
    });
  }
};

export const markMessagesAsRead = async (req, res) => {
  try {
    const userId = req.user._id;
    const { senderId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(senderId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid sender ID",
      });
    }

    await Chat.updateMany(
      {
        sender: senderId,
        receiver: userId,
        group: null,
        $or: [
          { isRead: false },
          { isRead: { $exists: false } },
        ],
      },
      {
        $set: { isRead: true },
      }
    );

    return res.status(200).json({
      success: true,
      message: "Messages marked as read",
    });
  } catch (error) {
    console.error("Mark Messages Read Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to mark messages as read",
    });
  }
};

export const createGroup = async (req, res) => {
  try {
    const {
      groupName,
      members,
      allowEmployeeAddMembers,
      allowHRAddMembers,
    } = req.body;

    const userId = String(req.user._id);

    if (
      typeof groupName !== "string" ||
      !groupName.trim()
    ) {
      return res.status(400).json({
        success: false,
        message: "Group name is required",
      });
    }

    if (!Array.isArray(members)) {
      return res.status(400).json({
        success: false,
        message: "Members must be an array",
      });
    }

    const memberIds = [
      ...new Set([...members.map(String), userId]),
    ];

    if (
      memberIds.some(
        (id) => !mongoose.Types.ObjectId.isValid(id)
      )
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid member ID",
      });
    }

    const validUsers = await User.find({
      _id: { $in: memberIds },
    }).select("_id");

    if (validUsers.length !== memberIds.length) {
      return res.status(400).json({
        success: false,
        message: "One or more selected users do not exist",
      });
    }

    const group = await ChatGroup.create({
      groupName: groupName.trim(),
      members: memberIds,
      createdBy: userId,
      allowEmployeeAddMembers:
        allowEmployeeAddMembers === true,
      allowHRAddMembers:
        allowHRAddMembers === true,
    });

    const populatedGroup = await ChatGroup.findById(group._id)
      .populate("members", "name email role profileImage")
      .populate("createdBy", "name email role");

    return res.status(201).json({
      success: true,
      group: populatedGroup,
    });
  } catch (error) {
    console.error("Create Group Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to create group",
    });
  }
};

export const getGroups = async (req, res) => {
  try {
    const userId = new mongoose.Types.ObjectId(req.user._id);

    const groups = await ChatGroup.find({
      members: userId,
    })
      .populate("members", "name email role profileImage")
      .populate("createdBy", "name email role")
      .sort({ updatedAt: -1 })
      .lean();

    const groupIds = groups.map((group) => group._id);

    const unreadMessages = await Chat.aggregate([
      {
        $match: {
          group: { $in: groupIds },
          sender: { $ne: userId },
          $or: [
            { readBy: { $ne: userId } },
            { readBy: { $exists: false } },
          ],
        },
      },
      {
        $group: {
          _id: "$group",
          unreadCount: { $sum: 1 },
        },
      },
    ]);

    const unreadCountMap = new Map(
      unreadMessages.map((item) => [
        String(item._id),
        item.unreadCount,
      ])
    );

    const updatedGroups = groups.map((group) => ({
      ...group,
      unreadCount:
        unreadCountMap.get(String(group._id)) || 0,
    }));

    return res.status(200).json({
      success: true,
      groups: updatedGroups,
    });
  } catch (error) {
    console.error("Get Groups Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch groups",
    });
  }
};

export const addGroupMembers = async (req, res) => {
  try {
    const { groupId } = req.params;
    const { members } = req.body;

    const userId = String(req.user._id);
    const userRole = String(req.user.role || "").toLowerCase();

    if (!mongoose.Types.ObjectId.isValid(groupId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid group ID",
      });
    }

    if (!Array.isArray(members) || members.length === 0) {
      return res.status(400).json({
        success: false,
        message: "Select at least one member",
      });
    }

    const group = await ChatGroup.findById(groupId);

    if (!group) {
      return res.status(404).json({
        success: false,
        message: "Group not found",
      });
    }

    const isCreator = String(group.createdBy) === userId;
    const isAdmin = userRole === "admin";

    const isMember = group.members.some(
      (member) => String(member) === userId
    );

    const isEmployeeAllowed =
      userRole === "employee" &&
      isMember &&
      group.allowEmployeeAddMembers === true;

    const isHRAllowed =
      userRole === "hr" &&
      isMember &&
      group.allowHRAddMembers === true;

    if (
      !isCreator &&
      !isAdmin &&
      !isEmployeeAllowed &&
      !isHRAllowed
    ) {
      return res.status(403).json({
        success: false,
        message: "You do not have permission to add members",
      });
    }

    const memberIds = [...new Set(members.map(String))];

    if (
      memberIds.some(
        (id) => !mongoose.Types.ObjectId.isValid(id)
      )
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid member ID",
      });
    }

    const existingIds = group.members.map(String);

    const newMemberIds = memberIds.filter(
      (id) => !existingIds.includes(id)
    );

    if (newMemberIds.length === 0) {
      return res.status(400).json({
        success: false,
        message: "Selected users are already group members",
      });
    }

    const validUsers = await User.find({
      _id: { $in: newMemberIds },
    }).select("_id");

    if (validUsers.length !== newMemberIds.length) {
      return res.status(400).json({
        success: false,
        message: "One or more users do not exist",
      });
    }

    group.members.push(...newMemberIds);
    await group.save();

    const updatedGroup = await ChatGroup.findById(groupId)
      .populate("members", "name email role profileImage")
      .populate("createdBy", "name email role");

    return res.status(200).json({
      success: true,
      message: "Members added successfully",
      group: updatedGroup,
    });
  } catch (error) {
    console.error("Add Group Members Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to add group members",
    });
  }
};

export const removeGroupMember = async (req, res) => {
  try {
    const { groupId, memberId } = req.params;

    const userId = String(req.user._id);
    const userRole = String(req.user.role || "").toLowerCase();

    if (
      !mongoose.Types.ObjectId.isValid(groupId) ||
      !mongoose.Types.ObjectId.isValid(memberId)
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid group or member ID",
      });
    }

    const group = await ChatGroup.findById(groupId);

    if (!group) {
      return res.status(404).json({
        success: false,
        message: "Group not found",
      });
    }

    const isCreator = String(group.createdBy) === userId;
    const isAdmin = userRole === "admin";

    if (!isCreator && !isAdmin) {
      return res.status(403).json({
        success: false,
        message: "Only group creator or admin can remove members",
      });
    }

    if (String(group.createdBy) === memberId) {
      return res.status(400).json({
        success: false,
        message: "Group creator cannot be removed",
      });
    }

    if (memberId === userId) {
      return res.status(400).json({
        success: false,
        message: "You cannot remove yourself",
      });
    }

    const isMember = group.members.some(
      (member) => String(member) === memberId
    );

    if (!isMember) {
      return res.status(404).json({
        success: false,
        message: "This user is not a group member",
      });
    }

    group.members = group.members.filter(
      (member) => String(member) !== memberId
    );

    await group.save();

    const updatedGroup = await ChatGroup.findById(groupId)
      .populate("members", "name email role profileImage")
      .populate("createdBy", "name email role");

    return res.status(200).json({
      success: true,
      message: "Member removed successfully",
      group: updatedGroup,
    });
  } catch (error) {
    console.error("Remove Group Member Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to remove group member",
    });
  }
};

// ONLY GROUP CREATOR CAN CHANGE PERMISSIONS
export const updateGroupPermissions = async (req, res) => {
  try {
    const { groupId } = req.params;
    const userId = String(req.user._id);

    const {
      allowEmployeeAddMembers,
      allowHRAddMembers,
    } = req.body;

    if (!mongoose.Types.ObjectId.isValid(groupId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid group ID",
      });
    }

    if (
      typeof allowEmployeeAddMembers !== "boolean" ||
      typeof allowHRAddMembers !== "boolean"
    ) {
      return res.status(400).json({
        success: false,
        message: "Both permissions must be true or false",
      });
    }

    const group = await ChatGroup.findById(groupId);

    if (!group) {
      return res.status(404).json({
        success: false,
        message: "Group not found",
      });
    }

    if (String(group.createdBy) !== userId) {
      return res.status(403).json({
        success: false,
        message: "Only group creator can change permissions",
      });
    }

    group.allowEmployeeAddMembers = allowEmployeeAddMembers;
    group.allowHRAddMembers = allowHRAddMembers;

    await group.save();

    const updatedGroup = await ChatGroup.findById(groupId)
      .populate("members", "name email role profileImage")
      .populate("createdBy", "name email role");

    return res.status(200).json({
      success: true,
      message: "Group permissions updated successfully",
      group: updatedGroup,
    });
  } catch (error) {
    console.error("Update Group Permissions Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to update group permissions",
    });
  }
};

// DELETE GROUP: ONLY CREATOR OR GLOBAL ADMIN
export const deleteGroup = async (req, res) => {
  try {
    const { groupId } = req.params;

    const userId = String(req.user._id);
    const userRole = String(req.user.role || "").toLowerCase();

    if (!mongoose.Types.ObjectId.isValid(groupId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid group ID",
      });
    }

    const group = await ChatGroup.findById(groupId);

    if (!group) {
      return res.status(404).json({
        success: false,
        message: "Group not found",
      });
    }

    const isCreator = String(group.createdBy) === userId;
    const isAdmin = userRole === "admin";

    if (!isCreator && !isAdmin) {
      return res.status(403).json({
        success: false,
        message: "Only group creator or admin can delete this group",
      });
    }

    await Chat.deleteMany({ group: groupId });
    await ChatGroup.findByIdAndDelete(groupId);

    return res.status(200).json({
      success: true,
      message: "Group and its messages deleted successfully",
      groupId,
    });
  } catch (error) {
    console.error("Delete Group Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to delete group",
    });
  }
};

export const getGroupMessages = async (req, res) => {
  try {
    const { groupId } = req.params;
    const userId = req.user._id;

    if (!mongoose.Types.ObjectId.isValid(groupId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid group ID",
      });
    }

    const group = await ChatGroup.findOne({
      _id: groupId,
      members: userId,
    });

    if (!group) {
      return res.status(404).json({
        success: false,
        message: "Group not found or access denied",
      });
    }

    const messages = await Chat.find({
      group: groupId,
    })
      .populate("sender", "name email profileImage role")
      .populate("readBy", "name email")
      .sort({ createdAt: 1 });

    return res.status(200).json({
      success: true,
      messages,
    });
  } catch (error) {
    console.error("Get Group Messages Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch group messages",
    });
  }
};

export const sendGroupMessage = async (req, res) => {
  try {
    const { groupId } = req.params;
    const { message } = req.body;
    const userId = req.user._id;

    if (!mongoose.Types.ObjectId.isValid(groupId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid group ID",
      });
    }

    if (
      typeof message !== "string" ||
      !message.trim()
    ) {
      return res.status(400).json({
        success: false,
        message: "Message is required",
      });
    }

    const group = await ChatGroup.findOne({
      _id: groupId,
      members: userId,
    });

    if (!group) {
      return res.status(404).json({
        success: false,
        message: "Group not found or access denied",
      });
    }

    const newMessage = await Chat.create({
      sender: userId,
      group: groupId,
      message: message.trim(),
      readBy: [userId],
    });

    const populatedMessage = await Chat.findById(newMessage._id)
      .populate("sender", "name email profileImage role")
      .populate("readBy", "name email");

    group.updatedAt = new Date();
    await group.save();

    return res.status(201).json({
      success: true,
      message: populatedMessage,
    });
  } catch (error) {
    console.error("Send Group Message Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to send group message",
    });
  }
};

export const markGroupMessagesAsRead = async (req, res) => {
  try {
    const { groupId } = req.params;
    const userId = req.user._id;

    if (!mongoose.Types.ObjectId.isValid(groupId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid group ID",
      });
    }

    const group = await ChatGroup.findOne({
      _id: groupId,
      members: userId,
    });

    if (!group) {
      return res.status(404).json({
        success: false,
        message: "Group not found or access denied",
      });
    }

    await Chat.updateMany(
      {
        group: groupId,
        sender: { $ne: userId },
        readBy: { $ne: userId },
      },
      {
        $addToSet: { readBy: userId },
      }
    );

    return res.status(200).json({
      success: true,
      message: "Group messages marked as read",
    });
  } catch (error) {
    console.error("Mark Group Messages Read Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to mark group messages as read",
    });
  }
};
