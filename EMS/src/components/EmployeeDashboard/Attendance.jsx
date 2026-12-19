
import React, { useEffect, useState } from "react";
import axios from "axios";

const API_URL = "http://localhost:5000/api/attendance";

const Attendance = () => {
  const [currentTime, setCurrentTime] = useState(new Date());
  const [attendance, setAttendance] = useState([]);
  const [loading, setLoading] = useState(true);
  const [buttonLoading, setButtonLoading] = useState(false);

  const token = localStorage.getItem("token");

  // Local date in YYYY-MM-DD format
  const getTodayDate = () => {
    const date = new Date();

    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
  };

  const today = getTodayDate();

  // Live clock
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  // Fetch employee attendance
  const fetchAttendance = async () => {
    try {
      const response = await axios.get(
        `${API_URL}/my-attendance`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (response.data.success) {
        setAttendance(response.data.attendance || []);
      }
    } catch (error) {
      console.error("Attendance Error:", error);
      alert(
        error.response?.data?.message ||
        "Failed to fetch attendance"
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAttendance();
  }, []);

  // Today's attendance
  const todayAttendance = attendance.find(
    (item) => item.date === today
  );

  // Check In
  const handleCheckIn = async () => {
    try {
      setButtonLoading(true);

      const response = await axios.post(
        `${API_URL}/check-in`,
        {},
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      alert(response.data.message || "Check-in successful");

      await fetchAttendance();
    } catch (error) {
      alert(
        error.response?.data?.message ||
        "Check-in failed"
      );
    } finally {
      setButtonLoading(false);
    }
  };

  // Check Out
  const handleCheckOut = async () => {
    try {
      setButtonLoading(true);

      const response = await axios.post(
        `${API_URL}/check-out`,
        {},
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      alert(response.data.message || "Check-out successful");

      await fetchAttendance();
    } catch (error) {
      alert(
        error.response?.data?.message ||
        "Check-out failed"
      );
    } finally {
      setButtonLoading(false);
    }
  };

  // Format time
  const formatTime = (time) => {
    if (!time) return "--";

    return new Date(time).toLocaleTimeString("en-IN", {
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hour12: true,
    });
  };

  return (
    <div className="space-y-6">

      {/* Heading */}
      <div>
        <h1 className="text-2xl font-bold text-gray-800">
          My Attendance
        </h1>

        <p className="text-gray-500 mt-1">
          Manage your daily attendance
        </p>
      </div>

      {/* Live Clock */}
      <div className="bg-teal-600 text-white rounded-xl p-6 shadow">
        <p className="text-teal-100">
          Today's Date
        </p>

        <h2 className="text-xl font-semibold mt-1">
          {currentTime.toLocaleDateString("en-IN", {
            weekday: "long",
            day: "2-digit",
            month: "long",
            year: "numeric",
          })}
        </h2>

        <h1 className="text-4xl font-bold mt-4">
          {currentTime.toLocaleTimeString("en-IN", {
            hour: "2-digit",
            minute: "2-digit",
            second: "2-digit",
            hour12: true,
          })}
        </h1>

        <p className="text-teal-100 mt-2">
          Live Time
        </p>
      </div>

      {/* Today's Attendance */}
      <div className="bg-white rounded-xl shadow p-6">

        <h2 className="text-xl font-bold text-gray-800 mb-5">
          Today's Attendance
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">

          {/* Check In */}
          <div className="border rounded-lg p-5">
            <p className="text-gray-500">
              Check In Time
            </p>

            <h2 className="text-2xl font-bold text-green-600 mt-2">
              {formatTime(todayAttendance?.checkIn)}
            </h2>
          </div>

          {/* Check Out */}
          <div className="border rounded-lg p-5">
            <p className="text-gray-500">
              Check Out Time
            </p>

            <h2 className="text-2xl font-bold text-red-500 mt-2">
              {formatTime(todayAttendance?.checkOut)}
            </h2>
          </div>

        </div>

        {/* Status */}
        <div className="mt-5">
          <p className="text-gray-500 mb-2">
            Attendance Status
          </p>

          <span className="px-4 py-2 rounded-full bg-green-100 text-green-700 font-semibold">
            {todayAttendance?.status || "Not Marked"}
          </span>
        </div>

        {/* Buttons */}
        <div className="flex flex-wrap gap-4 mt-6">

          <button
            onClick={handleCheckIn}
            disabled={
              loading ||
              buttonLoading ||
              !!todayAttendance
            }
            className="bg-green-600 hover:bg-green-700 disabled:bg-gray-400 text-white px-6 py-3 rounded-lg font-semibold"
          >
            {buttonLoading ? "Please Wait..." : "Check In"}
          </button>

          <button
            onClick={handleCheckOut}
            disabled={
              loading ||
              buttonLoading ||
              !todayAttendance ||
              !!todayAttendance?.checkOut
            }
            className="bg-red-600 hover:bg-red-700 disabled:bg-gray-400 text-white px-6 py-3 rounded-lg font-semibold"
          >
            {buttonLoading ? "Please Wait..." : "Check Out"}
          </button>

        </div>

      </div>

      {/* Attendance History */}
      <div className="bg-white rounded-xl shadow overflow-hidden">

        <div className="p-5 border-b">
          <h2 className="text-xl font-bold text-gray-800">
            Attendance History
          </h2>
        </div>

        <div className="overflow-x-auto">

          <table className="w-full text-left">

            <thead className="bg-gray-800 text-white">
              <tr>
                <th className="p-4">S.No</th>
                <th className="p-4">Date</th>
                <th className="p-4">Check In</th>
                <th className="p-4">Check Out</th>
                <th className="p-4">Status</th>
              </tr>
            </thead>

            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="5" className="text-center p-6">
                    Loading attendance...
                  </td>
                </tr>
              ) : attendance.length > 0 ? (
                attendance.map((item, index) => (
                  <tr
                    key={item._id}
                    className="border-b hover:bg-gray-50"
                  >
                    <td className="p-4">
                      {index + 1}
                    </td>

                    <td className="p-4">
                      {item.date}
                    </td>

                    <td className="p-4 text-green-600 font-medium">
                      {formatTime(item.checkIn)}
                    </td>

                    <td className="p-4 text-red-500 font-medium">
                      {formatTime(item.checkOut)}
                    </td>

                    <td className="p-4">
                      <span className="px-3 py-1 rounded-full bg-green-100 text-green-700 text-sm">
                        {item.status}
                      </span>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td
                    colSpan="5"
                    className="text-center p-6 text-gray-500"
                  >
                    No attendance history found.
                  </td>
                </tr>
              )}
            </tbody>

          </table>

        </div>
      </div>

    </div>
  );
};

export default Attendance;
