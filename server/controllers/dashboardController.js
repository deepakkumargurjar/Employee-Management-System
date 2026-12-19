
import Employee from "../models/Employee.js";
import Department from "../models/Department.js";
import Leave from "../models/Leave.js";

export const getDashboardSummary = async (req, res) => {
  try {
    const [
      totalEmployees,
      totalDepartments,
      salaryResult,
      leaveApplied,
      leaveApproved,
      leavePending,
      leaveRejected,
    ] = await Promise.all([
      Employee.countDocuments(),

      Department.countDocuments(),

      Employee.aggregate([
        {
          $group: {
            _id: null,
            total: { $sum: "$salary" },
          },
        },
      ]),

      Leave.countDocuments(),

      Leave.countDocuments({ status: "Approved" }),

      Leave.countDocuments({ status: "Pending" }),

      Leave.countDocuments({ status: "Rejected" }),
    ]);

    const monthlySalary = salaryResult[0]?.total || 0;

    return res.status(200).json({
      success: true,
      stats: {
        totalEmployees,
        totalDepartments,
        monthlySalary,
        leaveApplied,
        leaveApproved,
        leavePending,
        leaveRejected,
      },
    });
  } catch (error) {
    console.error("Dashboard Summary Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch dashboard summary",
    });
  }
};
