
import React, { useEffect, useState } from "react";
import axios from "axios";
import { Link, useParams } from "react-router-dom";
import { API_URL, SERVER_URL } from "../../config";

const View = () => {
  const { id } = useParams();

  const [employee, setEmployee] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchEmployee = async () => {
      try {
        const response = await axios.get(
          `${API_URL}/employee/${id}`,
          {
            headers: {
              Authorization: `Bearer ${localStorage.getItem("token")}`,
            },
          }
        );

        if (response.data.success && response.data.employee) {
          setEmployee(response.data.employee);
        } else {
          setError("Employee not found.");
        }
      } catch (err) {
        setError("Unable to load employee details.");
      } finally {
        setLoading(false);
      }
    };

    fetchEmployee();
  }, [id]);

  if (loading) {
    return <p className="p-6 text-gray-500">Loading employee details...</p>;
  }

  if (error || !employee) {
    return (
      <div className="bg-white rounded-xl p-6">
        <p className="text-red-600">{error || "Employee not found."}</p>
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
      <div className="flex flex-col sm:flex-row items-center gap-5 border-b pb-6 mb-6">
        {employee.userId?.profileImage ? (
          <img
            src={`${SERVER_URL}/uploads/${employee.userId.profileImage}`}
            alt={employee.userId?.name}
            className="w-24 h-24 rounded-full object-cover"
          />
        ) : (
          <div className="w-24 h-24 rounded-full bg-teal-100 text-teal-700 flex items-center justify-center text-3xl font-bold">
            {employee.userId?.name?.charAt(0)?.toUpperCase() || "E"}
          </div>
        )}

        <div className="text-center sm:text-left">
          <h2 className="text-2xl font-bold text-gray-800">
            {employee.userId?.name || "Employee"}
          </h2>
          <p className="text-gray-500">{employee.designation}</p>
          <p className="text-teal-600 text-sm mt-1">
            {employee.department?.dep_name || "No Department"}
          </p>
        </div>
      </div>

      <h3 className="font-semibold text-gray-800 mb-4">Employee Information</h3>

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

      <div className="mt-6">
        <Link
          to="/admin-dashboard/employees"
          className="inline-block bg-teal-600 text-white px-5 py-3 rounded-lg hover:bg-teal-700"
        >
          Back to Employees
        </Link>
      </div>
    </div>
  );
};

export default View;
