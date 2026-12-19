
import Employee from "../models/Employee.js";
import User from "../models/User.js";
import Department from "../models/Department.js";
import Leave from "../models/Leave.js";
import Salary from "../models/Salary.js";
import bcrypt from "bcryptjs";
import multer from "multer";
import path from "path";
import fs from "fs";

const uploadDirectory = path.join(process.cwd(), "public", "uploads");

if (!fs.existsSync(uploadDirectory)) {
  fs.mkdirSync(uploadDirectory, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadDirectory);
  },
  filename: (req, file, cb) => {
    const extension = path.extname(file.originalname).toLowerCase();
    const uniqueName = `${Date.now()}-${Math.round(Math.random() * 1e9)}${extension}`;
    cb(null, uniqueName);
  },
});

const fileFilter = (req, file, cb) => {
  const allowedTypes = ["image/jpeg", "image/png", "image/jpg", "image/webp"];

  if (allowedTypes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error("Only JPG, PNG and WEBP images are allowed"));
  }
};

export const upload = multer({
  storage,
  fileFilter,
  limits: { fileSize: 5 * 1024 * 1024 },
});

// ADD EMPLOYEE
export const addEmployee = async (req, res) => {
  let createdUser = null;

  try {
    const {
      name,
      email,
      employeeId,
      dob,
      gender,
      maritalStatus,
      designation,
      department,
      salary,
      password,
    } = req.body;

    if (
      !name ||
      !email ||
      !employeeId ||
      !dob ||
      !gender ||
      !maritalStatus ||
      !designation ||
      !department ||
      salary === undefined ||
      !password
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide all required employee details",
      });
    }

    const normalizedEmail = email.trim().toLowerCase();

    const existingUser = await User.findOne({ email: normalizedEmail });

    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: "Email already exists",
      });
    }

    const existingEmployee = await Employee.findOne({
      employeeId: employeeId.trim(),
    });

    if (existingEmployee) {
      return res.status(409).json({
        success: false,
        message: "Employee ID already exists",
      });
    }

    const departmentExists = await Department.findById(department);

    if (!departmentExists) {
      return res.status(404).json({
        success: false,
        message: "Department not found",
      });
    }

    const salaryAmount = Number(salary);

    if (!Number.isFinite(salaryAmount) || salaryAmount < 0) {
      return res.status(400).json({
        success: false,
        message: "Please enter a valid salary",
      });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    createdUser = await User.create({
      name: name.trim(),
      email: normalizedEmail,
      password: hashedPassword,
      role: "employee",
      profileImage: req.file ? req.file.filename : "",
    });

    const employee = await Employee.create({
      userId: createdUser._id,
      employeeId: employeeId.trim(),
      dob,
      gender,
      maritalStatus,
      designation: designation.trim(),
      department,
      salary: salaryAmount,
    });

    const populatedEmployee = await Employee.findById(employee._id)
      .populate("userId", "-password")
      .populate("department");

    return res.status(201).json({
      success: true,
      employee: populatedEmployee,
      message: "Employee added successfully",
    });
  } catch (error) {
    if (createdUser) {
      await User.findByIdAndDelete(createdUser._id);
    }

    console.error("Add Employee Error:", error);

    return res.status(500).json({
      success: false,
      message: error.message || "Failed to add employee",
    });
  }
};

// GET ALL EMPLOYEES
export const getEmployees = async (req, res) => {
  try {
    const employees = await Employee.find()
      .populate("userId", "-password")
      .populate("department")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      employees,
    });
  } catch (error) {
    console.error("Get Employees Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch employees",
    });
  }
};

// GET SINGLE EMPLOYEE
export const getEmployee = async (req, res) => {
  try {
    let employee = await Employee.findById(req.params.id)
      .populate("userId", "-password")
      .populate("department");

    if (!employee) {
      employee = await Employee.findOne({ userId: req.params.id })
        .populate("userId", "-password")
        .populate("department");
    }

    if (!employee) {
      return res.status(404).json({
        success: false,
        message: "Employee not found",
      });
    }

    return res.status(200).json({
      success: true,
      employee,
    });
  } catch (error) {
    console.error("Get Employee Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch employee",
    });
  }
};

// UPDATE EMPLOYEE
export const updateEmployee = async (req, res) => {
  try {
    const {
      name,
      maritalStatus,
      designation,
      salary,
      department,
    } = req.body;

    const employee = await Employee.findById(req.params.id);

    if (!employee) {
      return res.status(404).json({
        success: false,
        message: "Employee not found",
      });
    }

    if (department) {
      const departmentExists = await Department.findById(department);

      if (!departmentExists) {
        return res.status(404).json({
          success: false,
          message: "Department not found",
        });
      }

      employee.department = department;
    }

    if (salary !== undefined) {
      const salaryAmount = Number(salary);

      if (!Number.isFinite(salaryAmount) || salaryAmount < 0) {
        return res.status(400).json({
          success: false,
          message: "Please enter a valid salary",
        });
      }

      employee.salary = salaryAmount;
    }

    if (maritalStatus !== undefined) {
      employee.maritalStatus = maritalStatus;
    }

    if (designation !== undefined) {
      employee.designation = designation.trim();
    }

    await employee.save();

    if (name !== undefined) {
      await User.findByIdAndUpdate(employee.userId, {
        name: name.trim(),
      });
    }

    const updatedEmployee = await Employee.findById(employee._id)
      .populate("userId", "-password")
      .populate("department");

    return res.status(200).json({
      success: true,
      employee: updatedEmployee,
      message: "Employee updated successfully",
    });
  } catch (error) {
    console.error("Update Employee Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to update employee",
    });
  }
};

// GET EMPLOYEES BY DEPARTMENT
export const fetchEmployeesByDepId = async (req, res) => {
  try {
    const departmentExists = await Department.findById(req.params.id);

    if (!departmentExists) {
      return res.status(404).json({
        success: false,
        message: "Department not found",
      });
    }

    const employees = await Employee.find({
      department: req.params.id,
    })
      .populate("userId", "-password")
      .populate("department");

    return res.status(200).json({
      success: true,
      employees,
    });
  } catch (error) {
    console.error("Fetch Department Employees Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch department employees",
    });
  }
};

// DELETE EMPLOYEE
export const deleteEmployee = async (req, res) => {
  try {
    const employee = await Employee.findById(req.params.id);

    if (!employee) {
      return res.status(404).json({
        success: false,
        message: "Employee not found",
      });
    }

    const user = await User.findById(employee.userId);

    // Delete related salary and leave records
    await Salary.deleteMany({ employeeId: employee._id });
    await Leave.deleteMany({ employeeId: employee._id });

    // Delete employee profile image
    if (user?.profileImage) {
      const imagePath = path.join(uploadDirectory, user.profileImage);

      if (fs.existsSync(imagePath)) {
        fs.unlinkSync(imagePath);
      }
    }

    // Delete employee and user account
    await Employee.findByIdAndDelete(employee._id);

    if (user) {
      await User.findByIdAndDelete(user._id);
    }

    return res.status(200).json({
      success: true,
      message: "Employee deleted successfully",
    });
  } catch (error) {
    console.error("Delete Employee Error:", error);

    return res.status(500).json({
      success: false,
      message: error.message || "Failed to delete employee",
    });
  }
};
