
import mongoose from "mongoose";
import bcrypt from "bcryptjs";

import connectToDatabase from "./db/db.js";
import User from "./models/User.js";

const createAdmin = async () => {
  try {
    await connectToDatabase();

    const name = process.env.ADMIN_NAME || "Admin";
    const email = process.env.ADMIN_EMAIL;
    const password = process.env.ADMIN_PASSWORD;

    if (!email || !password) {
      throw new Error(
        "Please add ADMIN_EMAIL and ADMIN_PASSWORD in your .env file"
      );
    }

    const existingAdmin = await User.findOne({
      email: email.trim().toLowerCase(),
    });

    if (existingAdmin) {
      console.log("Admin account already exists");
      return;
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    await User.create({
      name,
      email: email.trim().toLowerCase(),
      password: hashedPassword,
      role: "admin",
    });

    console.log("Admin account created successfully");
  } catch (error) {
    console.error("Admin Seed Error:", error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.connection.close();
  }
};

createAdmin();
