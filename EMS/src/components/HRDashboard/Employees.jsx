
import React, { useEffect, useState } from "react";
import axios from "axios";
import { FaSearch, FaUsers } from "react-icons/fa";
import { API_URL, SERVER_URL } from "../../config";

const Employees = () => {
  const [employees, setEmployees] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchEmployees = async () => {
      try {
        const response = await axios.get(
          `${API_URL}/hr/employees`,
          {
            headers: {
              Authorization: `Bearer ${localStorage.getItem("token")}`,
            },
          }
        );

        if (response.data.success) {
          setEmployees(response.data.employees || []);
        }
      } catch (err) {
        setError(
          err.response?.data?.message || "Unable to load employees."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchEmployees();
  }, []);

  const filteredEmployees = employees.filter((emp) => {
    const name = emp.userId?.name || "";
    const employeeId = emp.employeeId || "";
    const department = emp.department?.dep_name || "";

    const searchText = search.toLowerCase();

    return (
      name.toLowerCase().includes(searchText) ||
      employeeId.toLowerCase().includes(searchText) ||
      department.toLowerCase().includes(searchText)
    );
  });

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-gray-800">
          Employees
        </h2>
        <p className="text-gray-500 mt-1">
          View and search all company employees.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="bg-white border border-gray-100 rounded-xl p-5 shadow-sm">
          <div className="flex items-center gap-4">
            <div className="bg-teal-50 text-teal-600 p-4 rounded-xl">
              <FaUsers size={22} />
            </div>

            <div>
              <p className="text-gray-500 text-sm">Total Employees</p>
              <h3 className="text-2xl font-bold text-gray-800">
                {employees.length}
              </h3>
            </div>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-4">
        <div className="relative max-w-md mb-5">
          <FaSearch className="absolute left-3 top-4 text-gray-400" />

          <input
            type="text"
            placeholder="Search name, ID or department..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full border border-gray-200 rounded-lg py-3 pl-10 pr-4 outline-none focus:ring-2 focus:ring-teal-500"
          />
        </div>

        {error && (
          <p className="text-red-600 py-4">{error}</p>
        )}

        {loading ? (
          <p className="text-gray-500 py-6">
            Loading employees...
          </p>
        ) : !error && filteredEmployees.length === 0 ? (
          <p className="text-gray-500 py-6 text-center">
            No employees found.
          </p>
        ) : !error ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left min-w-[700px]">
              <thead>
                <tr className="bg-gray-50 text-gray-600 text-sm">
                  <th className="p-4">Employee</th>
                  <th className="p-4">Employee ID</th>
                  <th className="p-4">Department</th>
                  <th className="p-4">Designation</th>
                </tr>
              </thead>

              <tbody>
                {filteredEmployees.map((emp) => (
                  <tr
                    key={emp._id}
                    className="border-t border-gray-100 hover:bg-gray-50"
                  >
                    <td className="p-4">
                      <div className="flex items-center gap-3">
                        {emp.userId?.profileImage ? (
                          <img
                            src={`${SERVER_URL}/uploads/${emp.userId.profileImage}`}
                            alt={emp.userId?.name || "Employee"}
                            className="w-10 h-10 rounded-full object-cover"
                          />
                        ) : (
                          <div className="w-10 h-10 rounded-full bg-teal-100 text-teal-700 flex items-center justify-center font-bold">
                            {emp.userId?.name?.charAt(0)?.toUpperCase() || "E"}
                          </div>
                        )}

                        <div>
                          <p className="font-semibold text-gray-800">
                            {emp.userId?.name || "N/A"}
                          </p>
                          <p className="text-sm text-gray-500">
                            {emp.userId?.email || ""}
                          </p>
                        </div>
                      </div>
                    </td>

                    <td className="p-4 text-gray-600">
                      {emp.employeeId || "N/A"}
                    </td>

                    <td className="p-4 text-gray-600">
                      {emp.department?.dep_name || "N/A"}
                    </td>

                    <td className="p-4 text-gray-600">
                      {emp.designation || "N/A"}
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

export default Employees;
