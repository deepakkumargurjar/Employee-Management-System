
import React, { useEffect, useRef, useState } from "react";
import axios from "axios";
import { useSocket } from "../../context/SocketContext";
import { useAuth } from "../../context/authContext";

import {
  FaPaperPlane,
  FaUserCircle,
  FaSearch,
  FaComments,
  FaUsers,
  FaPlus,
  FaTimes,
  FaUserPlus,
  FaUserMinus,
  FaToggleOn,
  FaToggleOff,
  FaTrash,
} from "react-icons/fa";

const API_URL = "http://localhost:5000/api";

// Default profile image
const DEFAULT_AVATAR =
  "https://cdn-icons-png.flaticon.com/512/149/149071.png";

const Chat = () => {
  const { socket, connected } = useSocket();
  const { user } = useAuth();

  const currentUserId = String(user?._id || user?.id || "");
  const currentRole = String(user?.role || "").toLowerCase();
  const token = localStorage.getItem("token");

  const headers = {
    Authorization: `Bearer ${token}`,
  };

  // PROFILE IMAGE HELPERS
  const getProfileImage = (profileImage) => {
    if (!profileImage) return DEFAULT_AVATAR;

    if (
      profileImage.startsWith("http://") ||
      profileImage.startsWith("https://")
    ) {
      return profileImage;
    }

    return `http://localhost:5000/${profileImage.replace(/^\/+/, "")}`;
  };

  const handleProfileImageError = (e) => {
    e.currentTarget.onerror = null;
    e.currentTarget.src = DEFAULT_AVATAR;
  };

  const [users, setUsers] = useState([]);
  const [groups, setGroups] = useState([]);
  const [onlineUsers, setOnlineUsers] = useState([]);

  const [selectedUser, setSelectedUser] = useState(null);
  const [selectedGroup, setSelectedGroup] = useState(null);

  const [messages, setMessages] = useState([]);
  const [message, setMessage] = useState("");

  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [showCreateGroup, setShowCreateGroup] = useState(false);
  const [groupName, setGroupName] = useState("");
  const [selectedMembers, setSelectedMembers] = useState([]);
  const [creatingGroup, setCreatingGroup] = useState(false);

  const [allowEmployeeAddMembers, setAllowEmployeeAddMembers] =
    useState(false);

  const [allowHRAddMembers, setAllowHRAddMembers] =
    useState(false);

  const [showAddMembers, setShowAddMembers] = useState(false);
  const [newMembers, setNewMembers] = useState([]);
  const [addingMembers, setAddingMembers] = useState(false);

  const [showGroupMembers, setShowGroupMembers] = useState(false);
  const [removingMemberId, setRemovingMemberId] = useState(null);

  const [updatingPermissions, setUpdatingPermissions] =
    useState(false);

  const [deletingGroup, setDeletingGroup] = useState(false);

  const [activeTab, setActiveTab] = useState("people");

  const [typingUserId, setTypingUserId] = useState(null);
  const [groupTypingUsers, setGroupTypingUsers] = useState([]);

  const messagesEndRef = useRef(null);
  const messagesContainerRef = useRef(null);
  const selectedUserRef = useRef(null);
  const selectedGroupRef = useRef(null);
  const typingTimeoutRef = useRef(null);
  const incomingTypingTimeoutRef = useRef(null);

  const getId = (value) => {
    if (!value) return "";
    return String(value._id || value.id || value);
  };

  const canAddMembers = (group) => {
    if (!group) return false;

    const isCreator =
      getId(group.createdBy) === currentUserId;

    const isAdmin = currentRole === "admin";

    const isEmployeeAllowed =
      currentRole === "employee" &&
      group.allowEmployeeAddMembers === true;

    const isHRAllowed =
      currentRole === "hr" &&
      group.allowHRAddMembers === true;

    return (
      isCreator ||
      isAdmin ||
      isEmployeeAllowed ||
      isHRAllowed
    );
  };

  const canRemoveMembers = (group) => {
    if (!group) return false;

    const isCreator =
      getId(group.createdBy) === currentUserId;

    return isCreator || currentRole === "admin";
  };

  const canDeleteGroup = (group) => {
    if (!group) return false;

    const isCreator =
      getId(group.createdBy) === currentUserId;

    const isAdmin = currentRole === "admin";

    return isCreator || isAdmin;
  };

  // GROUP PERMISSION UPDATE
  const handlePermissionChange = async (permission, value) => {
    if (!selectedGroup || updatingPermissions) return;

    const isCreator =
      getId(selectedGroup.createdBy) === currentUserId;

    if (!isCreator) {
      setError("Only the group creator can change permissions.");
      return;
    }

    const updatedEmployeePermission =
      permission === "employee"
        ? value
        : selectedGroup.allowEmployeeAddMembers === true;

    const updatedHRPermission =
      permission === "hr"
        ? value
        : selectedGroup.allowHRAddMembers === true;

    try {
      setUpdatingPermissions(true);
      setError("");

      const response = await axios.put(
        `${API_URL}/chat/groups/${getId(selectedGroup)}/permissions`,
        {
          allowEmployeeAddMembers: updatedEmployeePermission,
          allowHRAddMembers: updatedHRPermission,
        },
        { headers }
      );

      const updatedGroup = response.data.group;

      setSelectedGroup(updatedGroup);
      selectedGroupRef.current = updatedGroup;

      setGroups((previous) =>
        previous.map((group) =>
          getId(group) === getId(updatedGroup)
            ? updatedGroup
            : group
        )
      );
    } catch (error) {
      setError(
        error.response?.data?.message ||
          "Unable to update permissions."
      );
    } finally {
      setUpdatingPermissions(false);
    }
  };

  // DELETE GROUP
  const handleDeleteGroup = async () => {
    if (!selectedGroup || deletingGroup) return;

    if (!canDeleteGroup(selectedGroup)) {
      setError("You do not have permission to delete this group.");
      return;
    }

    const groupId = getId(selectedGroup);
    const groupNameToDelete = selectedGroup.groupName;

    const confirmed = window.confirm(
      `Are you sure you want to delete "${groupNameToDelete}"?\n\nThis will permanently delete the group and all its messages.`
    );

    if (!confirmed) return;

    try {
      setDeletingGroup(true);
      setError("");

      const response = await axios.delete(
        `${API_URL}/chat/groups/${groupId}`,
        { headers }
      );

      if (response.data.success) {
        if (socket) {
          socket.emit("leave_group", { groupId });
        }

        setGroups((previous) =>
          previous.filter((group) => getId(group) !== groupId)
        );

        if (getId(selectedGroupRef.current) === groupId) {
          selectedGroupRef.current = null;
        }

        selectedUserRef.current = null;

        setSelectedGroup(null);
        setSelectedUser(null);
        setMessages([]);
        setMessage("");

        setShowGroupMembers(false);
        setShowAddMembers(false);

        setTypingUserId(null);
        setGroupTypingUsers([]);

        setError("");
        setActiveTab("groups");

        window.alert("Group deleted successfully.");
      }
    } catch (error) {
      setError(
        error.response?.data?.message ||
          "Unable to delete the group."
      );
    } finally {
      setDeletingGroup(false);
    }
  };

  const getTypingUserName = (userId) => {
    const id = String(userId);

    const chatUser = users.find(
      (item) => getId(item) === id
    );

    if (chatUser) return chatUser.name;

    const groupMember = selectedGroup?.members?.find(
      (item) => getId(item) === id
    );

    if (groupMember) {
      return groupMember.name || "Member";
    }

    return "Someone";
  };

  const stopTyping = () => {
    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
      typingTimeoutRef.current = null;
    }

    if (!socket) return;

    if (selectedUserRef.current) {
      socket.emit("stop_typing", {
        receiverId: getId(selectedUserRef.current),
      });
    }

    if (selectedGroupRef.current) {
      socket.emit("group_stop_typing", {
        groupId: getId(selectedGroupRef.current),
      });
    }
  };

  const handleMessageChange = (value) => {
    setMessage(value);

    if (!socket || !connected) return;

    if (!value.trim()) {
      stopTyping();
      return;
    }

    if (selectedUserRef.current) {
      socket.emit("typing", {
        receiverId: getId(selectedUserRef.current),
      });
    } else if (selectedGroupRef.current) {
      socket.emit("group_typing", {
        groupId: getId(selectedGroupRef.current),
      });
    }

    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
    }

    typingTimeoutRef.current = setTimeout(() => {
      stopTyping();
    }, 1200);
  };

  const sortUsers = (list) => {
    return [...list].sort((a, b) => {
      if (!a.latestMessageAt) return 1;
      if (!b.latestMessageAt) return -1;

      return (
        new Date(b.latestMessageAt) -
        new Date(a.latestMessageAt)
      );
    });
  };

  const sortGroups = (list) => {
    return [...list].sort((a, b) => {
      return (
        new Date(b.updatedAt || 0) -
        new Date(a.updatedAt || 0)
      );
    });
  };

  const isUserOnline = (userId) => {
    return onlineUsers.includes(String(userId));
  };

  const fetchChatData = async () => {
    try {
      const [usersResponse, groupsResponse] = await Promise.all([
        axios.get(`${API_URL}/chat/users`, { headers }),
        axios.get(`${API_URL}/chat/groups`, { headers }),
      ]);

      setUsers(sortUsers(usersResponse.data.users || []));
      setGroups(sortGroups(groupsResponse.data.groups || []));
    } catch (error) {
      setError("Unable to load chat data.");
    }
  };

  useEffect(() => {
    fetchChatData();
  }, []);

  useEffect(() => {
    return () => {
      if (typingTimeoutRef.current) {
        clearTimeout(typingTimeoutRef.current);
      }

      if (incomingTypingTimeoutRef.current) {
        clearTimeout(incomingTypingTimeoutRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (!socket) return;

    const handleOnlineUsers = (userIds) => {
      setOnlineUsers(
        Array.isArray(userIds)
          ? userIds.map((id) => String(id))
          : []
      );
    };

    const handleUserStatus = ({ userId, isOnline }) => {
      const id = String(userId);

      setOnlineUsers((previous) => {
        if (isOnline) {
          return previous.includes(id)
            ? previous
            : [...previous, id];
        }

        return previous.filter((item) => item !== id);
      });
    };

    socket.on("online_users", handleOnlineUsers);
    socket.on("user_status", handleUserStatus);

    return () => {
      socket.off("online_users", handleOnlineUsers);
      socket.off("user_status", handleUserStatus);
    };
  }, [socket]);

  useEffect(() => {
    if (!socket) return;

    const handleUserTyping = ({ userId }) => {
      const incomingId = String(userId);

      if (incomingId !== getId(selectedUserRef.current)) {
        return;
      }

      setTypingUserId(incomingId);

      if (incomingTypingTimeoutRef.current) {
        clearTimeout(incomingTypingTimeoutRef.current);
      }

      incomingTypingTimeoutRef.current = setTimeout(() => {
        setTypingUserId(null);
        incomingTypingTimeoutRef.current = null;
      }, 2000);
    };

    const handleUserStopTyping = ({ userId }) => {
      if (
        String(userId) === getId(selectedUserRef.current)
      ) {
        if (incomingTypingTimeoutRef.current) {
          clearTimeout(incomingTypingTimeoutRef.current);
          incomingTypingTimeoutRef.current = null;
        }

        setTypingUserId(null);
      }
    };

    const handleGroupUserTyping = ({ userId, groupId }) => {
      if (
        String(groupId) !== getId(selectedGroupRef.current)
      ) {
        return;
      }

      const id = String(userId);

      if (id === currentUserId) return;

      setGroupTypingUsers((previous) =>
        previous.includes(id) ? previous : [...previous, id]
      );
    };

    const handleGroupUserStopTyping = ({ userId, groupId }) => {
      if (
        String(groupId) !== getId(selectedGroupRef.current)
      ) {
        return;
      }

      const id = String(userId);

      setGroupTypingUsers((previous) =>
        previous.filter((item) => item !== id)
      );
    };

    socket.on("user_typing", handleUserTyping);
    socket.on("user_stop_typing", handleUserStopTyping);
    socket.on("group_user_typing", handleGroupUserTyping);
    socket.on("group_user_stop_typing", handleGroupUserStopTyping);

    return () => {
      socket.off("user_typing", handleUserTyping);
      socket.off("user_stop_typing", handleUserStopTyping);
      socket.off("group_user_typing", handleGroupUserTyping);
      socket.off("group_user_stop_typing", handleGroupUserStopTyping);
    };
  }, [socket, currentUserId]);

  const updateUserChatList = (newMessage, incrementUnread = false) => {
    const senderId = getId(newMessage.sender);
    const receiverId = getId(newMessage.receiver);

    const partnerId =
      senderId === currentUserId ? receiverId : senderId;

    if (!partnerId) return;

    setUsers((previous) => {
      const updatedUsers = previous.map((chatUser) => {
        if (getId(chatUser) !== partnerId) {
          return chatUser;
        }

        return {
          ...chatUser,
          latestMessageAt:
            newMessage.createdAt || new Date().toISOString(),
          unreadCount: incrementUnread
            ? (chatUser.unreadCount || 0) + 1
            : chatUser.unreadCount || 0,
        };
      });

      return sortUsers(updatedUsers);
    });
  };

  const updateGroupChatList = (
    newMessage,
    incrementUnread = false
  ) => {
    const groupId = getId(newMessage.group);

    if (!groupId) return;

    setGroups((previous) => {
      const updatedGroups = previous.map((group) => {
        if (getId(group) !== groupId) {
          return group;
        }

        return {
          ...group,
          updatedAt:
            newMessage.createdAt || new Date().toISOString(),
          unreadCount: incrementUnread
            ? (group.unreadCount || 0) + 1
            : group.unreadCount || 0,
        };
      });

      return sortGroups(updatedGroups);
    });
  };

  const fetchMessages = async (selected) => {
    stopTyping();

    if (incomingTypingTimeoutRef.current) {
      clearTimeout(incomingTypingTimeoutRef.current);
      incomingTypingTimeoutRef.current = null;
    }

    if (selectedGroupRef.current && socket) {
      socket.emit("leave_group", {
        groupId: getId(selectedGroupRef.current),
      });
    }

    selectedUserRef.current = selected;
    selectedGroupRef.current = null;

    setTypingUserId(null);
    setGroupTypingUsers([]);

    setSelectedUser(selected);
    setSelectedGroup(null);
    setMessage("");
    setMessages([]);
    setLoading(true);
    setError("");

    try {
      const response = await axios.get(
        `${API_URL}/chat/messages/${getId(selected)}`,
        { headers }
      );

      if (
        getId(selectedUserRef.current) !== getId(selected)
      ) {
        return;
      }

      setMessages(response.data.messages || []);

      await axios.put(
        `${API_URL}/chat/read/${getId(selected)}`,
        {},
        { headers }
      );

      setUsers((previous) =>
        previous.map((chatUser) =>
          getId(chatUser) === getId(selected)
            ? { ...chatUser, unreadCount: 0 }
            : chatUser
        )
      );
    } catch (error) {
      setError("Unable to load messages.");
    } finally {
      if (
        getId(selectedUserRef.current) === getId(selected)
      ) {
        setLoading(false);
      }
    }
  };

  const fetchGroupMessages = async (group) => {
    stopTyping();

    if (incomingTypingTimeoutRef.current) {
      clearTimeout(incomingTypingTimeoutRef.current);
      incomingTypingTimeoutRef.current = null;
    }

    if (selectedGroupRef.current && socket) {
      socket.emit("leave_group", {
        groupId: getId(selectedGroupRef.current),
      });
    }

    selectedUserRef.current = null;
    selectedGroupRef.current = group;

    setTypingUserId(null);
    setGroupTypingUsers([]);

    setSelectedUser(null);
    setSelectedGroup(group);
    setMessage("");
    setMessages([]);
    setLoading(true);
    setError("");

    try {
      const response = await axios.get(
        `${API_URL}/chat/groups/${getId(group)}/messages`,
        { headers }
      );

      if (
        getId(selectedGroupRef.current) !== getId(group)
      ) {
        return;
      }

      setMessages(response.data.messages || []);

      if (socket && connected) {
        socket.emit(
          "join_group",
          { groupId: getId(group) },
          (result) => {
            if (!result?.success) {
              setError(
                result?.message || "Unable to join the group."
              );
            }
          }
        );
      }

      await axios.put(
        `${API_URL}/chat/groups/${getId(group)}/read`,
        {},
        { headers }
      );

      setGroups((previous) =>
        previous.map((item) =>
          getId(item) === getId(group)
            ? { ...item, unreadCount: 0 }
            : item
        )
      );
    } catch (error) {
      setError("Unable to load group messages.");
    } finally {
      if (
        getId(selectedGroupRef.current) === getId(group)
      ) {
        setLoading(false);
      }
    }
  };

  useEffect(() => {
    if (!socket || !currentUserId) return;

    const handleReceiveMessage = (newMessage) => {
      const senderId = getId(newMessage.sender);
      const receiverId = getId(newMessage.receiver);
      const selectedId = getId(selectedUserRef.current);

      const belongsToSelectedChat =
        (senderId === selectedId &&
          receiverId === currentUserId) ||
        (receiverId === selectedId &&
          senderId === currentUserId);

      const isIncoming = senderId !== currentUserId;

      updateUserChatList(
        newMessage,
        isIncoming && !belongsToSelectedChat
      );

      if (belongsToSelectedChat) {
        setMessages((previous) => {
          if (
            previous.some(
              (item) => getId(item) === getId(newMessage)
            )
          ) {
            return previous;
          }

          return [...previous, newMessage];
        });

        if (isIncoming) {
          axios
            .put(
              `${API_URL}/chat/read/${senderId}`,
              {},
              { headers }
            )
            .then(() => {
              setUsers((previous) =>
                previous.map((chatUser) =>
                  getId(chatUser) === senderId
                    ? { ...chatUser, unreadCount: 0 }
                    : chatUser
                )
              );
            })
            .catch(() => {});
        }
      }
    };

    socket.on("receive_message", handleReceiveMessage);

    return () => {
      socket.off("receive_message", handleReceiveMessage);
    };
  }, [socket, currentUserId]);

  useEffect(() => {
    if (!socket || !currentUserId) return;

    const handleReceiveGroupMessage = (newMessage) => {
      const messageGroupId = getId(newMessage.group);
      const selectedId = getId(selectedGroupRef.current);

      const belongsToSelectedGroup =
        selectedId && messageGroupId === selectedId;

      const senderId = getId(newMessage.sender);
      const isIncoming = senderId !== currentUserId;

      updateGroupChatList(
        newMessage,
        isIncoming && !belongsToSelectedGroup
      );

      if (!belongsToSelectedGroup) return;

      setMessages((previous) => {
        if (
          previous.some(
            (item) => getId(item) === getId(newMessage)
          )
        ) {
          return previous;
        }

        return [...previous, newMessage];
      });

      if (isIncoming) {
        axios
          .put(
            `${API_URL}/chat/groups/${messageGroupId}/read`,
            {},
            { headers }
          )
          .then(() => {
            setGroups((previous) =>
              previous.map((group) =>
                getId(group) === messageGroupId
                  ? { ...group, unreadCount: 0 }
                  : group
              )
            );
          })
          .catch(() => {});
      }
    };

    socket.on(
      "receive_group_message",
      handleReceiveGroupMessage
    );

    return () => {
      socket.off(
        "receive_group_message",
        handleReceiveGroupMessage
      );
    };
  }, [socket, currentUserId]);

  useEffect(() => {
    if (!socket || !connected || !selectedGroupRef.current) {
      return;
    }

    socket.emit("join_group", {
      groupId: getId(selectedGroupRef.current),
    });
  }, [socket, connected]);

  useEffect(() => {
    const container = messagesContainerRef.current;

    if (!container || loading) return;

    container.scrollTop = container.scrollHeight;
  }, [messages, loading, selectedUser, selectedGroup]);

  const handleSendMessage = (e) => {
    e.preventDefault();

    if (!message.trim() || !socket) return;

    if (!connected) {
      setError("Chat server is disconnected.");
      return;
    }

    const messageText = message.trim();
    setError("");
    stopTyping();

    if (selectedUser) {
      socket.emit(
        "send_message",
        {
          receiverId: getId(selectedUser),
          message: messageText,
        },
        (response) => {
          if (response?.success) {
            const savedMessage = response.data;

            setMessages((previous) => {
              if (
                previous.some(
                  (item) => getId(item) === getId(savedMessage)
                )
              ) {
                return previous;
              }

              return [...previous, savedMessage];
            });

            updateUserChatList(savedMessage, false);
            setMessage("");
          } else {
            setError(
              response?.message || "Failed to send message."
            );
          }
        }
      );
    } else if (selectedGroup) {
      socket.emit(
        "send_group_message",
        {
          groupId: getId(selectedGroup),
          message: messageText,
        },
        (response) => {
          if (response?.success) {
            const savedMessage = response.data;

            setMessages((previous) => {
              if (
                previous.some(
                  (item) => getId(item) === getId(savedMessage)
                )
              ) {
                return previous;
              }

              return [...previous, savedMessage];
            });

            updateGroupChatList(savedMessage, false);
            setMessage("");
          } else {
            setError(
              response?.message || "Failed to send group message."
            );
          }
        }
      );
    }
  };

  const handleCreateGroup = async (e) => {
    e.preventDefault();

    if (!groupName.trim()) {
      setError("Please enter a group name.");
      return;
    }

    if (selectedMembers.length === 0) {
      setError("Please select at least one member.");
      return;
    }

    try {
      setCreatingGroup(true);
      setError("");

      const response = await axios.post(
        `${API_URL}/chat/groups`,
        {
          groupName: groupName.trim(),
          members: selectedMembers,
          allowEmployeeAddMembers,
          allowHRAddMembers,
        },
        { headers }
      );

      const newGroup = response.data.group;

      setGroups((previous) =>
        sortGroups([
          newGroup,
          ...previous.filter(
            (item) => getId(item) !== getId(newGroup)
          ),
        ])
      );

      setGroupName("");
      setSelectedMembers([]);
      setAllowEmployeeAddMembers(false);
      setAllowHRAddMembers(false);
      setShowCreateGroup(false);
      setActiveTab("groups");

      fetchGroupMessages(newGroup);
    } catch (error) {
      setError(
        error.response?.data?.message ||
          "Failed to create the group."
      );
    } finally {
      setCreatingGroup(false);
    }
  };

  const toggleMember = (memberId) => {
    setSelectedMembers((previous) =>
      previous.includes(memberId)
        ? previous.filter((id) => id !== memberId)
        : [...previous, memberId]
    );
  };

  const toggleNewMember = (memberId) => {
    setNewMembers((previous) =>
      previous.includes(memberId)
        ? previous.filter((id) => id !== memberId)
        : [...previous, memberId]
    );
  };

  const openAddMembers = () => {
    setNewMembers([]);
    setError("");
    setShowAddMembers(true);
  };

  const handleAddMembers = async (e) => {
    e.preventDefault();

    if (!selectedGroup) return;

    if (newMembers.length === 0) {
      setError("Please select at least one member.");
      return;
    }

    try {
      setAddingMembers(true);
      setError("");

      const response = await axios.put(
        `${API_URL}/chat/groups/${getId(selectedGroup)}/members`,
        {
          members: newMembers,
        },
        { headers }
      );

      const updatedGroup = response.data.group;

      setGroups((previous) =>
        previous.map((group) =>
          getId(group) === getId(updatedGroup)
            ? updatedGroup
            : group
        )
      );

      setSelectedGroup(updatedGroup);
      selectedGroupRef.current = updatedGroup;

      setShowAddMembers(false);
      setNewMembers([]);
      setError("");
    } catch (error) {
      setError(
        error.response?.data?.message ||
          "Failed to add members."
      );
    } finally {
      setAddingMembers(false);
    }
  };

  const handleRemoveMember = async (member) => {
    if (!selectedGroup || !member) return;

    const memberId = getId(member);

    if (memberId === getId(selectedGroup.createdBy)) {
      setError("The group creator cannot be removed.");
      return;
    }

    const confirmed = window.confirm(
      `Are you sure you want to remove ${member.name} from this group?`
    );

    if (!confirmed) return;

    try {
      setRemovingMemberId(memberId);
      setError("");

      const response = await axios.delete(
        `${API_URL}/chat/groups/${getId(selectedGroup)}/members/${memberId}`,
        { headers }
      );

      const updatedGroup = response.data.group;

      setGroups((previous) =>
        previous.map((group) =>
          getId(group) === getId(updatedGroup)
            ? updatedGroup
            : group
        )
      );

      setSelectedGroup(updatedGroup);
      selectedGroupRef.current = updatedGroup;
    } catch (error) {
      setError(
        error.response?.data?.message ||
          "Failed to remove the member."
      );
    } finally {
      setRemovingMemberId(null);
    }
  };

  const filteredUsers = users.filter((chatUser) =>
    `${chatUser.name} ${chatUser.email} ${chatUser.role}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  const filteredGroups = groups.filter((group) =>
    group.groupName.toLowerCase().includes(search.toLowerCase())
  );

  const closeConversation = () => {
    stopTyping();

    if (incomingTypingTimeoutRef.current) {
      clearTimeout(incomingTypingTimeoutRef.current);
      incomingTypingTimeoutRef.current = null;
    }

    if (selectedGroupRef.current && socket) {
      socket.emit("leave_group", {
        groupId: getId(selectedGroupRef.current),
      });
    }

    selectedUserRef.current = null;
    selectedGroupRef.current = null;

    setTypingUserId(null);
    setGroupTypingUsers([]);

    setSelectedUser(null);
    setSelectedGroup(null);
    setMessage("");
    setMessages([]);
    setError("");
    setShowGroupMembers(false);
    setShowAddMembers(false);
  };

  const UnreadBadge = ({ count }) => {
    if (!count || count <= 0) return null;

    return (
      <span className="min-w-5 h-5 px-1.5 rounded-full bg-red-500 text-white text-xs font-bold flex items-center justify-center">
        {count > 99 ? "99+" : count}
      </span>
    );
  };

  const groupMemberIds = (selectedGroup?.members || []).map(
    (member) => getId(member)
  );

  const availableNewMembers = users.filter(
    (member) => !groupMemberIds.includes(getId(member))
  );

  const isSelectedGroupCreator =
    selectedGroup &&
    getId(selectedGroup.createdBy) === currentUserId;

  return (
    <div className="h-[calc(100vh-100px)] min-h-[500px] bg-white rounded-xl shadow-md overflow-hidden flex border border-gray-200">
      <div
        className={`w-full sm:w-80 border-r border-gray-200 flex flex-col ${
          selectedUser || selectedGroup
            ? "hidden sm:flex"
            : "flex"
        }`}
      >
        <div className="p-5 bg-teal-600 text-white">
          <h2 className="text-xl font-bold flex items-center gap-2">
            <FaComments /> Messages
          </h2>

          <p className="text-sm mt-1">
            {connected ? "Connected" : "Disconnected"}
          </p>
        </div>

        <div className="p-3">
          <button
            onClick={() => {
              setError("");
              setShowCreateGroup(true);
            }}
            className="w-full flex items-center justify-center gap-2 bg-teal-600 hover:bg-teal-700 text-white py-3 rounded-lg font-semibold"
          >
            <FaPlus /> Create Group
          </button>
        </div>

        <div className="px-3 pb-3">
          <div className="flex items-center gap-2 bg-gray-100 rounded-lg px-3">
            <FaSearch className="text-gray-400" />

            <input
              type="text"
              placeholder="Search people or groups..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full py-3 bg-transparent outline-none text-sm"
            />
          </div>
        </div>

        <div className="flex border-b border-gray-200">
          <button
            onClick={() => setActiveTab("people")}
            className={`flex-1 py-3 text-sm font-semibold ${
              activeTab === "people"
                ? "text-teal-600 border-b-2 border-teal-600"
                : "text-gray-500"
            }`}
          >
            <FaUserCircle className="inline mr-1" />
            People
          </button>

          <button
            onClick={() => setActiveTab("groups")}
            className={`flex-1 py-3 text-sm font-semibold ${
              activeTab === "groups"
                ? "text-teal-600 border-b-2 border-teal-600"
                : "text-gray-500"
            }`}
          >
            <FaUsers className="inline mr-1" />
            Groups
          </button>
        </div>

        <div className="flex-1 overflow-y-auto">
          {activeTab === "people" ? (
            filteredUsers.length === 0 ? (
              <p className="text-center text-gray-500 p-5">
                No users found
              </p>
            ) : (
              filteredUsers.map((chatUser) => (
                <button
                  key={chatUser._id}
                  onClick={() => fetchMessages(chatUser)}
                  className={`w-full flex items-center gap-3 p-4 text-left border-b border-gray-100 hover:bg-gray-50 ${
                    getId(selectedUser) === getId(chatUser)
                      ? "bg-teal-50 border-l-4 border-l-teal-600"
                      : ""
                  }`}
                >
                  <div className="relative flex-shrink-0">
                    <img
                      src={getProfileImage(chatUser.profileImage)}
                      onError={handleProfileImageError}
                      alt={chatUser.name || "User"}
                      className="w-11 h-11 rounded-full object-cover"
                    />

                    <span
                      className={`absolute bottom-0 right-0 w-3 h-3 rounded-full border-2 border-white ${
                        isUserOnline(getId(chatUser))
                          ? "bg-green-500"
                          : "bg-gray-400"
                      }`}
                    />
                  </div>

                  <div className="min-w-0 flex-1">
                    <h3 className="font-semibold text-gray-800 truncate">
                      {chatUser.name}
                    </h3>

                    <p className="text-xs text-gray-500 capitalize">
                      {chatUser.role}
                    </p>

                    <p
                      className={`text-xs mt-1 ${
                        isUserOnline(getId(chatUser))
                          ? "text-green-600"
                          : "text-gray-400"
                      }`}
                    >
                      {isUserOnline(getId(chatUser))
                        ? "Online"
                        : "Offline"}
                    </p>
                  </div>

                  <UnreadBadge count={chatUser.unreadCount} />
                </button>
              ))
            )
          ) : filteredGroups.length === 0 ? (
            <p className="text-center text-gray-500 p-5">
              No groups found. Create your first group!
            </p>
          ) : (
            filteredGroups.map((group) => (
              <button
                key={group._id}
                onClick={() => fetchGroupMessages(group)}
                className={`w-full flex items-center gap-3 p-4 text-left border-b border-gray-100 hover:bg-gray-50 ${
                  getId(selectedGroup) === getId(group)
                    ? "bg-teal-50 border-l-4 border-l-teal-600"
                    : ""
                }`}
              >
                <div className="w-11 h-11 rounded-full bg-teal-100 flex items-center justify-center text-teal-700 text-xl flex-shrink-0">
                  <FaUsers />
                </div>

                <div className="min-w-0 flex-1">
                  <h3 className="font-semibold text-gray-800 truncate">
                    {group.groupName}
                  </h3>

                  <p className="text-xs text-gray-500">
                    {group.members?.length || 0} members
                  </p>
                </div>

                <UnreadBadge count={group.unreadCount} />
              </button>
            ))
          )}
        </div>
      </div>

      <div
        className={`flex-1 flex-col min-w-0 ${
          selectedUser || selectedGroup
            ? "flex"
            : "hidden sm:flex"
        }`}
      >
        {selectedUser || selectedGroup ? (
          <>
            <div className="p-4 border-b border-gray-200 flex items-center gap-3">
              <button
                type="button"
                onClick={closeConversation}
                className="sm:hidden text-gray-500 text-lg"
              >
                ←
              </button>

              {selectedGroup ? (
                <>
                  <div className="w-10 h-10 rounded-full bg-teal-100 flex items-center justify-center text-teal-700 text-xl">
                    <FaUsers />
                  </div>

                  <div className="min-w-0 flex-1">
                    <h3 className="font-bold text-gray-800 truncate">
                      {selectedGroup.groupName}
                    </h3>

                    <p className="text-xs text-gray-500">
                      {selectedGroup.members?.length || 0} members
                    </p>

                    {groupTypingUsers.length > 0 && (
                      <p className="text-xs text-teal-600 font-medium mt-1">
                        {groupTypingUsers
                          .map((id) => getTypingUserName(id))
                          .join(", ")}{" "}
                        {groupTypingUsers.length === 1
                          ? "is"
                          : "are"}{" "}
                        typing...
                      </p>
                    )}
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setError("");
                        setShowGroupMembers(true);
                      }}
                      title="View Group Members"
                      className="w-10 h-10 flex items-center justify-center rounded-lg bg-gray-100 hover:bg-gray-200 text-gray-700"
                    >
                      <FaUsers className="text-lg" />
                    </button>

                    {canAddMembers(selectedGroup) && (
                      <button
                        type="button"
                        onClick={openAddMembers}
                        title="Add Members"
                        className="w-10 h-10 flex items-center justify-center rounded-lg bg-teal-600 hover:bg-teal-700 text-white"
                      >
                        <FaUserPlus className="text-lg" />
                      </button>
                    )}

                    {canDeleteGroup(selectedGroup) && (
                      <button
                        type="button"
                        onClick={handleDeleteGroup}
                        disabled={deletingGroup}
                        title="Delete Group"
                        className="w-10 h-10 flex items-center justify-center rounded-lg bg-red-50 hover:bg-red-100 text-red-600 disabled:opacity-50"
                      >
                        {deletingGroup ? (
                          <span className="text-xs">...</span>
                        ) : (
                          <FaTrash className="text-lg" />
                        )}
                      </button>
                    )}
                  </div>
                </>
              ) : (
                <>
                  <div className="relative flex-shrink-0">
                    <img
                      src={getProfileImage(selectedUser.profileImage)}
                      onError={handleProfileImageError}
                      alt={selectedUser.name || "User"}
                      className="w-10 h-10 rounded-full object-cover"
                    />

                    <span
                      className={`absolute bottom-0 right-0 w-3 h-3 rounded-full border-2 border-white ${
                        isUserOnline(getId(selectedUser))
                          ? "bg-green-500"
                          : "bg-gray-400"
                      }`}
                    />
                  </div>

                  <div>
                    <h3 className="font-bold text-gray-800">
                      {selectedUser.name}
                    </h3>

                    {typingUserId === getId(selectedUser) ? (
                      <p className="text-xs text-teal-600 font-medium mt-1">
                        Typing...
                      </p>
                    ) : (
                      <p
                        className={`text-xs mt-1 ${
                          isUserOnline(getId(selectedUser))
                            ? "text-green-600"
                            : "text-gray-400"
                        }`}
                      >
                        {isUserOnline(getId(selectedUser))
                          ? "Online"
                          : "Offline"}
                      </p>
                    )}
                  </div>
                </>
              )}
            </div>

            <div
              ref={messagesContainerRef}
              className="flex-1 overflow-y-auto p-4 bg-gray-50"
            >
              {loading ? (
                <p className="text-center text-gray-500">
                  Loading messages...
                </p>
              ) : messages.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-gray-400">
                  <FaComments className="text-5xl mb-3" />
                  <p>No messages yet.</p>
                  <p className="text-sm">
                    Start your conversation!
                  </p>
                </div>
              ) : (
                messages.map((item) => {
                  const isMine =
                    getId(item.sender) === currentUserId;

                  return (
                    <div
                      key={item._id}
                      className={`flex mb-4 ${
                        isMine ? "justify-end" : "justify-start"
                      }`}
                    >
                      <div
                        className={`max-w-[80%] sm:max-w-[65%] px-4 py-2 rounded-xl shadow-sm ${
                          isMine
                            ? "bg-teal-600 text-white rounded-br-none"
                            : "bg-white text-gray-800 rounded-bl-none"
                        }`}
                      >
                        {selectedGroup && !isMine && (
                          <p className="text-xs font-bold text-teal-600 mb-1">
                            {item.sender?.name || "Member"}
                          </p>
                        )}

                        <p className="break-words">
                          {item.message}
                        </p>

                        <p
                          className={`text-[10px] text-right mt-1 ${
                            isMine
                              ? "text-teal-100"
                              : "text-gray-400"
                          }`}
                        >
                          {new Date(item.createdAt).toLocaleTimeString(
                            "en-IN",
                            {
                              hour: "2-digit",
                              minute: "2-digit",
                            }
                          )}
                        </p>
                      </div>
                    </div>
                  );
                })
              )}

              <div ref={messagesEndRef} />
            </div>

            {error && (
              <p className="text-red-500 text-sm px-4 py-2">
                {error}
              </p>
            )}

            <form
              onSubmit={handleSendMessage}
              className="p-3 border-t border-gray-200 flex gap-2"
            >
              <input
                type="text"
                placeholder={
                  selectedGroup
                    ? "Message to group..."
                    : "Type a message..."
                }
                value={message}
                onChange={(e) =>
                  handleMessageChange(e.target.value)
                }
                className="flex-1 bg-gray-100 rounded-lg px-4 py-3 outline-none"
              />

              <button
                type="submit"
                disabled={!message.trim() || !connected}
                className="bg-teal-600 hover:bg-teal-700 disabled:opacity-50 text-white px-5 rounded-lg"
              >
                <FaPaperPlane />
              </button>
            </form>
          </>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center text-gray-400">
            <FaComments className="text-7xl mb-4" />

            <h2 className="text-xl font-semibold">
              Welcome to Chat
            </h2>

            <p className="text-sm mt-2">
              Select a person or group to start chatting.
            </p>
          </div>
        )}
      </div>

      {/* CREATE GROUP MODAL */}
      {showCreateGroup && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-md rounded-xl shadow-xl overflow-hidden">
            <div className="flex items-center justify-between p-5 bg-teal-600 text-white">
              <h2 className="text-lg font-bold flex items-center gap-2">
                <FaUsers /> Create New Group
              </h2>

              <button
                type="button"
                onClick={() => {
                  setShowCreateGroup(false);
                  setError("");
                }}
                className="text-white text-xl"
              >
                <FaTimes />
              </button>
            </div>

            <form onSubmit={handleCreateGroup} className="p-5">
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Group Name
              </label>

              <input
                type="text"
                placeholder="Enter group name..."
                value={groupName}
                onChange={(e) => setGroupName(e.target.value)}
                className="w-full border border-gray-300 rounded-lg px-4 py-3 outline-none focus:border-teal-600 mb-5"
              />

              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Select Members
              </label>

              <div className="max-h-48 overflow-y-auto border border-gray-200 rounded-lg">
                {users.length === 0 ? (
                  <p className="p-4 text-center text-gray-500">
                    No users available
                  </p>
                ) : (
                  users.map((member) => (
                    <label
                      key={member._id}
                      className="flex items-center gap-3 p-3 border-b border-gray-100 hover:bg-gray-50 cursor-pointer"
                    >
                      <input
                        type="checkbox"
                        checked={selectedMembers.includes(
                          getId(member)
                        )}
                        onChange={() =>
                          toggleMember(getId(member))
                        }
                        className="w-4 h-4 accent-teal-600"
                      />

                      <img
                        src={getProfileImage(member.profileImage)}
                        onError={handleProfileImageError}
                        alt={member.name || "User"}
                        className="w-9 h-9 rounded-full object-cover"
                      />

                      <div>
                        <p className="text-sm font-semibold text-gray-800">
                          {member.name}
                        </p>

                        <p className="text-xs text-gray-500 capitalize">
                          {member.role}
                        </p>
                      </div>
                    </label>
                  ))
                )}
              </div>

              <p className="text-xs text-gray-500 mt-2">
                Selected: {selectedMembers.length} members
              </p>

              <div className="mt-5 border border-gray-200 rounded-lg p-3">
                <p className="font-semibold text-sm text-gray-800 mb-3">
                  Member Adding Permissions
                </p>

                <label className="flex items-center justify-between gap-3 mb-3 cursor-pointer">
                  <span className="text-sm text-gray-700">
                    Employees can add members
                  </span>

                  <input
                    type="checkbox"
                    checked={allowEmployeeAddMembers}
                    onChange={(e) =>
                      setAllowEmployeeAddMembers(e.target.checked)
                    }
                    className="w-5 h-5 accent-teal-600"
                  />
                </label>

                <label className="flex items-center justify-between gap-3 cursor-pointer">
                  <span className="text-sm text-gray-700">
                    HR can add members
                  </span>

                  <input
                    type="checkbox"
                    checked={allowHRAddMembers}
                    onChange={(e) =>
                      setAllowHRAddMembers(e.target.checked)
                    }
                    className="w-5 h-5 accent-teal-600"
                  />
                </label>
              </div>

              {error && (
                <p className="text-red-500 text-sm mt-3">
                  {error}
                </p>
              )}

              <div className="flex gap-3 mt-5">
                <button
                  type="button"
                  onClick={() => {
                    setShowCreateGroup(false);
                    setError("");
                  }}
                  className="flex-1 border border-gray-300 text-gray-700 py-3 rounded-lg"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={creatingGroup}
                  className="flex-1 bg-teal-600 hover:bg-teal-700 disabled:opacity-50 text-white py-3 rounded-lg font-semibold"
                >
                  {creatingGroup ? "Creating..." : "Create Group"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ADD MEMBERS MODAL */}
      {showAddMembers && selectedGroup && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-md rounded-xl shadow-xl overflow-hidden">
            <div className="flex items-center justify-between p-5 bg-teal-600 text-white">
              <h2 className="text-lg font-bold flex items-center gap-2">
                <FaUserPlus /> Add Group Members
              </h2>

              <button
                type="button"
                onClick={() => {
                  setShowAddMembers(false);
                  setError("");
                }}
                className="text-white text-xl"
              >
                <FaTimes />
              </button>
            </div>

            <form onSubmit={handleAddMembers} className="p-5">
              <p className="text-sm text-gray-600 mb-3">
                Select users to add to {selectedGroup.groupName}.
              </p>

              <div className="max-h-60 overflow-y-auto border border-gray-200 rounded-lg">
                {availableNewMembers.length === 0 ? (
                  <p className="p-4 text-center text-gray-500">
                    No new members available.
                  </p>
                ) : (
                  availableNewMembers.map((member) => (
                    <label
                      key={member._id}
                      className="flex items-center gap-3 p-3 border-b border-gray-100 hover:bg-gray-50 cursor-pointer"
                    >
                      <input
                        type="checkbox"
                        checked={newMembers.includes(
                          getId(member)
                        )}
                        onChange={() =>
                          toggleNewMember(getId(member))
                        }
                        className="w-4 h-4 accent-teal-600"
                      />

                      <img
                        src={getProfileImage(member.profileImage)}
                        onError={handleProfileImageError}
                        alt={member.name || "User"}
                        className="w-9 h-9 rounded-full object-cover"
                      />

                      <div>
                        <p className="text-sm font-semibold text-gray-800">
                          {member.name}
                        </p>

                        <p className="text-xs text-gray-500 capitalize">
                          {member.role}
                        </p>
                      </div>
                    </label>
                  ))
                )}
              </div>

              <p className="text-xs text-gray-500 mt-2">
                Selected: {newMembers.length} members
              </p>

              {error && (
                <p className="text-red-500 text-sm mt-3">
                  {error}
                </p>
              )}

              <div className="flex gap-3 mt-5">
                <button
                  type="button"
                  onClick={() => {
                    setShowAddMembers(false);
                    setError("");
                  }}
                  className="flex-1 border border-gray-300 text-gray-700 py-3 rounded-lg"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={
                    addingMembers ||
                    newMembers.length === 0
                  }
                  className="flex-1 bg-teal-600 hover:bg-teal-700 disabled:opacity-50 text-white py-3 rounded-lg font-semibold"
                >
                  {addingMembers ? "Adding..." : "Add Members"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* GROUP MEMBERS + PERMISSIONS MODAL */}
      {showGroupMembers && selectedGroup && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-md rounded-xl shadow-xl overflow-hidden">
            <div className="flex items-center justify-between p-5 bg-teal-600 text-white">
              <div>
                <h2 className="text-lg font-bold flex items-center gap-2">
                  <FaUsers /> Group Members
                </h2>

                <p className="text-xs text-teal-100 mt-1">
                  {selectedGroup.groupName}
                </p>
              </div>

              <button
                type="button"
                onClick={() => {
                  setShowGroupMembers(false);
                  setError("");
                }}
                className="text-white text-xl"
                title="Close"
              >
                <FaTimes />
              </button>
            </div>

            <div className="p-4">
              <p className="text-sm text-gray-500 mb-3">
                Total Members: {selectedGroup.members?.length || 0}
              </p>

              {/* ONLY GROUP CREATOR CAN SEE THESE SETTINGS */}
              {isSelectedGroupCreator && (
                <div className="border border-gray-200 rounded-xl p-4 mb-4 bg-gray-50">
                  <div className="mb-3">
                    <h3 className="font-bold text-gray-800 text-sm">
                      Member Permissions
                    </h3>

                    <p className="text-xs text-gray-500 mt-1">
                      Control who can add new members to this group.
                    </p>
                  </div>

                  <div className="flex items-center justify-between gap-3 py-3 border-t border-gray-200">
                    <div>
                      <p className="text-sm font-semibold text-gray-800">
                        Employee Permission
                      </p>

                      <p className="text-xs text-gray-500">
                        Allow employees to add members
                      </p>
                    </div>

                    <button
                      type="button"
                      disabled={updatingPermissions}
                      onClick={() =>
                        handlePermissionChange(
                          "employee",
                          !selectedGroup.allowEmployeeAddMembers
                        )
                      }
                      title={
                        selectedGroup.allowEmployeeAddMembers
                          ? "Turn OFF Employee Permission"
                          : "Turn ON Employee Permission"
                      }
                      className={`text-3xl disabled:opacity-50 ${
                        selectedGroup.allowEmployeeAddMembers
                          ? "text-teal-600"
                          : "text-gray-400"
                      }`}
                    >
                      {selectedGroup.allowEmployeeAddMembers ? (
                        <FaToggleOn />
                      ) : (
                        <FaToggleOff />
                      )}
                    </button>
                  </div>

                  <div className="flex items-center justify-between gap-3 py-3 border-t border-gray-200">
                    <div>
                      <p className="text-sm font-semibold text-gray-800">
                        HR Permission
                      </p>

                      <p className="text-xs text-gray-500">
                        Allow HR to add members
                      </p>
                    </div>

                    <button
                      type="button"
                      disabled={updatingPermissions}
                      onClick={() =>
                        handlePermissionChange(
                          "hr",
                          !selectedGroup.allowHRAddMembers
                        )
                      }
                      title={
                        selectedGroup.allowHRAddMembers
                          ? "Turn OFF HR Permission"
                          : "Turn ON HR Permission"
                      }
                      className={`text-3xl disabled:opacity-50 ${
                        selectedGroup.allowHRAddMembers
                          ? "text-teal-600"
                          : "text-gray-400"
                      }`}
                    >
                      {selectedGroup.allowHRAddMembers ? (
                        <FaToggleOn />
                      ) : (
                        <FaToggleOff />
                      )}
                    </button>
                  </div>

                  {updatingPermissions && (
                    <p className="text-xs text-teal-600 mt-2">
                      Updating permissions...
                    </p>
                  )}
                </div>
              )}

              <div className="max-h-80 overflow-y-auto border border-gray-200 rounded-lg">
                {(selectedGroup.members || []).map((member) => {
                  const isCreator =
                    getId(member) === getId(selectedGroup.createdBy);

                  return (
                    <div
                      key={getId(member)}
                      className="flex items-center gap-3 p-3 border-b border-gray-100 last:border-0"
                    >
                      <img
                        src={getProfileImage(member.profileImage)}
                        onError={handleProfileImageError}
                        alt={member.name || "User"}
                        className="w-10 h-10 rounded-full object-cover"
                      />

                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-semibold text-gray-800 truncate">
                          {member.name}
                          {getId(member) === currentUserId && " (You)"}
                        </p>

                        <p className="text-xs text-gray-500 capitalize">
                          {isCreator
                            ? "Group Creator"
                            : member.role}
                        </p>
                      </div>

                      {canRemoveMembers(selectedGroup) &&
                        !isCreator && (
                          <button
                            type="button"
                            onClick={() =>
                              handleRemoveMember(member)
                            }
                            disabled={
                              removingMemberId === getId(member)
                            }
                            title="Remove Member"
                            className="w-9 h-9 flex items-center justify-center rounded-lg text-red-500 hover:bg-red-50 disabled:opacity-50"
                          >
                            {removingMemberId === getId(member) ? (
                              <span className="text-xs">...</span>
                            ) : (
                              <FaUserMinus className="text-lg" />
                            )}
                          </button>
                        )}
                    </div>
                  );
                })}

                {(!selectedGroup.members ||
                  selectedGroup.members.length === 0) && (
                  <p className="text-center text-gray-500 p-5">
                    No members found.
                  </p>
                )}
              </div>

              {error && (
                <p className="text-red-500 text-sm mt-3">
                  {error}
                </p>
              )}

              <button
                type="button"
                onClick={() => {
                  setShowGroupMembers(false);
                  setError("");
                }}
                className="w-full mt-4 bg-gray-100 hover:bg-gray-200 text-gray-700 py-3 rounded-lg font-semibold"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Chat;
