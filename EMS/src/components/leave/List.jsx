
import React, { useEffect, useState } from "react";
import axios from "axios";
import { Link } from "react-router-dom";
import { FaPlus, FaSearch } from "react-icons/fa";
import { useAuth } from "../../context/authContext";
import { API_URL } from "../../config";

const List = () => {
  const { user } = useAuth();

  const [leaves, setLeaves] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!user?._id) {
      setLoading(false);
      return;
    }

    const fetchLeaves = async () => {
      try {
        const response = await axios.get(
          `${API_URL}/leave/${user._id}`,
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
        setError("Unable to load your leave requests.");
      } finally {
        setLoading(false);
      }
    };

    fetchLeaves();
  }, [user?._id]);

  const filteredLeaves = leaves.filter((leave) => {
    const type = leave.leaveType || "";
    const status = leave.status || "";
    const reason = leave.reason || "";
    const searchText = search.toLowerCase();

    return (
      type.toLowerCase().includes(searchText) ||
      status.toLowerCase().includes(searchText) ||
      reason.toLowerCase().includes(searchText)
    );
  });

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
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-gray-800">My Leave Requests</h2>
          <p className="text-gray-500 mt-1">
            View the status of your leave applications.
          </p>
        </div>

        <Link
          to="/employee-dashboard/add-leave"
          className="inline-flex items-center justify-center gap-2 bg-teal-600 text-white px-5 py-3 rounded-lg hover:bg-teal-700"
        >
          <FaPlus /> Apply for Leave
        </Link>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-4">
        <div className="relative max-w-sm mb-5">
          <FaSearch className="absolute left-3 top-4 text-gray-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search leave type, status or reason..."
            className="w-full border rounded-lg py-3 pl-10 pr-4 outline-none focus:ring-2 focus:ring-teal-500"
          />
        </div>

        {error && (
          <p className="text-red-600 p-3 bg-red-50 rounded-lg">{error}</p>
        )}

        {loading ? (
          <p className="text-gray-500 py-6">Loading leave requests...</p>
        ) : filteredLeaves.length === 0 ? (
          <p className="text-gray-500 py-6 text-center">
            No leave requests found.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[750px] text-left">
              <thead>
                <tr className="bg-gray-50 text-gray-600 text-sm">
                  <th className="p-4">Leave Type</th>
                  <th className="p-4">Start Date</th>
                  <th className="p-4">End Date</th>
                  <th className="p-4">Reason</th>
                  <th className="p-4">Status</th>
                </tr>
              </thead>

              <tbody>
                {filteredLeaves.map((leave) => (
                  <tr key={leave._id} className="border-t hover:bg-gray-50">
                    <td className="p-4 font-medium text-gray-800">
                      {leave.leaveType}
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
                    <td className="p-4 text-gray-600 max-w-xs">
                      {leave.reason || "N/A"}
                    </td>
                    <td className="p-4">
                      <span
                        className={`inline-block px-3 py-1 rounded-full text-xs font-semibold ${getStatusStyle(
                          leave.status
                        )}`}
                      >
                        {leave.status || "Pending"}
                      </span>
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
