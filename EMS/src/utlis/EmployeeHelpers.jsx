
import React from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import {
  FaEye,
  FaEdit,
  FaMoneyBillWave,
} from "react-icons/fa";

const API_URL = "http://localhost:5000/api";

export const columns = [
  {
    name: "S.No",
    selector: (row) => row.sno,
    width: "70px",
  },
  {
    name: "Image",
    cell: (row) => (
      <img
        src={row.profileImage}
        alt={row.name}
        className="w-10 h-10 rounded-full object-cover"
      />
    ),
    width: "90px",
  },
  {
    name: "Name",
    selector: (row) => row.name,
    sortable: true,
  },
  {
    name: "Department",
    selector: (row) => row.dep_name,
    sortable: true,
  },
  {
    name: "Date of Birth",
    selector: (row) => row.dob,
  },
  {
    name: "Action",
    cell: (row) => row.action,
    center: true,
  },
];

export const fetchDepartments = async () => {
  try {
    const response = await axios.get(`${API_URL}/department/all`, {
      headers: {
        Authorization: `Bearer ${localStorage.getItem("token")}`,
      },
    });

    return response.data.success ? response.data.departments : [];
  } catch (error) {
    console.error("Department fetch error:", error);
    return [];
  }
};

export const getEmployees = async (depId) => {
  if (!depId) return [];

  try {
    const response = await axios.get(
      `${API_URL}/employee/department/${depId}`,
      {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
      }
    );

    return response.data.success ? response.data.employees : [];
  } catch (error) {
    console.error("Employee fetch error:", error);
    return [];
  }
};

export const EmployeeButton = ({ Id }) => {
  const navigate = useNavigate();

  return (
    <div className="flex items-center gap-3">
      <button
        onClick={() => navigate(`/admin-dashboard/employees/${Id}`)}
        className="text-teal-600 hover:text-teal-800"
        title="View Employee"
      >
        <FaEye />
      </button>

      <button
        onClick={() => navigate(`/admin-dashboard/employees/edit/${Id}`)}
        className="text-blue-600 hover:text-blue-800"
        title="Edit Employee"
      >
        <FaEdit />
      </button>

      <button
        onClick={() => navigate(`/admin-dashboard/employees/salary/${Id}`)}
        className="text-green-600 hover:text-green-800"
        title="View Salary"
      >
        <FaMoneyBillWave />
      </button>
    </div>
  );
};
