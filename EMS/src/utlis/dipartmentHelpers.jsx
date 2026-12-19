
import React from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { FaEdit, FaTrash } from "react-icons/fa";

const API_URL = "http://localhost:5000/api";

export const columns = [
  {
    name: "S.No",
    selector: (row) => row.sno,
    width: "80px",
  },
  {
    name: "Department Name",
    selector: (row) => row.dep_name,
    sortable: true,
  },
  {
    name: "Action",
    cell: (row) => row.action,
    center: true,
  },
];

export const DepartmentButton = ({ id, onDepartmentDelete }) => {
  const navigate = useNavigate();

  const handleDelete = async () => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this department?"
    );

    if (!confirmDelete) return;

    try {
      const response = await axios.delete(
        `${API_URL}/department/${id}`,
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`,
          },
        }
      );

      if (response.data.success) {
        onDepartmentDelete(id);
        alert("Department deleted successfully");
      }
    } catch (error) {
      alert(
        error.response?.data?.error || "Unable to delete department"
      );
    }
  };

  return (
    <div className="flex items-center gap-3">
      <button
        onClick={() => navigate(`/admin-dashboard/department/${id}`)}
        className="text-blue-600 hover:text-blue-800"
        title="Edit Department"
      >
        <FaEdit />
      </button>

      <button
        onClick={handleDelete}
        className="text-red-600 hover:text-red-800"
        title="Delete Department"
      >
        <FaTrash />
      </button>
    </div>
  );
};
