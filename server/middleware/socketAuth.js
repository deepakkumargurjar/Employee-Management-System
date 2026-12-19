
import jwt from "jsonwebtoken";
import User from "../models/User.js";

const socketAuth = async (socket, next) => {
  try {
    const token = socket.handshake.auth?.token;

    if (!token) {
      return next(new Error("Authentication token is required"));
    }

    if (!process.env.JWT_KEY) {
      return next(new Error("JWT_KEY is not configured"));
    }

    const decoded = jwt.verify(token, process.env.JWT_KEY);

    const user = await User.findById(decoded.id).select("-password");

    if (!user) {
      return next(new Error("User not found. Please login again"));
    }

    // Attach authenticated user to socket
    socket.user = user;

    next();
  } catch (error) {
    console.error("Socket Authentication Error:", error.message);

    next(new Error("Invalid or expired token"));
  }
};

export default socketAuth;
