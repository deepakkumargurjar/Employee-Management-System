
import User from "../models/User.js";
import Employee from "../models/Employee.js";
import Department from "../models/Department.js";
import bcrypt from "bcryptjs";

// CREATE HR ACCOUNT (ADMIN ONLY)
export const addHR = async (req, res) => {
  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({
        success: false,
        message: "Name, email and password are required",
      });
    }

    if (password.length < 6) {
      return res.status(400).json({
        success: false,
        message: "Password must be at least 6 characters",
      });
    }

    const normalizedEmail = email.trim().toLowerCase();

    const existingUser = await User.findOne({
      email: normalizedEmail,
    });

    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: "Email already exists",
      });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const hr = await User.create({
      name: name.trim(),
      email: normalizedEmail,
      password: hashedPassword,
      role: "hr",
    });

    return res.status(201).json({
      success: true,
      message: "HR account created successfully",
      hr: {
        _id: hr._id,
        name: hr.name,
        email: hr.email,
        role: hr.role,
      },
    });
  } catch (error) {
    console.error("Add HR Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to create HR account",
    });
  }
};

// GET ALL EMPLOYEES (HR ONLY)
export const getHREmployees = async (req, res) => {
  try {
    const employees = await Employee.find()
      .populate("userId", "name email profileImage")
      .populate("department", "dep_name")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      employees,
    });
  } catch (error) {
    console.error("Get HR Employees Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch employees",
    });
  }
};

// GET ALL DEPARTMENTS (HR ONLY)
export const getHRDepartments = async (req, res) => {
  try {
    const departments = await Department.find().sort({
      createdAt: -1,
    });

    const departmentsWithCount = await Promise.all(
      departments.map(async (department) => {
        const employeeCount = await Employee.countDocuments({
          department: department._id,
        });

        return {
          _id: department._id,
          dep_name: department.dep_name,
          employeeCount,
        };
      })
    );

    return res.status(200).json({
      success: true,
      departments: departmentsWithCount,
    });
  } catch (error) {
    console.error("Get HR Departments Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch departments",
    });
  }
};
