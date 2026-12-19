
import React from "react";
import { Outlet, useNavigate } from "react-router-dom";
import { FaSignOutAlt } from "react-icons/fa";

import Sidebar from "../components/EmployeeDashboard/Sidebar";
import { useAuth } from "../context/authContext";

const EmployeeDashboard = () => {
  const { logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <div className="min-h-screen bg-gray-100">
      <Sidebar />

      {/* Main Content */}
      <div className="min-h-screen md:ml-64">

        {/* Header */}
        <header className="h-16 bg-teal-600 flex items-center justify-between pl-16 pr-3 sm:pl-20 sm:pr-6 md:px-6">

          <h2 className="text-white font-semibold text-sm sm:text-lg">
            Employee Management System
          </h2>

          <button
            onClick={handleLogout}
            className="flex items-center gap-2 bg-white text-teal-700 hover:bg-gray-100 px-3 sm:px-4 py-2 rounded-lg font-semibold text-sm transition"
          >
            <FaSignOutAlt />
            <span>Logout</span>
          </button>

        </header>

        {/* Page Content */}
        <main className="p-3 sm:p-4 md:p-6 overflow-x-hidden">
          <Outlet />
        </main>

      </div>
    </div>
  );
};

export default EmployeeDashboard;
