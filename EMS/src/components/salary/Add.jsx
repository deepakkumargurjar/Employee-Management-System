
import React, { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";

const Add = () => {
  const navigate = useNavigate();

  const [employees, setEmployees] = useState([]);
  const [salary, setSalary] = useState({
    employeeId: "",
    basicSalary: "",
    allowances: "0",
    deductions: "0",
    payDate: "",
  });

  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);
  const [error, setError] = useState("");

  const token = localStorage.getItem("token");

  useEffect(() => {
    const fetchEmployees = async () => {
      try {
        const response = await axios.get(
          "http://localhost:5000/api/employee",
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        if (response.data.success) {
          setEmployees(response.data.employees || []);
        }
      } catch (err) {
        setError("Unable to load employees.");
      } finally {
        setFetching(false);
      }
    };

    fetchEmployees();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setSalary((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const basic = Number(salary.basicSalary) || 0;
  const allowances = Number(salary.allowances) || 0;
  const deductions = Number(salary.deductions) || 0;
  const netSalary = basic + allowances - deductions;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (netSalary < 0) {
      setError("Deductions cannot be greater than total earnings.");
      return;
    }

    try {
      setLoading(true);

      const response = await axios.post(
        "http://localhost:5000/api/salary/add",
        {
          employeeId: salary.employeeId,
          basicSalary: basic,
          allowances,
          deductions,
          payDate: salary.payDate,
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (response.data.success) {
        alert("Salary added successfully!");
        navigate("/admin-dashboard/employees");
      }
    } catch (err) {
      setError(
        err.response?.data?.error ||
        err.response?.data?.message ||
        "Unable to add salary."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto bg-white p-6 md:p-8 rounded-xl shadow-sm border border-gray-100">
      <h2 className="text-2xl font-bold text-gray-800">Add Employee Salary</h2>
      <p className="text-gray-500 mt-1 mb-6">
        Enter salary details for an employee.
      </p>

      {error && (
        <p className="bg-red-100 text-red-600 p-3 rounded-lg mb-5">
          {error}
        </p>
      )}

      <form onSubmit={handleSubmit} className="space-y-5">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Select Employee
          </label>

          <select
            name="employeeId"
            value={salary.employeeId}
            onChange={handleChange}
            required
            disabled={fetching}
            className="w-full border border-gray-300 rounded-lg p-3"
          >
            <option value="">
              {fetching ? "Loading employees..." : "Select Employee"}
            </option>

            {employees.map((emp) => (
              <option key={emp._id} value={emp._id}>
                {emp.userId?.name || "Unknown"} - {emp.employeeId}
              </option>
            ))}
          </select>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Basic Salary
            </label>
            <input
              type="number"
              name="basicSalary"
              min="0"
              value={salary.basicSalary}
              onChange={handleChange}
              placeholder="Enter basic salary"
              required
              className="w-full border border-gray-300 rounded-lg p-3"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Allowances
            </label>
            <input
              type="number"
              name="allowances"
              min="0"
              value={salary.allowances}
              onChange={handleChange}
              placeholder="Enter allowances"
              className="w-full border border-gray-300 rounded-lg p-3"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Deductions
            </label>
            <input
              type="number"
              name="deductions"
              min="0"
              value={salary.deductions}
              onChange={handleChange}
              placeholder="Enter deductions"
              className="w-full border border-gray-300 rounded-lg p-3"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Payment Date
            </label>
            <input
              type="date"
              name="payDate"
              value={salary.payDate}
              onChange={handleChange}
              required
              className="w-full border border-gray-300 rounded-lg p-3"
            />
          </div>
        </div>

        <div className="bg-teal-50 border border-teal-100 rounded-xl p-5">
          <p className="text-sm text-gray-600">Calculated Net Salary</p>
          <h3 className="text-3xl font-bold text-teal-700 mt-1">
            ₹{netSalary.toLocaleString("en-IN")}
          </h3>
          <p className="text-xs text-gray-500 mt-2">
            Basic Salary + Allowances - Deductions
          </p>
        </div>

        <div className="flex justify-end gap-3">
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="px-5 py-3 border border-gray-300 rounded-lg hover:bg-gray-50"
          >
            Cancel
          </button>

          <button
            type="submit"
            disabled={loading || fetching || employees.length === 0}
            className="px-6 py-3 bg-teal-600 text-white rounded-lg hover:bg-teal-700 disabled:opacity-60"
          >
            {loading ? "Saving..." : "Add Salary"}
          </button>
        </div>
      </form>
    </div>
  );
};

export default Add;
