
import React, { useEffect, useState } from "react";
import axios from "axios";
import { useAuth } from "../../context/authContext";
import { API_URL, SERVER_URL } from "../../config";

const Profile = () => {
  const { user } = useAuth();

  const [employee, setEmployee] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!user?._id) {
      setLoading(false);
      return;
    }

    const fetchProfile = async () => {
      try {
        const response = await axios.get(
          `${API_URL}/employee/${user._id}`,
          {
            headers: {
              Authorization: `Bearer ${localStorage.getItem("token")}`,
            },
          }
        );

        if (response.data.success && response.data.employee) {
          setEmployee(response.data.employee);
        } else {
          setError("Your employee profile was not found.");
        }
      } catch (err) {
        setError("Unable to load your profile.");
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, [user?._id]);

  if (loading) {
    return <p className="text-gray-500 p-6">Loading your profile...</p>;
  }

  if (error || !employee) {
    return (
      <div className="bg-white p-6 rounded-xl">
        <p className="text-red-600">{error || "Profile not found."}</p>
      </div>
    );
  }

  const details = [
    ["Employee ID", employee.employeeId],
    ["Name", employee.userId?.name],
    ["Email", employee.userId?.email],
    ["Date of Birth", employee.dob?.split("T")[0]],
    ["Gender", employee.gender],
    ["Marital Status", employee.maritalStatus],
    ["Designation", employee.designation],
    ["Department", employee.department?.dep_name],
    ["Salary", employee.salary],
  ];

  return (
    <div className="max-w-4xl mx-auto bg-white rounded-xl shadow-sm border border-gray-100 p-6 md:p-8">
      <h2 className="text-2xl font-bold text-gray-800 mb-6">
        My Profile
      </h2>

      <div className="flex items-center gap-5 border-b pb-6 mb-6">
        {employee.userId?.profileImage ? (
          <img
            src={`${SERVER_URL}/uploads/${employee.userId.profileImage}`}
            alt="Profile"
            className="w-20 h-20 rounded-full object-cover"
          />
        ) : (
          <div className="w-20 h-20 rounded-full bg-teal-100 text-teal-700 flex items-center justify-center text-2xl font-bold">
            {employee.userId?.name?.charAt(0)?.toUpperCase() || "E"}
          </div>
        )}

        <div>
          <h3 className="text-xl font-bold text-gray-800">
            {employee.userId?.name || "Employee"}
          </h3>
          <p className="text-gray-500">{employee.designation}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
        {details.map(([label, value]) => (
          <div key={label} className="border-b pb-3">
            <p className="text-sm text-gray-500">{label}</p>
            <p className="font-medium text-gray-800 mt-1">
              {value || "N/A"}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Profile;
