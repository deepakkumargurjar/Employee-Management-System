
import React, { useEffect, useState } from "react";
import axios from "axios";
import * as XLSX from "xlsx";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";

const MonthlyReport = () => {
  const currentDate = new Date();

  const [month, setMonth] = useState(currentDate.getMonth() + 1);
  const [year, setYear] = useState(currentDate.getFullYear());
  const [report, setReport] = useState([]);
  const [loading, setLoading] = useState(false);
  const [totalEmployees, setTotalEmployees] = useState(0);
  const [totalRecords, setTotalRecords] = useState(0);

  const months = [
    "January", "February", "March", "April",
    "May", "June", "July", "August",
    "September", "October", "November", "December"
  ];

  // Fetch Monthly Attendance Report
  const fetchReport = async () => {
    try {
      setLoading(true);

      const token = localStorage.getItem("token");

      const response = await axios.get(
        `http://localhost:5000/api/attendance/monthly-report?month=${month}&year=${year}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (response.data.success) {
        setReport(response.data.report || []);
        setTotalEmployees(response.data.totalEmployees || 0);
        setTotalRecords(response.data.totalRecords || 0);
      }
    } catch (error) {
      console.error("Monthly Report Error:", error);
      alert(
        error.response?.data?.message ||
        "Failed to fetch monthly attendance report"
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReport();
  }, [month, year]);

  // Export to Excel
  const exportToExcel = () => {
    if (report.length === 0) {
      alert("No attendance data available to export");
      return;
    }

    const excelData = report.map((item, index) => ({
      "S.No": index + 1,
      "Employee Name": item.name,
      "Employee ID": item.employeeId,
      Department: item.department,
      "Present Days": item.presentDays,
      "Absent Days": item.absentDays,
      "Half Days": item.halfDays,
      "Recorded Days": item.recordedDays,
    }));

    const worksheet = XLSX.utils.json_to_sheet(excelData);

    const workbook = XLSX.utils.book_new();

    XLSX.utils.book_append_sheet(
      workbook,
      worksheet,
      "Attendance Report"
    );

    XLSX.writeFile(
      workbook,
      `Attendance_Report_${month}_${year}.xlsx`
    );
  };

  // Export to PDF
  const exportToPDF = () => {
    if (report.length === 0) {
      alert("No attendance data available to export");
      return;
    }

    const doc = new jsPDF("landscape");

    const selectedMonth = months[month - 1];

    doc.setFontSize(18);
    doc.text("Monthly Attendance Report", 14, 18);

    doc.setFontSize(11);
    doc.text(`Month: ${selectedMonth} ${year}`, 14, 28);
    doc.text(`Total Employees: ${totalEmployees}`, 14, 35);
    doc.text(`Total Attendance Records: ${totalRecords}`, 14, 42);

    const tableRows = report.map((item, index) => [
      index + 1,
      item.name,
      item.employeeId,
      item.department,
      item.presentDays,
      item.absentDays,
      item.halfDays,
      item.recordedDays,
    ]);

    autoTable(doc, {
      startY: 50,
      head: [[
        "S.No",
        "Employee Name",
        "Employee ID",
        "Department",
        "Present",
        "Absent",
        "Half Day",
        "Recorded Days",
      ]],
      body: tableRows,
      theme: "grid",
      styles: {
        fontSize: 9,
        cellPadding: 3,
      },
      headStyles: {
        fillColor: [31, 41, 55],
        textColor: 255,
      },
    });

    doc.save(`Attendance_Report_${month}_${year}.pdf`);
  };

  return (
    <div className="p-4 md:p-6">

      {/* Header */}
      <div className="flex flex-col lg:flex-row justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">
            Monthly Attendance Report
          </h1>

          <p className="text-gray-500 mt-1">
            View employee monthly attendance summary
          </p>
        </div>

        <div className="flex flex-wrap gap-3">

          {/* Month */}
          <select
            value={month}
            onChange={(e) => setMonth(Number(e.target.value))}
            className="border border-gray-300 rounded-lg px-4 py-2"
          >
            {months.map((item, index) => (
              <option key={index} value={index + 1}>
                {item}
              </option>
            ))}
          </select>

          {/* Year */}
          <select
            value={year}
            onChange={(e) => setYear(Number(e.target.value))}
            className="border border-gray-300 rounded-lg px-4 py-2"
          >
            {Array.from({ length: 10 }, (_, index) => {
              const selectedYear =
                currentDate.getFullYear() - 5 + index;

              return (
                <option key={selectedYear} value={selectedYear}>
                  {selectedYear}
                </option>
              );
            })}
          </select>

          {/* Excel Button */}
          <button
            onClick={exportToExcel}
            disabled={loading || report.length === 0}
            className="bg-green-600 hover:bg-green-700 disabled:bg-gray-400 text-white px-4 py-2 rounded-lg"
          >
            Download Excel
          </button>

          {/* PDF Button */}
          <button
            onClick={exportToPDF}
            disabled={loading || report.length === 0}
            className="bg-red-600 hover:bg-red-700 disabled:bg-gray-400 text-white px-4 py-2 rounded-lg"
          >
            Download PDF
          </button>

        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">

        <div className="bg-white p-5 rounded-lg shadow">
          <p className="text-gray-500">Total Employees</p>
          <h2 className="text-3xl font-bold text-gray-800 mt-2">
            {totalEmployees}
          </h2>
        </div>

        <div className="bg-white p-5 rounded-lg shadow">
          <p className="text-gray-500">Total Attendance Records</p>
          <h2 className="text-3xl font-bold text-blue-600 mt-2">
            {totalRecords}
          </h2>
        </div>

      </div>

      {/* Report Table */}
      <div className="bg-white rounded-lg shadow overflow-x-auto">
        <table className="w-full text-left">

          <thead className="bg-gray-800 text-white">
            <tr>
              <th className="p-4">S.No</th>
              <th className="p-4">Employee Name</th>
              <th className="p-4">Employee ID</th>
              <th className="p-4">Department</th>
              <th className="p-4">Present</th>
              <th className="p-4">Absent</th>
              <th className="p-4">Half Day</th>
              <th className="p-4">Recorded Days</th>
            </tr>
          </thead>

          <tbody>
            {loading ? (
              <tr>
                <td colSpan="8" className="text-center p-6">
                  Loading report...
                </td>
              </tr>
            ) : report.length > 0 ? (
              report.map((item, index) => (
                <tr
                  key={item.employeeId}
                  className="border-b hover:bg-gray-50"
                >
                  <td className="p-4">{index + 1}</td>
                  <td className="p-4 font-medium">{item.name}</td>
                  <td className="p-4">{item.employeeId}</td>
                  <td className="p-4">{item.department}</td>
                  <td className="p-4 text-green-600 font-semibold">
                    {item.presentDays}
                  </td>
                  <td className="p-4 text-red-600 font-semibold">
                    {item.absentDays}
                  </td>
                  <td className="p-4 text-orange-600 font-semibold">
                    {item.halfDays}
                  </td>
                  <td className="p-4">{item.recordedDays}</td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="8" className="text-center p-6 text-gray-500">
                  No attendance report found.
                </td>
              </tr>
            )}
          </tbody>

        </table>
      </div>

    </div>
  );
};

export default MonthlyReport;
