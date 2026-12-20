import React, { useEffect, useState } from "react";
import axios from "axios";
import SummaryCard from "./SummaryCard";
import { API_URL } from "../../config";

import {
  FaBuilding,
  FaCheckCircle,
  FaFileAlt,
  FaHourglassHalf,
  FaMoneyBillWave,
  FaTimesCircle,
  FaUsers,
} from "react-icons/fa";

const AdminSummary = () => {
  const [stats, setStats] = useState({
    totalEmployees: 0,
    totalDepartments: 0,
    monthlySalary: 0,
    leaveApplied: 0,
    leaveApproved: 0,
    leavePending: 0,
    leaveRejected: 0,
  });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const response = await axios.get(
          `${API_URL}/dashboard/summary`,
          {
            headers: {
              Authorization: `Bearer ${localStorage.getItem("token")}`,
            },
          }
        );

        if (response.data.success) {
          setStats(response.data.stats);
        }
      } catch (err) {
        setError(
          err.response?.data?.message || "Unable to load dashboard data."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  const formatSalary = (amount) => {
    return `₹${Number(amount || 0).toLocaleString("en-IN")}`;
  };

  if (loading) {
    return (
      <div className="py-10 text-center text-gray-500">
        Loading dashboard data...
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-4 bg-red-50 text-red-600 rounded-lg">
        {error}
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-2xl font-bold text-gray-800">
          Dashboard Overview
        </h2>
        <p className="text-gray-500 mt-1">
          Welcome to Employee Management System
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
        <SummaryCard
          icon={<FaUsers />}
          text="Total Employees"
          number={stats.totalEmployees}
          color="bg-teal-600"
        />

        <SummaryCard
          icon={<FaBuilding />}
          text="Total Departments"
          number={stats.totalDepartments}
          color="bg-blue-600"
        />

        <SummaryCard
          icon={<FaMoneyBillWave />}
          text="Monthly Salary"
          number={formatSalary(stats.monthlySalary)}
          color="bg-purple-600"
        />
      </div>

      <section>
        <h3 className="text-xl font-bold text-gray-800 mb-5">
          Leave Details
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
          <SummaryCard
            icon={<FaFileAlt />}
            text="Leave Applied"
            number={stats.leaveApplied}
            color="bg-teal-600"
          />

          <SummaryCard
            icon={<FaCheckCircle />}
            text="Leave Approved"
            number={stats.leaveApproved}
            color="bg-green-600"
          />

          <SummaryCard
            icon={<FaHourglassHalf />}
            text="Leave Pending"
            number={stats.leavePending}
            color="bg-yellow-600"
          />

          <SummaryCard
            icon={<FaTimesCircle />}
            text="Leave Rejected"
            number={stats.leaveRejected}
            color="bg-red-600"
          />
        </div>
      </section>
    </div>
  );
};

export default AdminSummary;