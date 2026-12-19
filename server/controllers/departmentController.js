
import Department from "../models/Department.js";
import Employee from "../models/Employee.js";

export const getDepartments = async (req, res) => {
  try {
    const departments = await Department.find().sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      departments,
    });
  } catch (error) {
    console.error("Get Departments Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch departments",
    });
  }
};

export const addDepartment = async (req, res) => {
  try {
    const { dep_name, description } = req.body;

    if (!dep_name || !dep_name.trim()) {
      return res.status(400).json({
        success: false,
        message: "Department name is required",
      });
    }

    const existingDepartment = await Department.findOne({
      dep_name: dep_name.trim(),
    });

    if (existingDepartment) {
      return res.status(409).json({
        success: false,
        message: "Department already exists",
      });
    }

    const department = await Department.create({
      dep_name: dep_name.trim(),
      description: description?.trim() || "",
    });

    return res.status(201).json({
      success: true,
      department,
      message: "Department added successfully",
    });
  } catch (error) {
    console.error("Add Department Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to add department",
    });
  }
};

export const getDepartment = async (req, res) => {
  try {
    const department = await Department.findById(req.params.id);

    if (!department) {
      return res.status(404).json({
        success: false,
        message: "Department not found",
      });
    }

    return res.status(200).json({
      success: true,
      department,
    });
  } catch (error) {
    console.error("Get Department Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch department",
    });
  }
};

export const updateDepartment = async (req, res) => {
  try {
    const { dep_name, description } = req.body;

    if (!dep_name || !dep_name.trim()) {
      return res.status(400).json({
        success: false,
        message: "Department name is required",
      });
    }

    const existingDepartment = await Department.findOne({
      dep_name: dep_name.trim(),
      _id: { $ne: req.params.id },
    });

    if (existingDepartment) {
      return res.status(409).json({
        success: false,
        message: "Department name already exists",
      });
    }

    const department = await Department.findByIdAndUpdate(
      req.params.id,
      {
        dep_name: dep_name.trim(),
        description: description?.trim() || "",
      },
      { new: true, runValidators: true }
    );

    if (!department) {
      return res.status(404).json({
        success: false,
        message: "Department not found",
      });
    }

    return res.status(200).json({
      success: true,
      department,
      message: "Department updated successfully",
    });
  } catch (error) {
    console.error("Update Department Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to update department",
    });
  }
};

export const deleteDepartment = async (req, res) => {
  try {
    const employeeExists = await Employee.exists({
      department: req.params.id,
    });

    if (employeeExists) {
      return res.status(409).json({
        success: false,
        message: "Cannot delete a department assigned to employees",
      });
    }

    const department = await Department.findByIdAndDelete(req.params.id);

    if (!department) {
      return res.status(404).json({
        success: false,
        message: "Department not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Department deleted successfully",
    });
  } catch (error) {
    console.error("Delete Department Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to delete department",
    });
  }
};
