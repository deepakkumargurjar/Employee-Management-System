
import React, { useEffect, useState } from "react";
import { Outlet, useLocation } from "react-router-dom";
import axios from "axios";
import { useAuth } from "../context/authContext";
import Sidebar from "../components/HRDashboard/Sidebar";

import {
  FaUsers,
  FaCalendarCheck,
  FaCalendarAlt,
  FaBriefcase,
  FaChartLine,
  FaBell,
  FaUserTie,
} from "react-icons/fa";

const HRDashboard = () => {
  const { user } = useAuth();
  const location = useLocation();

  const isDashboardHome = location.pathname === "/hr-dashboard";

  const [employees, setEmployees] = useState([]);
  const [attendance, setAttendance] = useState([]);
  const [leaves, setLeaves] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(true);

  const token = localStorage.getItem("token");

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setLoading(true);

        const headers = {
          Authorization: `Bearer ${token}`,
        };

        const today = new Date();
        const todayDate = [
          today.getFullYear(),
          String(today.getMonth() + 1).padStart(2, "0"),
          String(today.getDate()).padStart(2, "0"),
        ].join("-");

        const results = await Promise.allSettled([
          axios.get("http://localhost:5000/api/hr/employees", { headers }),
          axios.get(
            `http://localhost:5000/api/attendance/all?date=${todayDate}`,
            { headers }
          ),
          axios.get("http://localhost:5000/api/leave", { headers }),
          axios.get("http://localhost:5000/api/hr/departments", { headers }),
        ]);

        const getArray = (result, keys) => {
          if (result.status !== "fulfilled") return [];

          const data = result.value.data;

          if (Array.isArray(data)) return data;

          for (const key of keys) {
            if (Array.isArray(data?.[key])) {
              return data[key];
            }
          }

          return [];
        };

        setEmployees(getArray(results[0], ["employees", "data"]));
        setAttendance(getArray(results[1], ["attendance", "records", "data"]));
        setLeaves(getArray(results[2], ["leaves", "data"]));
        setDepartments(getArray(results[3], ["departments", "data"]));

      } catch (error) {
        console.error("HR Dashboard Error:", error);
      } finally {
        setLoading(false);
      }
    };

    if (isDashboardHome && token) {
      fetchDashboardData();
    }
  }, [isDashboardHome, token]);

  const pendingLeaves = leaves.filter(
    (leave) => leave.status?.toLowerCase() === "pending"
  ).length;

  const presentEmployees = attendance.filter(
    (record) => record.status?.toLowerCase() === "present"
  ).length;

  const stats = [
    {
      title: "Total Employees",
      value: employees.length,
      icon: <FaUsers />,
      color: "bg-blue-100 text-blue-600",
    },
    {
      title: "Today's Attendance",
      value: presentEmployees,
      icon: <FaCalendarCheck />,
      color: "bg-green-100 text-green-600",
    },
    {
      title: "Pending Leaves",
      value: pendingLeaves,
      icon: <FaCalendarAlt />,
      color: "bg-orange-100 text-orange-600",
    },
    {
      title: "Open Positions",
      value: "N/A",
      subtitle: "Recruitment module not configured",
      icon: <FaBriefcase />,
      color: "bg-purple-100 text-purple-600",
    },
  ];

  const recentActivities = [
    ...attendance.map((item) => ({
      id: item._id,
      title: `${item.employee?.name || item.name || "Employee"} - Attendance`,
      description: `Status: ${item.status || "Recorded"}`,
      date: item.date || item.createdAt,
      type: "attendance",
    })),
    ...leaves.map((item) => ({
      id: item._id,
      title: `${item.name || item.employee?.name || "Employee"} - Leave Application`,
      description: `Leave Status: ${item.status || "Pending"}`,
      date: item.createdAt,
      type: "leave",
    })),
  ]
    .sort((a, b) => new Date(b.date || 0) - new Date(a.date || 0))
    .slice(0, 6);

  return (
    <div className="min-h-screen bg-gray-100">
      <Sidebar />

      <main className="min-h-screen md:ml-64">
        {/* Navbar */}
        <header className="h-20 bg-white shadow-sm flex items-center justify-between pl-16 pr-4 sm:pl-20 sm:pr-8 md:px-8">
          <div>
            <h2 className="text-xl font-bold text-gray-800">
              HR Dashboard
            </h2>

            <p className="text-sm text-gray-500">
              Human Resource Management
            </p>
          </div>

          <div className="flex items-center gap-4">
            <button className="relative text-gray-500 text-xl">
              <FaBell />
            </button>

            <div className="w-10 h-10 rounded-full bg-teal-100 text-teal-700 flex items-center justify-center">
              <FaUserTie />
            </div>

            <div className="hidden sm:block">
              <p className="text-sm font-semibold text-gray-800">
                {user?.name || "HR Manager"}
              </p>

              <p className="text-xs text-gray-500">
                HR Manager
              </p>
            </div>
          </div>
        </header>

        {/* Main Content */}
        <section className="p-4 sm:p-8">
          {isDashboardHome ? (
            <>
              <div className="mb-8">
                <h1 className="text-2xl font-bold text-gray-800">
                  Welcome, {user?.name || "HR Manager"}!
                </h1>

                <p className="text-gray-500 mt-1">
                  Here's your HR management overview.
                </p>
              </div>

              {/* Statistics Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
                {stats.map((item, index) => (
                  <div
                    key={index}
                    className="bg-white rounded-xl p-6 shadow-sm border border-gray-100"
                  >
                    <div className="flex items-center justify-between gap-3">
                      <div>
                        <p className="text-sm text-gray-500">
                          {item.title}
                        </p>

                        <h3 className="text-3xl font-bold text-gray-800 mt-3">
                          {loading ? "..." : item.value}
                        </h3>

                        {item.subtitle && (
                          <p className="text-xs text-gray-400 mt-2">
                            {item.subtitle}
                          </p>
                        )}
                      </div>

                      <div className={`w-12 h-12 shrink-0 rounded-xl flex items-center justify-center text-xl ${item.color}`}>
                        {item.icon}
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Dashboard Sections */}
              <div className="grid grid-cols-1 xl:grid-cols-2 gap-6 mt-8">

                {/* Recent Activity */}
                <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
                  <h3 className="text-lg font-bold text-gray-800 mb-5">
                    Recent Activity
                  </h3>

                  {loading ? (
                    <p className="text-center text-gray-500 py-10">
                      Loading activities...
                    </p>
                  ) : recentActivities.length > 0 ? (
                    <div className="space-y-4">
                      {recentActivities.map((activity, index) => (
                        <div
                          key={activity.id || index}
                          className="flex items-start gap-3 border-b border-gray-100 pb-4 last:border-0"
                        >
                          <div className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 ${
                            activity.type === "attendance"
                              ? "bg-green-100 text-green-600"
                              : "bg-orange-100 text-orange-600"
                          }`}>
                            {activity.type === "attendance" ? (
                              <FaCalendarCheck />
                            ) : (
                              <FaCalendarAlt />
                            )}
                          </div>

                          <div className="min-w-0">
                            <p className="text-sm font-semibold text-gray-800">
                              {activity.title}
                            </p>

                            <p className="text-xs text-gray-500 mt-1">
                              {activity.description}
                            </p>

                            <p className="text-xs text-gray-400 mt-1">
                              {activity.date
                                ? new Date(activity.date).toLocaleString()
                                : "Date unavailable"}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="py-10 text-center">
                      <FaChartLine className="text-4xl text-gray-300 mx-auto mb-3" />
                      <p className="text-gray-500">
                        No recent activity available.
                      </p>
                    </div>
                  )}
                </div>

                {/* HR Overview */}
                <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
                  <h3 className="text-lg font-bold text-gray-800 mb-5">
                    HR Overview
                  </h3>

                  {loading ? (
                    <p className="text-center text-gray-500 py-10">
                      Loading HR statistics...
                    </p>
                  ) : departments.length > 0 ? (
                    <div className="space-y-5">
                      <div className="flex justify-between items-center">
                        <p className="text-sm text-gray-500">
                          Total Departments
                        </p>

                        <p className="text-xl font-bold text-gray-800">
                          {departments.length}
                        </p>
                      </div>

                      <div className="flex justify-between items-center">
                        <p className="text-sm text-gray-500">
                          Total Employees
                        </p>

                        <p className="text-xl font-bold text-gray-800">
                          {employees.length}
                        </p>
                      </div>

                      <div className="border-t pt-4">
                        <h4 className="font-semibold text-gray-700 mb-4">
                          Department-wise Employees
                        </h4>

                        <div className="space-y-4">
                          {departments.map((department) => (
                            <div key={department._id}>
                              <div className="flex justify-between text-sm mb-2">
                                <span className="text-gray-600">
                                  {department.dep_name}
                                </span>

                                <span className="font-semibold text-gray-800">
                                  {department.employeeCount ?? 0}
                                </span>
                              </div>

                              <div className="w-full h-2 bg-gray-100 rounded-full overflow-hidden">
                                <div
                                  className="h-full bg-teal-500 rounded-full"
                                  style={{
                                    width: `${
                                      employees.length
                                        ? Math.min(
                                            ((department.employeeCount || 0) /
                                              employees.length) *
                                              100,
                                            100
                                          )
                                        : 0
                                    }%`,
                                  }}
                                />
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="py-10 text-center">
                      <FaUsers className="text-4xl text-gray-300 mx-auto mb-3" />
                      <p className="text-gray-500">
                        No department statistics available.
                      </p>
                    </div>
                  )}
                </div>

              </div>
            </>
          ) : (
            <Outlet />
          )}
        </section>
      </main>
    </div>
  );
};

export default HRDashboard;
