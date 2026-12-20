
import React, { useEffect, useState } from "react";
import axios from "axios";
import { API_URL } from "../../config";

const Attendance = () => {
  const [attendance, setAttendance] = useState([]);
  const [loading, setLoading] = useState(false);
  const [date, setDate] = useState(
    new Date().toISOString().split("T")[0]
  );

  const fetchAttendance = async () => {
    try {
      setLoading(true);

      const token = localStorage.getItem("token");

      const response = await axios.get(
        `${API_URL}/attendance/all?date=${date}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      console.log("Attendance API Response:", response.data);

      const records = response.data.attendance;

      setAttendance(Array.isArray(records) ? records : []);
    } catch (error) {
      console.error("Attendance Error:", error);
      alert(error.response?.data?.message || "Failed to fetch attendance");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAttendance();
  }, [date]);

  const formatTime = (time) => {
    if (!time) return "--";

    return new Date(time).toLocaleTimeString("en-IN", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    });
  };

  return (
    <div className="p-4 md:p-6">

      <div className="flex flex-col md:flex-row justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">
            Attendance Management
          </h1>

          <p className="text-gray-500 mt-1">
            Manage employee daily attendance
          </p>
        </div>

        <input
          type="date"
          value={date}
          onChange={(e) => setDate(e.target.value)}
          className="border border-gray-300 rounded-lg px-4 py-2"
        />
      </div>

      <div className="bg-white rounded-lg shadow overflow-x-auto">

        <table className="w-full text-left">
          <thead className="bg-gray-800 text-white">
            <tr>
              <th className="p-4">S.No</th>
              <th className="p-4">Employee Name</th>
              <th className="p-4">Employee ID</th>
              <th className="p-4">Department</th>
              <th className="p-4">Check In</th>
              <th className="p-4">Check Out</th>
              <th className="p-4">Status</th>
            </tr>
          </thead>

          <tbody>
            {loading ? (
              <tr>
                <td colSpan="7" className="text-center p-6">
                  Loading attendance...
                </td>
              </tr>
            ) : attendance.length > 0 ? (
              attendance.map((item, index) => (
                <tr key={item._id} className="border-b hover:bg-gray-50">

                  <td className="p-4">{index + 1}</td>

                  <td className="p-4">
                    {item.employeeId?.userId?.name || "N/A"}
                  </td>

                  <td className="p-4">
                    {item.employeeId?.employeeId || "N/A"}
                  </td>

                  <td className="p-4">
                    {item.employeeId?.department?.dep_name || "N/A"}
                  </td>

                  <td className="p-4">
                    {formatTime(item.checkIn)}
                  </td>

                  <td className="p-4">
                    {formatTime(item.checkOut)}
                  </td>

                  <td className="p-4">
                    <span className="px-3 py-1 rounded-full text-sm bg-green-100 text-green-700">
                      {item.status}
                    </span>
                  </td>

                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="7" className="text-center p-6 text-gray-500">
                  No attendance records found.
                </td>
              </tr>
            )}
          </tbody>
        </table>

      </div>
    </div>
  );
};

export default Attendance;
