
import React, { useEffect, useState } from "react";
import axios from "axios";
import { FaSearch, FaCheck, FaTimes } from "react-icons/fa";

const Table = () => {
  const [leaves, setLeaves] = useState([]);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState(null);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const token = localStorage.getItem("token");

  // Fetch all leaves
  const fetchLeaves = async () => {
    try {
      setError("");

      const response = await axios.get(
        "http://localhost:5000/api/leave",
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (response.data.success) {
        setLeaves(response.data.leaves || []);
      }
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to load leave requests."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLeaves();
  }, []);

  // Approve or Reject Leave
  const updateStatus = async (leaveId, status) => {
    const confirmed = window.confirm(
      `Are you sure you want to ${status.toLowerCase()} this leave request?`
    );

    if (!confirmed) return;

    try {
      setUpdatingId(leaveId);
      setError("");
      setSuccess("");

      const response = await axios.put(
        `http://localhost:5000/api/leave/${leaveId}/status`,
        { status },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (response.data.success) {
        setLeaves((previousLeaves) =>
          previousLeaves.map((leave) =>
            leave._id === leaveId
              ? { ...leave, status: response.data.leave.status }
              : leave
          )
        );

        setSuccess(`Leave ${status.toLowerCase()} successfully!`);
      }
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to update leave status."
      );
    } finally {
      setUpdatingId(null);
    }
  };

  // Search and filter
  const filteredLeaves = leaves.filter((leave) => {
    const employee = leave.employeeId?.userId || {};
    const employeeName = employee.name || leave.name || "";
    const employeeCode = leave.employeeId?.employeeId || "";
    const department =
      leave.employeeId?.department?.dep_name || leave.department || "";
    const leaveType = leave.leaveType || "";
    const status = leave.status || "Pending";

    const searchText = search.toLowerCase();

    const matchesSearch =
      employeeName.toLowerCase().includes(searchText) ||
      employeeCode.toLowerCase().includes(searchText) ||
      department.toLowerCase().includes(searchText) ||
      leaveType.toLowerCase().includes(searchText);

    const matchesStatus =
      statusFilter === "All" || status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  // Status styling
  const getStatusStyle = (status) => {
    switch (status) {
      case "Approved":
        return "bg-green-100 text-green-700";

      case "Rejected":
        return "bg-red-100 text-red-700";

      default:
        return "bg-yellow-100 text-yellow-700";
    }
  };

  return (
    <div className="space-y-6">

      {/* Header */}
      <div>
        <h2 className="text-2xl font-bold text-gray-800">
          Leave Management
        </h2>

        <p className="text-gray-500 mt-1">
          Review and manage employee leave requests.
        </p>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-4">

        {/* Search and Filter */}
        <div className="flex flex-col md:flex-row gap-4 mb-5">

          <div className="relative flex-1">
            <FaSearch className="absolute left-3 top-4 text-gray-400" />

            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search employee, ID, department..."
              className="w-full border rounded-lg py-3 pl-10 pr-4 outline-none focus:ring-2 focus:ring-teal-500"
            />
          </div>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="border rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-teal-500"
          >
            <option value="All">All Statuses</option>
            <option value="Pending">Pending</option>
            <option value="Approved">Approved</option>
            <option value="Rejected">Rejected</option>
          </select>

        </div>

        {/* Messages */}
        {error && (
          <p className="bg-red-50 text-red-600 p-3 rounded-lg mb-4">
            {error}
          </p>
        )}

        {success && (
          <p className="bg-green-50 text-green-700 p-3 rounded-lg mb-4">
            {success}
          </p>
        )}

        {/* Loading */}
        {loading ? (
          <p className="text-gray-500 py-6">
            Loading leave requests...
          </p>
        ) : filteredLeaves.length === 0 ? (
          <p className="text-gray-500 py-6 text-center">
            No leave requests found.
          </p>
        ) : (

          /* Leave Table */
          <div className="overflow-x-auto">

            <table className="w-full min-w-[1100px] text-left">

              <thead>
                <tr className="bg-gray-50 text-gray-600 text-sm">

                  <th className="p-4">Employee</th>
                  <th className="p-4">Employee ID</th>
                  <th className="p-4">Department</th>
                  <th className="p-4">Leave Type</th>
                  <th className="p-4">Start Date</th>
                  <th className="p-4">End Date</th>
                  <th className="p-4">Status</th>
                  <th className="p-4">Actions</th>

                </tr>
              </thead>

              <tbody>
                {filteredLeaves.map((leave) => {
                  const employee = leave.employeeId?.userId || {};
                  const isUpdating = updatingId === leave._id;

                  return (
                    <tr
                      key={leave._id}
                      className="border-t hover:bg-gray-50"
                    >

                      <td className="p-4 font-medium text-gray-800">
                        {employee.name || leave.name || "N/A"}
                      </td>

                      <td className="p-4 text-gray-600">
                        {leave.employeeId?.employeeId || "N/A"}
                      </td>

                      <td className="p-4 text-gray-600">
                        {leave.employeeId?.department?.dep_name ||
                          leave.department ||
                          "N/A"}
                      </td>

                      <td className="p-4 text-gray-600">
                        {leave.leaveType || "N/A"}
                      </td>

                      <td className="p-4 text-gray-600">
                        {leave.startDate
                          ? new Date(leave.startDate).toLocaleDateString()
                          : "N/A"}
                      </td>

                      <td className="p-4 text-gray-600">
                        {leave.endDate
                          ? new Date(leave.endDate).toLocaleDateString()
                          : "N/A"}
                      </td>

                      {/* Status */}
                      <td className="p-4">
                        <span
                          className={`inline-block px-3 py-1 rounded-full text-xs font-semibold ${getStatusStyle(
                            leave.status
                          )}`}
                        >
                          {leave.status || "Pending"}
                        </span>
                      </td>

                      {/* Actions */}
                      <td className="p-4">

                        {leave.status === "Pending" && (
                          <div className="flex items-center gap-2">

                            <button
                              onClick={() =>
                                updateStatus(leave._id, "Approved")
                              }
                              disabled={isUpdating}
                              className="flex items-center gap-1 bg-green-600 hover:bg-green-700 text-white px-3 py-2 rounded-lg text-xs disabled:opacity-50"
                            >
                              <FaCheck />
                              {isUpdating ? "Wait..." : "Approve"}
                            </button>

                            <button
                              onClick={() =>
                                updateStatus(leave._id, "Rejected")
                              }
                              disabled={isUpdating}
                              className="flex items-center gap-1 bg-red-600 hover:bg-red-700 text-white px-3 py-2 rounded-lg text-xs disabled:opacity-50"
                            >
                              <FaTimes />
                              Reject
                            </button>

                          </div>
                        )}

                        {leave.status !== "Pending" && (
                          <span className="text-gray-400 text-xs">
                            Action completed
                          </span>
                        )}

                      </td>

                    </tr>
                  );
                })}
              </tbody>

            </table>

          </div>
        )}

      </div>
    </div>
  );
};

export default Table;
