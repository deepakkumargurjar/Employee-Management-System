
import React, { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate, useParams } from "react-router-dom";

const Edit = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const [employee, setEmployee] = useState({
    name: "",
    maritalStatus: "",
    designation: "",
    salary: "",
    department: "",
  });

  const token = localStorage.getItem("token");

  useEffect(() => {
    const fetchData = async () => {
      try {
        const headers = {
          Authorization: `Bearer ${token}`,
        };

        const [employeeResponse, departmentResponse] = await Promise.all([
          axios.get(`http://localhost:5000/api/employee/${id}`, { headers }),
          axios.get("http://localhost:5000/api/department/all", { headers }),
        ]);

        const emp = employeeResponse.data.employee;

        if (!emp) {
          setError("Employee not found.");
          return;
        }

        setEmployee({
          name: emp.userId?.name || "",
          maritalStatus: emp.maritalStatus || "",
          designation: emp.designation || "",
          salary: emp.salary ?? "",
          department: emp.department?._id || "",
        });

        setDepartments(departmentResponse.data.departments || []);
      } catch (err) {
        setError("Unable to load employee details.");
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [id]);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setEmployee((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    try {
      setSaving(true);

      const response = await axios.put(
        `http://localhost:5000/api/employee/${id}`,
        employee,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (response.data.success) {
        alert("Employee updated successfully!");
        navigate("/admin-dashboard/employees");
      }
    } catch (err) {
      setError(
        err.response?.data?.error ||
        err.response?.data?.message ||
        "Unable to update employee."
      );
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <p className="text-gray-500 p-6">Loading employee details...</p>;
  }

  return (
    <div className="max-w-3xl mx-auto bg-white p-6 md:p-8 rounded-xl shadow-sm border border-gray-100">
      <h2 className="text-2xl font-bold text-gray-800 mb-6">
        Edit Employee
      </h2>

      {error && (
        <p className="bg-red-100 text-red-600 p-3 rounded-lg mb-5">
          {error}
        </p>
      )}

      <form onSubmit={handleSubmit} className="space-y-5">
        <div>
          <label className="block text-sm font-medium mb-2">Full Name</label>
          <input
            name="name"
            value={employee.name}
            onChange={handleChange}
            required
            className="w-full border rounded-lg p-3"
          />
        </div>

        <div>
          <label className="block text-sm font-medium mb-2">
            Marital Status
          </label>
          <select
            name="maritalStatus"
            value={employee.maritalStatus}
            onChange={handleChange}
            required
            className="w-full border rounded-lg p-3"
          >
            <option value="">Select Status</option>
            <option value="Single">Single</option>
            <option value="Married">Married</option>
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium mb-2">Designation</label>
          <input
            name="designation"
            value={employee.designation}
            onChange={handleChange}
            required
            className="w-full border rounded-lg p-3"
          />
        </div>

        <div>
          <label className="block text-sm font-medium mb-2">Salary</label>
          <input
            type="number"
            min="0"
            name="salary"
            value={employee.salary}
            onChange={handleChange}
            required
            className="w-full border rounded-lg p-3"
          />
        </div>

        <div>
          <label className="block text-sm font-medium mb-2">Department</label>
          <select
            name="department"
            value={employee.department}
            onChange={handleChange}
            required
            className="w-full border rounded-lg p-3"
          >
            <option value="">Select Department</option>
            {departments.map((department) => (
              <option key={department._id} value={department._id}>
                {department.dep_name}
              </option>
            ))}
          </select>
        </div>

        <div className="flex justify-end gap-3">
          <button
            type="button"
            onClick={() => navigate("/admin-dashboard/employees")}
            className="px-5 py-3 border rounded-lg"
          >
            Cancel
          </button>

          <button
            type="submit"
            disabled={saving}
            className="px-6 py-3 bg-teal-600 text-white rounded-lg hover:bg-teal-700 disabled:opacity-60"
          >
            {saving ? "Updating..." : "Update Employee"}
          </button>
        </div>
      </form>
    </div>
  );
};

export default Edit;
