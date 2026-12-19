
import Attendance from "../models/Attendance.js";
import Employee from "../models/Employee.js";

// Employee Check In
export const checkIn = async (req, res) => {
  try {
    const employee = await Employee.findOne({ userId: req.user._id });

    if (!employee) {
      return res.status(404).json({
        success: false,
        message: "Employee not found",
      });
    }

    const today = new Date().toISOString().split("T")[0];

    const existingAttendance = await Attendance.findOne({
      employeeId: employee._id,
      date: today,
    });

    if (existingAttendance) {
      return res.status(400).json({
        success: false,
        message: "You have already checked in today",
      });
    }

    const attendance = await Attendance.create({
      employeeId: employee._id,
      date: today,
      checkIn: new Date(),
      status: "Present",
    });

    return res.status(201).json({
      success: true,
      message: "Check-in successful",
      attendance,
    });
  } catch (error) {
    console.error("Check-in error:", error);

    return res.status(500).json({
      success: false,
      message: "Check-in failed",
    });
  }
};

// Employee Check Out
export const checkOut = async (req, res) => {
  try {
    const employee = await Employee.findOne({ userId: req.user._id });

    if (!employee) {
      return res.status(404).json({
        success: false,
        message: "Employee not found",
      });
    }

    const today = new Date().toISOString().split("T")[0];

    const attendance = await Attendance.findOne({
      employeeId: employee._id,
      date: today,
    });

    if (!attendance) {
      return res.status(404).json({
        success: false,
        message: "Please check in first",
      });
    }

    if (attendance.checkOut) {
      return res.status(400).json({
        success: false,
        message: "You have already checked out",
      });
    }

    attendance.checkOut = new Date();

    await attendance.save();

    return res.status(200).json({
      success: true,
      message: "Check-out successful",
      attendance,
    });
  } catch (error) {
    console.error("Check-out error:", error);

    return res.status(500).json({
      success: false,
      message: "Check-out failed",
    });
  }
};

// Get Employee Attendance
export const getMyAttendance = async (req, res) => {
  try {
    const employee = await Employee.findOne({ userId: req.user._id });

    if (!employee) {
      return res.status(404).json({
        success: false,
        message: "Employee not found",
      });
    }

    const attendance = await Attendance.find({
      employeeId: employee._id,
    }).sort({ date: -1 });

    return res.status(200).json({
      success: true,
      attendance,
    });
  } catch (error) {
    console.error("Attendance fetch error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch attendance",
    });
  }
};

// Admin: Get All Employee Attendance
export const getAllAttendance = async (req, res) => {
  try {
    const { date } = req.query;

    const filter = {};

    if (date) {
      filter.date = date;
    }

    const attendance = await Attendance.find(filter)
      .populate({
        path: "employeeId",
        select: "employeeId designation department userId",
        populate: [
          {
            path: "userId",
            select: "name email",
          },
          {
            path: "department",
            select: "dep_name",
          },
        ],
      })
      .sort({ date: -1 });

    return res.status(200).json({
      success: true,
      total: attendance.length,
      attendance,
    });
  } catch (error) {
    console.error("All attendance error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch all attendance",
    });
  }
};

// Admin: Monthly Attendance Report
export const getMonthlyAttendanceReport = async (req, res) => {
  try {
    const { month, year } = req.query;

    const selectedMonth = Number(month);
    const selectedYear = Number(year);

    if (
      !Number.isInteger(selectedMonth) ||
      selectedMonth < 1 ||
      selectedMonth > 12 ||
      !Number.isInteger(selectedYear) ||
      selectedYear < 2000 ||
      selectedYear > 2100
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide a valid month and year",
      });
    }

    const startDate = `${selectedYear}-${String(selectedMonth).padStart(2, "0")}-01`;

    const endDate = `${selectedYear}-${String(selectedMonth + 1).padStart(2, "0")}-01`;

    const lastDay = new Date(
      selectedYear,
      selectedMonth,
      0
    ).getDate();

    const employees = await Employee.find()
      .populate("userId", "name email")
      .populate("department", "dep_name");

    const attendanceRecords = await Attendance.find({
      date: {
        $gte: startDate,
        $lte: `${selectedYear}-${String(selectedMonth).padStart(2, "0")}-${String(lastDay).padStart(2, "0")}`,
      },
    });

    const report = employees.map((employee) => {
      const employeeRecords = attendanceRecords.filter(
        (record) =>
          record.employeeId.toString() === employee._id.toString()
      );

      const presentDays = employeeRecords.filter(
        (record) => record.status === "Present"
      ).length;

      const absentDays = employeeRecords.filter(
        (record) => record.status === "Absent"
      ).length;

      const halfDays = employeeRecords.filter(
        (record) => record.status === "Half Day"
      ).length;

      return {
        employeeId: employee.employeeId,
        name: employee.userId?.name || "N/A",
        department: employee.department?.dep_name || "N/A",
        presentDays,
        absentDays,
        halfDays,
        recordedDays: employeeRecords.length,
      };
    });

    return res.status(200).json({
      success: true,
      month: selectedMonth,
      year: selectedYear,
      totalEmployees: employees.length,
      totalRecords: attendanceRecords.length,
      report,
    });
  } catch (error) {
    console.error("Monthly attendance report error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to generate monthly attendance report",
    });
  }
};
