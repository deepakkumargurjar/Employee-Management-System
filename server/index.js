
import express from "express";
import cors from "cors";
import path from "path";
import http from "http";
import { fileURLToPath } from "url";
import { Server } from "socket.io";

import connectToDatabase from "./db/db.js";

import authRoutes from "./routes/auth.js";
import departmentRoutes from "./routes/department.js";
import employeeRoutes from "./routes/employee.js";
import leaveRoutes from "./routes/leave.js";
import salaryRoutes from "./routes/salary.js";
import settingRoutes from "./routes/setting.js";
import dashboardRoutes from "./routes/dashboard.js";
import attendanceRoutes from "./routes/attendance.js";
import hrRoutes from "./routes/hr.js";
import chatRoutes from "./routes/chat.js";

import socketAuth from "./middleware/socketAuth.js";
import chatSocket from "./socket/chatSocket.js";

const app = express();
const server = http.createServer(app);

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Allowed frontend URLs
const allowedOrigins = [
  "http://localhost:5173",
  ...(process.env.FRONTEND_URL || "")
    .split(",")
    .map((url) => url.trim())
    .filter(Boolean),
];

// CORS configuration
const corsOptions = {
  origin: (origin, callback) => {
    if (!origin || allowedOrigins.includes(origin)) {
      callback(null, true);
    } else {
      callback(new Error("Not allowed by CORS"));
    }
  },
  methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
  credentials: true,
};

// Express CORS
app.use(cors(corsOptions));

// Socket.IO Setup
const io = new Server(server, {
  cors: corsOptions,
});

// Socket Authentication
io.use(socketAuth);

// Online Users Tracking
const onlineUsers = new Map();

// Middlewares
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Static uploads folder
app.use(
  "/uploads",
  express.static(path.join(__dirname, "public", "uploads"))
);

// Test route
app.get("/", (req, res) => {
  res.status(200).json({
    success: true,
    message: "Employee Management System API is running",
  });
});

// API Routes
app.use("/api/auth", authRoutes);
app.use("/api/department", departmentRoutes);
app.use("/api/employee", employeeRoutes);
app.use("/api/leave", leaveRoutes);
app.use("/api/salary", salaryRoutes);
app.use("/api/setting", settingRoutes);
app.use("/api/dashboard", dashboardRoutes);
app.use("/api/attendance", attendanceRoutes);
app.use("/api/hr", hrRoutes);
app.use("/api/chat", chatRoutes);

// Socket.IO Connection
io.on("connection", (socket) => {
  const userId = socket.user._id.toString();

  console.log(`Authenticated User Connected: ${userId}`);

  socket.join(`user:${userId}`);

  if (!onlineUsers.has(userId)) {
    onlineUsers.set(userId, new Set());
  }

  onlineUsers.get(userId).add(socket.id);

  socket.emit("online_users", Array.from(onlineUsers.keys()));

  io.emit("user_status", {
    userId,
    isOnline: true,
  });

  chatSocket(io, socket);

  socket.on("disconnect", () => {
    const userSockets = onlineUsers.get(userId);

    if (userSockets) {
      userSockets.delete(socket.id);

      if (userSockets.size === 0) {
        onlineUsers.delete(userId);

        io.emit("user_status", {
          userId,
          isOnline: false,
        });

        console.log(`User Disconnected: ${userId}`);
      }
    }
  });
});

// Not found route
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: "API route not found",
  });
});

// Start server
const startServer = async () => {
  try {
    await connectToDatabase();

    const PORT = process.env.PORT || 5000;

    server.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
      console.log("Socket.IO server is ready");
    });
  } catch (error) {
    console.error("Server startup failed:", error.message);
    process.exit(1);
  }
};

startServer();
