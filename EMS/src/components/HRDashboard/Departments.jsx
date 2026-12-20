
import React, { useEffect, useState } from "react";
import axios from "axios";
import { FaBuilding, FaUsers, FaSearch } from "react-icons/fa";
import { API_URL } from "../../config";

const Departments = () => {
  const [departments, setDepartments] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchDepartments = async () => {
      try {
        const response = await axios.get(
          `${API_URL}/hr/departments`,
          {
            headers: {
              Authorization: `Bearer ${localStorage.getItem("token")}`,
            },
          }
        );

        if (response.data.success) {
          setDepartments(response.data.departments || []);
        }
      } catch (err) {
        setError(
          err.response?.data?.message || "Unable to load departments."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchDepartments();
  }, []);

  const filteredDepartments = departments.filter((dep) =>
    dep.dep_name.toLowerCase().includes(search.toLowerCase())
  );

  const totalEmployees = departments.reduce(
    (total, dep) => total + dep.employeeCount,
    0
  );

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-gray-800">
          Departments
        </h2>
        <p className="text-gray-500 mt-1">
          View company departments and employee distribution.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
        <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-100 flex items-center gap-4">
          <div className="bg-blue-100 text-blue-600 p-4 rounded-xl">
            <FaBuilding size={22} />
          </div>
          <div>
            <p className="text-sm text-gray-500">Total Departments</p>
            <h3 className="text-2xl font-bold text-gray-800">
              {departments.length}
            </h3>
          </div>
        </div>

        <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-100 flex items-center gap-4">
          <div className="bg-teal-100 text-teal-600 p-4 rounded-xl">
            <FaUsers size={22} />
          </div>
          <div>
            <p className="text-sm text-gray-500">Total Employees</p>
            <h3 className="text-2xl font-bold text-gray-800">
              {totalEmployees}
            </h3>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-4">
        <div className="relative max-w-md mb-5">
          <FaSearch className="absolute left-3 top-4 text-gray-400" />
          <input
            type="text"
            placeholder="Search department..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full border border-gray-200 rounded-lg py-3 pl-10 pr-4 outline-none focus:ring-2 focus:ring-teal-500"
          />
        </div>

        {error && (
          <p className="text-red-600 py-4">{error}</p>
        )}

        {loading ? (
          <p className="text-gray-500 py-6">Loading departments...</p>
        ) : !error && filteredDepartments.length === 0 ? (
          <p className="text-gray-500 py-6 text-center">
            No departments found.
          </p>
        ) : !error ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left min-w-[500px]">
              <thead>
                <tr className="bg-gray-50 text-gray-600 text-sm">
                  <th className="p-4">Department Name</th>
                  <th className="p-4">Total Employees</th>
                </tr>
              </thead>

              <tbody>
                {filteredDepartments.map((dep) => (
                  <tr
                    key={dep._id}
                    className="border-t border-gray-100 hover:bg-gray-50"
                  >
                    <td className="p-4 font-semibold text-gray-800">
                      {dep.dep_name}
                    </td>

                    <td className="p-4">
                      <span className="inline-flex items-center gap-2 bg-teal-50 text-teal-700 px-3 py-1 rounded-full text-sm font-medium">
                        <FaUsers />
                        {dep.employeeCount}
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

export default Departments;
