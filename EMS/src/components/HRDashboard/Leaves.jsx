
import React, { useEffect, useState } from "react";
import axios from "axios";
import {
  FaCalendarAlt,
  FaUsers,
  FaClock,
  FaCheckCircle,
  FaTimesCircle,
  FaSearch,
  FaEye,
} from "react-icons/fa";

const Leaves = () => {
  const [leaves, setLeaves] = useState([]);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [updatingId, setUpdatingId] = useState(null);
  const [selectedLeave, setSelectedLeave] = useState(null);

  const fetchLeaves = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await axios.get(
        "http://localhost:5000/api/leave",
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`,
          },
        }
      );

      if (response.data.success) {
        setLeaves(response.data.leaves || []);
      }
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to load leave applications."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLeaves();
  }, []);

  const updateStatus = async (leaveId, status) => {
    const confirmed = window.confirm(
      `Are you sure you want to ${status.toLowerCase()} this leave?`
    );

    if (!confirmed) return;

    try {
      setUpdatingId(leaveId);

      const response = await axios.put(
        `http://localhost:5000/api/leave/${leaveId}/status`,
        { status },
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`,
          },
        }
      );

      if (response.data.success) {
        setLeaves((prevLeaves) =>
          prevLeaves.map((leave) =>
            leave._id === leaveId
              ? { ...leave, status }
              : leave
          )
        );

        setSelectedLeave((prev) =>
          prev?._id === leaveId
            ? { ...prev, status }
            : prev
        );
      }
    } catch (err) {
      alert(
        err.response?.data?.message || "Unable to update leave status."
      );
    } finally {
      setUpdatingId(null);
    }
  };

  const formatDate = (date) => {
    if (!date) return "--";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      timeZone: "UTC",
    });
  };

  const totalPending = leaves.filter(
    (leave) => leave.status === "Pending"
  ).length;

  const totalApproved = leaves.filter(
    (leave) => leave.status === "Approved"
  ).length;

  const totalRejected = leaves.filter(
    (leave) => leave.status === "Rejected"
  ).length;

  const filteredLeaves = leaves.filter((leave) => {
    const name = leave.name || "";
    const employeeId = leave.employeeId?.employeeId || "";
    const department = leave.department || "";

    const searchText = search.toLowerCase();

    const matchesSearch =
      name.toLowerCase().includes(searchText) ||
      employeeId.toLowerCase().includes(searchText) ||
      department.toLowerCase().includes(searchText);

    const matchesStatus =
      statusFilter === "All" || leave.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  const statusStyle = (status) => {
    if (status === "Approved") {
      return "bg-green-100 text-green-700";
    }

    if (status === "Rejected") {
      return "bg-red-100 text-red-700";
    }

    return "bg-yellow-100 text-yellow-700";
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-2xl font-bold text-gray-800">
          Leave Management
        </h2>

        <p className="text-gray-500 mt-1">
          Review and manage employee leave applications.
        </p>
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
        <div className="bg-white p-5 rounded-xl shadow-sm border border-gray-100 flex items-center gap-4">
          <div className="bg-blue-100 text-blue-600 p-4 rounded-xl">
            <FaUsers size={22} />
          </div>

          <div>
            <p className="text-sm text-gray-500">Total Leaves</p>
            <h3 className="text-2xl font-bold text-gray-800">
              {leaves.length}
            </h3>
          </div>
        </div>

        <div className="bg-white p-5 rounded-xl shadow-sm border border-gray-100 flex items-center gap-4">
          <div className="bg-yellow-100 text-yellow-600 p-4 rounded-xl">
            <FaClock size={22} />
          </div>

          <div>
            <p className="text-sm text-gray-500">Pending</p>
            <h3 className="text-2xl font-bold text-gray-800">
              {totalPending}
            </h3>
          </div>
        </div>

        <div className="bg-white p-5 rounded-xl shadow-sm border border-gray-100 flex items-center gap-4">
          <div className="bg-green-100 text-green-600 p-4 rounded-xl">
            <FaCheckCircle size={22} />
          </div>

          <div>
            <p className="text-sm text-gray-500">Approved</p>
            <h3 className="text-2xl font-bold text-gray-800">
              {totalApproved}
            </h3>
          </div>
        </div>

        <div className="bg-white p-5 rounded-xl shadow-sm border border-gray-100 flex items-center gap-4">
          <div className="bg-red-100 text-red-600 p-4 rounded-xl">
            <FaTimesCircle size={22} />
          </div>

          <div>
            <p className="text-sm text-gray-500">Rejected</p>
            <h3 className="text-2xl font-bold text-gray-800">
              {totalRejected}
            </h3>
          </div>
        </div>
      </div>

      {/* Leave Table */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-4 sm:p-5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-6">
          {/* Search */}
          <div className="relative w-full lg:max-w-sm">
            <FaSearch className="absolute left-3 top-4 text-gray-400" />

            <input
              type="text"
              placeholder="Search employee, ID or department..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full border border-gray-200 rounded-lg py-3 pl-10 pr-4 outline-none focus:ring-2 focus:ring-teal-500"
            />
          </div>

          {/* Status Filter */}
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="w-full lg:w-52 border border-gray-200 rounded-lg py-3 px-4 outline-none focus:ring-2 focus:ring-teal-500"
          >
            <option value="All">All Leave Status</option>
            <option value="Pending">Pending</option>
            <option value="Approved">Approved</option>
            <option value="Rejected">Rejected</option>
          </select>
        </div>

        {error && (
          <p className="text-red-600 bg-red-50 p-3 rounded-lg mb-4">
            {error}
          </p>
        )}

        {loading ? (
          <div className="text-center py-10 text-gray-500">
            Loading leave applications...
          </div>
        ) : !error && filteredLeaves.length === 0 ? (
          <div className="text-center py-10 text-gray-500">
            No leave applications found.
          </div>
        ) : !error ? (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[1050px] text-left">
              <thead>
                <tr className="bg-gray-50 text-gray-600 text-sm">
                  <th className="p-4">Employee</th>
                  <th className="p-4">Department</th>
                  <th className="p-4">Leave Type</th>
                  <th className="p-4">Leave Dates</th>
                  <th className="p-4">Days</th>
                  <th className="p-4">Status</th>
                  <th className="p-4">Actions</th>
                </tr>
              </thead>

              <tbody>
                {filteredLeaves.map((leave) => (
                  <tr
                    key={leave._id}
                    className="border-t border-gray-100 hover:bg-gray-50"
                  >
                    <td className="p-4">
                      <p className="font-semibold text-gray-800">
                        {leave.name || "N/A"}
                      </p>

                      <p className="text-xs text-gray-500">
                        ID: {leave.employeeId?.employeeId || "N/A"}
                      </p>
                    </td>

                    <td className="p-4 text-gray-700">
                      {leave.department || "N/A"}
                    </td>

                    <td className="p-4 text-gray-700">
                      {leave.leaveType}
                    </td>

                    <td className="p-4 text-gray-700 whitespace-nowrap">
                      <div>{formatDate(leave.startDate)}</div>
                      <div className="text-xs text-gray-500">
                        To {formatDate(leave.endDate)}
                      </div>
                    </td>

                    <td className="p-4 text-gray-700">
                      {leave.days} Days
                    </td>

                    <td className="p-4">
                      <span
                        className={`px-3 py-1 rounded-full text-xs font-semibold ${statusStyle(
                          leave.status
                        )}`}
                      >
                        {leave.status}
                      </span>
                    </td>

                    <td className="p-4">
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => setSelectedLeave(leave)}
                          title="View Details"
                          className="p-2 rounded-lg bg-blue-50 text-blue-600 hover:bg-blue-100"
                        >
                          <FaEye />
                        </button>

                        {leave.status === "Pending" && (
                          <>
                            <button
                              onClick={() =>
                                updateStatus(leave._id, "Approved")
                              }
                              disabled={updatingId === leave._id}
                              className="px-3 py-2 rounded-lg bg-green-600 hover:bg-green-700 text-white text-xs disabled:opacity-50"
                            >
                              {updatingId === leave._id
                                ? "Wait..."
                                : "Approve"}
                            </button>

                            <button
                              onClick={() =>
                                updateStatus(leave._id, "Rejected")
                              }
                              disabled={updatingId === leave._id}
                              className="px-3 py-2 rounded-lg bg-red-600 hover:bg-red-700 text-white text-xs disabled:opacity-50"
                            >
                              {updatingId === leave._id
                                ? "Wait..."
                                : "Reject"}
                            </button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : null}
      </div>

      {/* Leave Details Modal */}
      {selectedLeave && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto p-6">
            <div className="flex items-center justify-between mb-5">
              <h3 className="text-xl font-bold text-gray-800">
                Leave Details
              </h3>

              <button
                onClick={() => setSelectedLeave(null)}
                className="text-gray-500 hover:text-red-600 text-2xl"
              >
                &times;
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <p className="text-sm text-gray-500">Employee Name</p>
                <p className="font-semibold text-gray-800">
                  {selectedLeave.name || "N/A"}
                </p>
              </div>

              <div>
                <p className="text-sm text-gray-500">Employee ID</p>
                <p className="font-semibold text-gray-800">
                  {selectedLeave.employeeId?.employeeId || "N/A"}
                </p>
              </div>

              <div>
                <p className="text-sm text-gray-500">Department</p>
                <p className="font-semibold text-gray-800">
                  {selectedLeave.department || "N/A"}
                </p>
              </div>

              <div>
                <p className="text-sm text-gray-500">Leave Type</p>
                <p className="font-semibold text-gray-800">
                  {selectedLeave.leaveType}
                </p>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-gray-500">Start Date</p>
                  <p className="font-semibold text-gray-800">
                    {formatDate(selectedLeave.startDate)}
                  </p>
                </div>

                <div>
                  <p className="text-sm text-gray-500">End Date</p>
                  <p className="font-semibold text-gray-800">
                    {formatDate(selectedLeave.endDate)}
                  </p>
                </div>
              </div>

              <div>
                <p className="text-sm text-gray-500">Total Days</p>
                <p className="font-semibold text-gray-800">
                  {selectedLeave.days} Days
                </p>
              </div>

              <div>
                <p className="text-sm text-gray-500">Reason</p>
                <p className="text-gray-700 bg-gray-50 p-3 rounded-lg break-words">
                  {selectedLeave.reason}
                </p>
              </div>

              <div>
                <p className="text-sm text-gray-500">Current Status</p>
                <span
                  className={`inline-block mt-1 px-3 py-1 rounded-full text-xs font-semibold ${statusStyle(
                    selectedLeave.status
                  )}`}
                >
                  {selectedLeave.status}
                </span>
              </div>
            </div>

            <button
              onClick={() => setSelectedLeave(null)}
              className="w-full mt-6 bg-gray-800 hover:bg-gray-900 text-white py-3 rounded-lg"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default Leaves;
