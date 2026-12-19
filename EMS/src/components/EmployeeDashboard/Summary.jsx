
import React from "react";
import { FaUser } from "react-icons/fa";
import { useAuth } from "../../context/authContext";

const Summary = () => {
  const { user } = useAuth();

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-gray-800">
          Employee Dashboard
        </h2>
        <p className="text-gray-500 mt-1">
          Welcome to your personal dashboard
        </p>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 flex items-center gap-5 max-w-xl">
        <div className="bg-teal-600 text-white rounded-xl p-5 text-3xl">
          <FaUser />
        </div>

        <div>
          <p className="text-gray-500 font-medium">Welcome Back</p>
          <h3 className="text-2xl font-bold text-gray-800">
            {user?.name || "Employee"}
          </h3>
          <p className="text-sm text-teal-600 mt-1">
            {user?.role || "Employee"}
          </p>
        </div>
      </div>
    </div>
  );
};

export default Summary;
