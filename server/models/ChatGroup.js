import mongoose from "mongoose";

const chatGroupSchema = new mongoose.Schema(
  {
    groupName: {
      type: String,
      required: true,
      trim: true,
    },

    members: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true,
      },
    ],

    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    allowEmployeeAddMembers: {
      type: Boolean,
      default: false,
    },

    allowHRAddMembers: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  }
);

const ChatGroup =
  mongoose.models.ChatGroup ||
  mongoose.model("ChatGroup", chatGroupSchema);

export default ChatGroup;