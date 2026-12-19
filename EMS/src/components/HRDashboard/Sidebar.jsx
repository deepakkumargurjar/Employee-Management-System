
import React, { useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/authContext";

import {
  FaChartLine,
  FaUsers,
  FaBuilding,
  FaCalendarCheck,
  FaCalendarAlt,
  FaUserCircle,
  FaSignOutAlt,
  FaBars,
  FaTimes,
  FaComments,
} from "react-icons/fa";

const Sidebar = () => {
  const [isOpen, setIsOpen] = useState(false);

  const navigate = useNavigate();
  const { logout } = useAuth();

  const handleLogout = () => {
    logout();
    setIsOpen(false);
    navigate("/login", { replace: true });
  };

  const links = [
    {
      path: "/hr-dashboard",
      name: "Dashboard",
      icon: <FaChartLine />,
      end: true,
    },
    {
      path: "/hr-dashboard/employees",
      name: "Employees",
      icon: <FaUsers />,
    },
    {
      path: "/hr-dashboard/departments",
      name: "Departments",
      icon: <FaBuilding />,
    },
    {
      path: "/hr-dashboard/attendance",
      name: "Attendance",
      icon: <FaCalendarCheck />,
    },
    {
      path: "/hr-dashboard/leaves",
      name: "Leave Management",
      icon: <FaCalendarAlt />,
    },
    {
      path: "/hr-dashboard/chat",
      name: "Chat",
      icon: <FaComments />,
    },
    {
      path: "/hr-dashboard/profile",
      name: "My Profile",
      icon: <FaUserCircle />,
    },
  ];

  return (
    <>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="md:hidden fixed top-5 left-4 z-50 bg-[#101C35] text-white p-3 rounded-lg shadow-lg"
      >
        {isOpen ? <FaTimes /> : <FaBars />}
      </button>

      {isOpen && (
        <div
          onClick={() => setIsOpen(false)}
          className="md:hidden fixed inset-0 bg-black/50 z-30"
        />
      )}

      <aside
        className={`fixed top-0 left-0 z-40 h-screen w-64 bg-[#101C35] text-white flex flex-col transition-transform duration-300 ${
          isOpen ? "translate-x-0" : "-translate-x-full"
        } md:translate-x-0`}
      >
        <div className="h-20 flex items-center px-6 border-b border-white/10">
          <div className="w-10 h-10 rounded-xl bg-teal-500 flex items-center justify-center font-bold text-xl">
            HB
          </div>

          <div className="ml-3">
            <h1 className="font-bold text-lg">HB.PVT.LTD.</h1>
            <p className="text-xs text-gray-400">HR Management</p>
          </div>
        </div>

        <nav className="flex-1 p-5 overflow-y-auto">
          <div className="space-y-2">
            {links.map((link) => (
              <NavLink
                key={link.path}
                to={link.path}
                end={link.end}
                onClick={() => setIsOpen(false)}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-200 ${
                    isActive
                      ? "bg-teal-500 text-white shadow-lg"
                      : "text-gray-300 hover:bg-white/10 hover:text-white"
                  }`
                }
              >
                <span className="text-lg">{link.icon}</span>
                <span className="text-sm font-medium">{link.name}</span>
              </NavLink>
            ))}
          </div>
        </nav>

        <div className="p-5 border-t border-white/10">
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-4 py-3 rounded-lg text-gray-300 hover:bg-red-500/20 hover:text-white transition"
          >
            <FaSignOutAlt />
            <span className="text-sm font-medium">Logout</span>
          </button>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
