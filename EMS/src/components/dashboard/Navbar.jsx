
import React from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/authContext";

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login", { replace: true });
  };

  return (
    <header className="h-16 bg-teal-600 px-4 md:px-6 flex items-center justify-between shadow">
      <p className="text-white ml-[50px] font-semibold">
        Welcome, {user?.name || "Admin"}
      </p>

      <button
        onClick={handleLogout}
        className="px-4 py-2 bg-teal-800 text-white rounded-lg hover:bg-teal-900 transition"
      >
        Logout
      </button>
    </header>
  );
};

export default Navbar;
