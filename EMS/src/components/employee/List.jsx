import React, { useEffect, useState } from "react";
import axios from "axios";
import { Link } from "react-router-dom";
import {
  FaEye,
  FaEdit,
  FaPlus,
  FaSearch,
  FaTrash,
} from "react-icons/fa";
import { API_URL, SERVER_URL } from "../../config";

const List = () => {
  const [employees, setEmployees] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [deletingId, setDeletingId] = useState(null);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    const fetchEmployees = async () => {
      try {
        const response = await axios.get(
          `${API_URL}/employee`,
          {
            headers: {
              Authorization: `Bearer ${localStorage.getItem("token")}`,
            },
          }
        );

        if (response.data.success) {
          setEmployees(response.data.employees || []);
        }
      } catch (err) {
        setError("Unable to load employees.");
      } finally {
        setLoading(false);
      }
    };

    fetchEmployees();
  }, []);

  const handleDelete = async (id, name) => {
    const confirmDelete = window.confirm(
      `Are you sure you want to delete ${name}?`
    );

    if (!confirmDelete) return;

    try {
      setDeletingId(id);
      setError("");
      setSuccess("");

      const response = await axios.delete(
        `${API_URL}/employee/${id}`,
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`,
          },
        }
      );

      if (response.data.success) {
        setEmployees((prev) =>
          prev.filter((emp) => emp._id !== id)
        );
        setSuccess("Employee deleted successfully.");
      }
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to delete employee."
      );
    } finally {
      setDeletingId(null);
    }
  };

  const filteredEmployees = employees.filter((emp) => {
    const name = emp.userId?.name || "";
    const employeeId = emp.employeeId || "";
    const department = emp.department?.dep_name || "";

    const searchText = search.toLowerCase();

    return (
      name.toLowerCase().includes(searchText) ||
      employeeId.toLowerCase().includes(searchText) ||
      department.toLowerCase().includes(searchText)
    );
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-gray-800">Employees</h2>
          <p className="text-gray-500 mt-1">Manage all employees.</p>
        </div>

        <Link
          to="/admin-dashboard/add-employee"
          className="inline-flex items-center justify-center gap-2 bg-teal-600 text-white px-5 py-3 rounded-lg hover:bg-teal-700"
        >
          <FaPlus /> Add Employee
        </Link>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-4">
        <div className="relative max-w-sm mb-5">
          <FaSearch className="absolute left-3 top-4 text-gray-400" />
          <input
            type="text"
            placeholder="Search by name, ID or department..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full border rounded-lg py-3 pl-10 pr-4 outline-none focus:ring-2 focus:ring-teal-500"
          />
        </div>

        {error && (
          <p className="text-red-600 mb-4">{error}</p>
        )}

        {success && (
          <p className="text-green-600 mb-4">{success}</p>
        )}

        {loading ? (
          <p className="text-gray-500 py-6">Loading employees...</p>
        ) : filteredEmployees.length === 0 ? (
          <p className="text-gray-500 py-6 text-center">
            No employees found.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left min-w-[700px]">
              <thead>
                <tr className="bg-gray-50 text-gray-600 text-sm">
                  <th className="p-4">Employee</th>
                  <th className="p-4">Employee ID</th>
                  <th className="p-4">Department</th>
                  <th className="p-4">Designation</th>
                  <th className="p-4">Actions</th>
                </tr>
              </thead>

              <tbody>
                {filteredEmployees.map((emp) => (
                  <tr key={emp._id} className="border-t hover:bg-gray-50">
                    <td className="p-4">
                      <div className="flex items-center gap-3">
                        {emp.userId?.profileImage ? (
                          <img
                            src={`${SERVER_URL}/uploads/${emp.userId.profileImage}`}
                            alt={emp.userId.name}
                            className="w-10 h-10 rounded-full object-cover"
                          />
                        ) : (
                          <div className="w-10 h-10 rounded-full bg-teal-100 text-teal-700 flex items-center justify-center font-bold">
                            {emp.userId?.name?.charAt(0)?.toUpperCase() || "E"}
                          </div>
                        )}

                        <div>
                          <p className="font-semibold text-gray-800">
                            {emp.userId?.name || "N/A"}
                          </p>
                          <p className="text-sm text-gray-500">
                            {emp.userId?.email || ""}
                          </p>
                        </div>
                      </div>
                    </td>

                    <td className="p-4 text-gray-600">
                      {emp.employeeId}
                    </td>

                    <td className="p-4 text-gray-600">
                      {emp.department?.dep_name || "N/A"}
                    </td>

                    <td className="p-4 text-gray-600">
                      {emp.designation || "N/A"}
                    </td>

                    <td className="p-4">
                      <div className="flex items-center gap-3">
                        <Link
                          to={`/admin-dashboard/employees/${emp._id}`}
                          className="text-blue-600 hover:text-blue-800"
                          title="View"
                        >
                          <FaEye />
                        </Link>

                        <Link
                          to={`/admin-dashboard/employees/edit/${emp._id}`}
                          className="text-teal-600 hover:text-teal-800"
                          title="Edit"
                        >
                          <FaEdit />
                        </Link>

                        <button
                          onClick={() =>
                            handleDelete(emp._id, emp.userId?.name || "this employee")
                          }
                          disabled={deletingId === emp._id}
                          className="text-red-600 hover:text-red-800 disabled:opacity-50"
                          title="Delete"
                        >
                          <FaTrash />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default List;