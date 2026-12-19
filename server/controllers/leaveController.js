
import Leave from "../models/Leave.js";
import Employee from "../models/Employee.js";

const getDayDifference = (startDate, endDate) => {
  const start = new Date(startDate);
  const end = new Date(endDate);

  const startUTC = Date.UTC(
    start.getUTCFullYear(),
    start.getUTCMonth(),
    start.getUTCDate()
  );

  const endUTC = Date.UTC(
    end.getUTCFullYear(),
    end.getUTCMonth(),
    end.getUTCDate()
  );

  return Math.floor((endUTC - startUTC) / 86400000) + 1;
};

// Employee: Apply Leave
export const addLeave = async (req, res) => {
  try {
    const { leaveType, startDate, endDate, reason } = req.body;

    if (!leaveType || !startDate || !endDate || !reason?.trim()) {
      return res.status(400).json({
        success: false,
        message: "Please provide all leave details",
      });
    }

    const employee = await Employee.findOne({
      userId: req.user._id,
    });

    if (!employee) {
      return res.status(404).json({
        success: false,
        message: "Employee record not found",
      });
    }

    const allowedLeaveTypes = [
      "Sick Leave",
      "Casual Leave",
      "Annual Leave",
    ];

    if (!allowedLeaveTypes.includes(leaveType)) {
      return res.status(400).json({
        success: false,
        message: "Invalid leave type",
      });
    }

    const start = new Date(startDate);
    const end = new Date(endDate);

    if (
      Number.isNaN(start.getTime()) ||
      Number.isNaN(end.getTime()) ||
      end < start
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide valid leave dates",
      });
    }

    const leave = await Leave.create({
      employeeId: employee._id,
      leaveType,
      startDate: start,
      endDate: end,
      reason: reason.trim(),
      status: "Pending",
    });

    return res.status(201).json({
      success: true,
      leave,
      message: "Leave request submitted successfully",
    });
  } catch (error) {
    console.error("Add Leave Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to submit leave request",
    });
  }
};

// Employee: Get Own Leaves
export const getLeave = async (req, res) => {
  try {
    const employee = await Employee.findOne({
      userId: req.user._id,
    });

    if (!employee) {
      return res.status(404).json({
        success: false,
        message: "Employee not found",
      });
    }

    const leaves = await Leave.find({
      employeeId: employee._id,
    }).sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      leaves,
    });
  } catch (error) {
    console.error("Get Employee Leaves Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch employee leaves",
    });
  }
};

// Admin: Get All Leaves
export const getLeaves = async (req, res) => {
  try {
    const leaves = await Leave.find()
      .populate({
        path: "employeeId",
        populate: [
          {
            path: "userId",
            select: "name email profileImage",
          },
          {
            path: "department",
            select: "dep_name",
          },
        ],
      })
      .sort({ createdAt: -1 });

    const formattedLeaves = leaves.map((leave) => {
      const employee = leave.employeeId;

      return {
        ...leave.toObject(),
        name: employee?.userId?.name || "N/A",
        department: employee?.department?.dep_name || "N/A",
        days: getDayDifference(leave.startDate, leave.endDate),
      };
    });

    return res.status(200).json({
      success: true,
      leaves: formattedLeaves,
    });
  } catch (error) {
    console.error("Get All Leaves Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch leaves",
    });
  }
};

// Admin: Update Leave Status
export const updateLeaveStatus = async (req, res) => {
  try {
    const { status } = req.body;

    if (!["Approved", "Rejected"].includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid leave status",
      });
    }

    const leave = await Leave.findByIdAndUpdate(
      req.params.id,
      { status },
      {
        new: true,
        runValidators: true,
      }
    );

    if (!leave) {
      return res.status(404).json({
        success: false,
        message: "Leave request not found",
      });
    }

    return res.status(200).json({
      success: true,
      leave,
      message: `Leave ${status.toLowerCase()} successfully`,
    });
  } catch (error) {
    console.error("Update Leave Status Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to update leave status",
    });
  }
};
