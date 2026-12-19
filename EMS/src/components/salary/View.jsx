
import React, { useEffect, useMemo, useState } from "react";
import axios from "axios";
import { useParams } from "react-router-dom";
import { FaSearch, FaFilePdf } from "react-icons/fa";

const View = () => {
  const { id } = useParams();

  const [salaries, setSalaries] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [downloadingId, setDownloadingId] = useState(null);

  useEffect(() => {
    const fetchSalaries = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await axios.get(
          `http://localhost:5000/api/salary/${id}`,
          {
            headers: {
              Authorization: `Bearer ${localStorage.getItem("token")}`,
            },
          }
        );

        if (response.data.success) {
          const result = response.data.salaries || response.data.salary;

          setSalaries(
            Array.isArray(result) ? result : result ? [result] : []
          );
        }
      } catch (err) {
        setError(
          err.response?.data?.message ||
          "Unable to load salary details."
        );
      } finally {
        setLoading(false);
      }
    };

    if (id) {
      fetchSalaries();
    } else {
      setLoading(false);
      setError("Employee ID is missing.");
    }
  }, [id]);

  const filteredSalaries = useMemo(() => {
    return salaries.filter((salary) => {
      const employee = salary.employeeId;
      const employeeCode =
        typeof employee === "object" ? employee?.employeeId || "" : "";

      const searchText = search.toLowerCase();

      return (
        employeeCode.toLowerCase().includes(searchText) ||
        String(salary.basicSalary ?? "").includes(searchText) ||
        String(salary.netSalary ?? "").includes(searchText)
      );
    });
  }, [salaries, search]);

  const formatDate = (date) => {
    if (!date) return "N/A";
    return new Date(date).toLocaleDateString("en-IN");
  };

  const formatAmount = (amount) => {
    return `₹${Number(amount || 0).toLocaleString("en-IN")}`;
  };

  // Download or Generate Salary Slip PDF
  const downloadSalarySlip = async (salaryId) => {
    try {
      setDownloadingId(salaryId);

      const response = await axios.get(
        `http://localhost:5000/api/salary/slip/${salaryId}`,
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`,
          },
          responseType: "blob",
        }
      );

      const blob = new Blob([response.data], {
        type: "application/pdf",
      });

      const url = window.URL.createObjectURL(blob);
      const link = document.createElement("a");

      link.href = url;
      link.download = `HB_Salary_Slip_${salaryId}.pdf`;

      document.body.appendChild(link);
      link.click();
      link.remove();

      window.URL.revokeObjectURL(url);

    } catch (err) {
      console.error("Salary Slip Download Error:", err);

      let message = "Unable to download salary slip.";

      if (err.response?.data instanceof Blob) {
        try {
          const errorData = JSON.parse(
            await err.response.data.text()
          );
          message = errorData.message || message;
        } catch {
          // Keep default error message
        }
      }

      alert(message);
    } finally {
      setDownloadingId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-gray-800">
          Salary Details
        </h2>

        <p className="text-gray-500 mt-1">
          View employee salary records and payment details.
        </p>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-4">
        <div className="relative max-w-sm mb-5">
          <FaSearch className="absolute left-3 top-4 text-gray-400" />

          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by employee ID or salary..."
            className="w-full border rounded-lg py-3 pl-10 pr-4 outline-none focus:ring-2 focus:ring-teal-500"
          />
        </div>

        {error && (
          <p className="bg-red-50 text-red-600 p-3 rounded-lg mb-4">
            {error}
          </p>
        )}

        {loading ? (
          <p className="text-gray-500 py-6">
            Loading salary details...
          </p>
        ) : filteredSalaries.length === 0 ? (
          <p className="text-gray-500 py-6 text-center">
            No salary records found.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[1000px] text-left">
              <thead>
                <tr className="bg-gray-50 text-gray-600 text-sm">
                  <th className="p-4">S.No.</th>
                  <th className="p-4">Employee ID</th>
                  <th className="p-4">Basic Salary</th>
                  <th className="p-4">Allowances</th>
                  <th className="p-4">Deductions</th>
                  <th className="p-4">Net Salary</th>
                  <th className="p-4">Payment Date</th>
                  <th className="p-4">Salary Slip</th>
                </tr>
              </thead>

              <tbody>
                {filteredSalaries.map((salary, index) => {
                  const employee = salary.employeeId;

                  return (
                    <tr
                      key={salary._id}
                      className="border-t hover:bg-gray-50"
                    >
                      <td className="p-4 text-gray-600">
                        {index + 1}
                      </td>

                      <td className="p-4 font-medium text-gray-800">
                        {typeof employee === "object"
                          ? employee?.employeeId || "N/A"
                          : "N/A"}
                      </td>

                      <td className="p-4 text-gray-600">
                        {formatAmount(salary.basicSalary)}
                      </td>

                      <td className="p-4 text-gray-600">
                        {formatAmount(salary.allowances)}
                      </td>

                      <td className="p-4 text-gray-600">
                        {formatAmount(salary.deductions)}
                      </td>

                      <td className="p-4 font-semibold text-teal-700">
                        {formatAmount(salary.netSalary)}
                      </td>

                      <td className="p-4 text-gray-600">
                        {formatDate(salary.payDate)}
                      </td>

                      <td className="p-4">
                        <button
                          onClick={() =>
                            downloadSalarySlip(salary._id)
                          }
                          disabled={downloadingId === salary._id}
                          className="flex items-center gap-2 bg-red-600 hover:bg-red-700 disabled:bg-gray-400 text-white px-3 py-2 rounded-lg text-sm transition whitespace-nowrap"
                        >
                          <FaFilePdf />

                          {downloadingId === salary._id
                            ? "Generating PDF..."
                            : "Download PDF"}
                        </button>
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

export default View;
