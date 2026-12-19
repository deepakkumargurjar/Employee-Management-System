
import React, { useEffect, useState } from "react";
import axios from "axios";
import {
  FaCalendarAlt,
  FaUsers,
  FaSearch,
  FaClock,
  FaCheckCircle,
  FaTimesCircle,
} from "react-icons/fa";

const Attendance = () => {
  const [attendance, setAttendance] = useState([]);
  const [search, setSearch] = useState("");
  const [selectedDate, setSelectedDate] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchAttendance = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await axios.get(
        "http://localhost:5000/api/attendance/all",
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`,
          },
          params: selectedDate ? { date: selectedDate } : {},
        }
      );

      if (response.data.success) {
        setAttendance(response.data.attendance || []);
      }
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to load attendance."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAttendance();
  }, [selectedDate]);

  const formatTime = (time) => {
    if (!time) return "--";

    return new Date(time).toLocaleTimeString("en-IN", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    });
  };

  const formatDate = (date) => {
    if (!date) return "--";

    return new Date(`${date}T00:00:00`).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  const filteredAttendance = attendance.filter((record) => {
    const name = record.employeeId?.userId?.name || "";
    const employeeId = record.employeeId?.employeeId || "";
    const department = record.employeeId?.department?.dep_name || "";

    const searchText = search.toLowerCase();

    return (
      name.toLowerCase().includes(searchText) ||
      employeeId.toLowerCase().includes(searchText) ||
      department.toLowerCase().includes(searchText)
    );
  });

  const totalPresent = attendance.filter(
    (record) => record.status === "Present"
  ).length;

  const totalAbsent = attendance.filter(
    (record) => record.status === "Absent"
  ).length;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-2xl font-bold text-gray-800">
          Attendance Management
        </h2>

        <p className="text-gray-500 mt-1">
          View and monitor employee attendance records.
        </p>
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
        <div className="bg-white p-5 rounded-xl shadow-sm border border-gray-100 flex items-center gap-4">
          <div className="bg-blue-100 text-blue-600 p-4 rounded-xl">
            <FaUsers size={22} />
          </div>

          <div>
            <p className="text-sm text-gray-500">Total Records</p>
            <h3 className="text-2xl font-bold text-gray-800">
              {attendance.length}
            </h3>
          </div>
        </div>

        <div className="bg-white p-5 rounded-xl shadow-sm border border-gray-100 flex items-center gap-4">
          <div className="bg-green-100 text-green-600 p-4 rounded-xl">
            <FaCheckCircle size={22} />
          </div>

          <div>
            <p className="text-sm text-gray-500">Present</p>
            <h3 className="text-2xl font-bold text-gray-800">
              {totalPresent}
            </h3>
          </div>
        </div>

        <div className="bg-white p-5 rounded-xl shadow-sm border border-gray-100 flex items-center gap-4">
          <div className="bg-red-100 text-red-600 p-4 rounded-xl">
            <FaTimesCircle size={22} />
          </div>

          <div>
            <p className="text-sm text-gray-500">Absent Records</p>
            <h3 className="text-2xl font-bold text-gray-800">
              {totalAbsent}
            </h3>
          </div>
        </div>
      </div>

      {/* Attendance Table */}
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

          {/* Date Filter */}
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative">
              <FaCalendarAlt className="absolute left-3 top-4 text-gray-400" />

              <input
                type="date"
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
                className="w-full border border-gray-200 rounded-lg py-3 pl-10 pr-3 outline-none focus:ring-2 focus:ring-teal-500"
              />
            </div>

            <button
              onClick={() => setSelectedDate("")}
              className="bg-teal-600 hover:bg-teal-700 text-white px-5 py-3 rounded-lg transition"
            >
              All Dates
            </button>
          </div>
        </div>

        {/* Error */}
        {error && (
          <p className="text-red-600 bg-red-50 p-3 rounded-lg mb-4">
            {error}
          </p>
        )}

        {/* Loading */}
        {loading ? (
          <div className="text-center py-10 text-gray-500">
            Loading attendance records...
          </div>
        ) : !error && filteredAttendance.length === 0 ? (
          <div className="text-center py-10 text-gray-500">
            No attendance records found.
          </div>
        ) : !error ? (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[850px] text-left">
              <thead>
                <tr className="bg-gray-50 text-gray-600 text-sm">
                  <th className="p-4">Employee</th>
                  <th className="p-4">Employee ID</th>
                  <th className="p-4">Department</th>
                  <th className="p-4">Date</th>
                  <th className="p-4">Check In</th>
                  <th className="p-4">Check Out</th>
                  <th className="p-4">Status</th>
                </tr>
              </thead>

              <tbody>
                {filteredAttendance.map((record) => (
                  <tr
                    key={record._id}
                    className="border-t border-gray-100 hover:bg-gray-50"
                  >
                    <td className="p-4">
                      <div className="font-semibold text-gray-800">
                        {record.employeeId?.userId?.name || "N/A"}
                      </div>

                      <div className="text-xs text-gray-500">
                        {record.employeeId?.userId?.email || ""}
                      </div>
                    </td>

                    <td className="p-4 text-gray-700">
                      {record.employeeId?.employeeId || "N/A"}
                    </td>

                    <td className="p-4 text-gray-700">
                      {record.employeeId?.department?.dep_name || "N/A"}
                    </td>

                    <td className="p-4 text-gray-700 whitespace-nowrap">
                      {formatDate(record.date)}
                    </td>

                    <td className="p-4 text-green-700 whitespace-nowrap">
                      <span className="flex items-center gap-2">
                        <FaClock />
                        {formatTime(record.checkIn)}
                      </span>
                    </td>

                    <td className="p-4 text-gray-700 whitespace-nowrap">
                      <span className="flex items-center gap-2">
                        <FaClock />
                        {formatTime(record.checkOut)}
                      </span>
                    </td>

                    <td className="p-4">
                      <span
                        className={`px-3 py-1 rounded-full text-xs font-semibold ${
                          record.status === "Present"
                            ? "bg-green-100 text-green-700"
                            : record.status === "Absent"
                            ? "bg-red-100 text-red-700"
                            : "bg-yellow-100 text-yellow-700"
                        }`}
                      >
                        {record.status || "N/A"}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : null}
      </div>
    </div>
  );
};

export default Attendance;
