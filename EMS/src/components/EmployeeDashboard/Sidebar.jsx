
import React, { useState } from "react";
import { NavLink } from "react-router-dom";
import {
  FaCalendarAlt,
  FaMoneyBillWave,
  FaTachometerAlt,
  FaUser,
  FaCogs,
  FaClock,
  FaBars,
  FaTimes,
  FaComments,
} from "react-icons/fa";

import { useAuth } from "../../context/authContext";

const Sidebar = () => {
  const { user } = useAuth();
  const [isOpen, setIsOpen] = useState(false);

  const links = [
    {
      to: "/employee-dashboard",
      label: "Dashboard",
      icon: <FaTachometerAlt />,
      end: true,
    },
    {
      to: `/employee-dashboard/profile/${user?._id}`,
      label: "My Profile",
      icon: <FaUser />,
    },
    {
      to: "/employee-dashboard/attendance",
      label: "Attendance",
      icon: <FaClock />,
    },
    {
      to: "/employee-dashboard/leaves",
      label: "Leaves",
      icon: <FaCalendarAlt />,
    },
    {
      to: `/employee-dashboard/salary/${user?._id}`,
      label: "Salary",
      icon: <FaMoneyBillWave />,
    },
    {
      to: "/employee-dashboard/chat",
      label: "Chat",
      icon: <FaComments />,
    },
    {
      to: "/employee-dashboard/setting",
      label: "Settings",
      icon: <FaCogs />,
    },
  ];

  return (
    <>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="md:hidden fixed top-4 left-4 z-50 bg-teal-600 text-white p-3 rounded-lg shadow-lg"
        aria-label="Toggle menu"
      >
        {isOpen ? <FaTimes size={20} /> : <FaBars size={20} />}
      </button>

      {isOpen && (
        <div
          onClick={() => setIsOpen(false)}
          className="md:hidden fixed inset-0 bg-black/50 z-30"
        />
      )}

      <aside
        className={`bg-gray-800 text-white w-64 min-h-screen fixed left-0 top-0 z-40 transition-transform duration-300
          ${isOpen ? "translate-x-0" : "-translate-x-full"}
          md:translate-x-0`}
      >
        <div className="bg-teal-600 h-16 flex items-center justify-center">
          <h1 className="text-2xl font-bold">
            Employee MS
          </h1>
        </div>

        <nav className="p-4 space-y-2">
          {links.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              end={link.end}
              onClick={() => setIsOpen(false)}
              className={({ isActive }) =>
                `flex items-center gap-4 px-4 py-3 rounded-lg transition ${
                  isActive
                    ? "bg-teal-600 text-white"
                    : "text-gray-300 hover:bg-gray-700 hover:text-white"
                }`
              }
            >
              {link.icon}
              <span>{link.label}</span>
            </NavLink>
          ))}
        </nav>
      </aside>
    </>
  );
};

export default Sidebar;
