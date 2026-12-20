
import React, { useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/authContext";
import { API_URL } from "../../config";

const Add = () => {
  const navigate = useNavigate();
  const { user } = useAuth();

  const [leave, setLeave] = useState({
    leaveType: "",
    startDate: "",
    endDate: "",
    reason: "",
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleChange = (e) => {
    const { name, value } = e.target;

    setLeave((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (new Date(leave.endDate) < new Date(leave.startDate)) {
      setError("End date cannot be earlier than start date.");
      return;
    }

    if (!user?._id) {
      setError("Please login again to apply for leave.");
      return;
    }

    try {
      setLoading(true);

      const response = await axios.post(
        `${API_URL}/leave/add`,
        {
          ...leave,
          userId: user._id,
        },
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`,
          },
        }
      );

      if (response.data.success) {
        alert("Leave applied successfully!");

        setLeave({
          leaveType: "",
          startDate: "",
          endDate: "",
          reason: "",
        });

        navigate("/employee-dashboard/leaves");
      }
    } catch (err) {
      setError(
        err.response?.data?.error ||
        err.response?.data?.message ||
        "Unable to apply for leave."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto bg-white p-6 md:p-8 rounded-xl shadow-sm border border-gray-100">
      <h2 className="text-2xl font-bold text-gray-800">Apply for Leave</h2>
      <p className="text-gray-500 mt-1 mb-6">
        Submit your leave request for approval.
      </p>

      {error && (
        <p className="bg-red-100 text-red-600 p-3 rounded-lg mb-5">
          {error}
        </p>
      )}

      <form onSubmit={handleSubmit} className="space-y-5">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Leave Type
          </label>
          <select
            name="leaveType"
            value={leave.leaveType}
            onChange={handleChange}
            required
            className="w-full border border-gray-300 rounded-lg p-3 outline-none focus:ring-2 focus:ring-teal-500"
          >
            <option value="">Select Leave Type</option>
            <option value="Sick Leave">Sick Leave</option>
            <option value="Casual Leave">Casual Leave</option>
            <option value="Annual Leave">Annual Leave</option>
          </select>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Start Date
            </label>
            <input
              type="date"
              name="startDate"
              value={leave.startDate}
              onChange={handleChange}
              min={new Date().toISOString().split("T")[0]}
              required
              className="w-full border border-gray-300 rounded-lg p-3"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              End Date
            </label>
            <input
              type="date"
              name="endDate"
              value={leave.endDate}
              onChange={handleChange}
              min={leave.startDate || new Date().toISOString().split("T")[0]}
              required
              className="w-full border border-gray-300 rounded-lg p-3"
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Reason
          </label>
          <textarea
            name="reason"
            value={leave.reason}
            onChange={handleChange}
            rows="4"
            required
            placeholder="Enter reason for leave..."
            className="w-full border border-gray-300 rounded-lg p-3 outline-none focus:ring-2 focus:ring-teal-500"
          />
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={loading}
            className="bg-teal-600 text-white px-6 py-3 rounded-lg hover:bg-teal-700 disabled:opacity-60"
          >
            {loading ? "Submitting..." : "Submit Leave"}
          </button>
        </div>
      </form>
    </div>
  );
};

export default Add;
