import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import axios from "axios";
import DataTable from "react-data-table-component";
import { columns, DepartmentButton } from "../../utlis/dipartmentHelpers";
import { API_URL } from "../../config";

const DepartmentList = () => {
  const [departments, setDepartments] = useState([]);
  const [depLoading, setDepLoading] = useState(false);
  const [filteredDepartments, setFilteredDepartments] = useState([]);
  const [search, setSearch] = useState("");

  useEffect(() => {
    const fetchDepartments = async () => {
      setDepLoading(true);

      try {
        const res = await axios.get(
          `${API_URL}/department/all`,
          {
            headers: {
              Authorization: `Bearer ${localStorage.getItem("token")}`,
            },
          }
        );

        if (res.data.success) {
          const data = res.data.departments.map((dep, index) => ({
            _id: dep._id,
            sno: index + 1,
            dep_name: dep.dep_name,
            action: (
              <DepartmentButton
                id={dep._id}
                onDepartmentDelete={handleDepartmentDelete}
              />
            ),
          }));

          setDepartments(data);
          setFilteredDepartments(data);
        }
      } catch (error) {
        console.error("Error fetching departments:", error);
      } finally {
        setDepLoading(false);
      }
    };

    fetchDepartments();
  }, []);

  const handleDepartmentDelete = (id) => {
    const updated = departments.filter((dep) => dep._id !== id);
    setDepartments(updated);
    setFilteredDepartments(
      updated.filter((dep) =>
        dep.dep_name.toLowerCase().includes(search.toLowerCase())
      )
    );
  };

  const filterDepartments = (e) => {
    const value = e.target.value;
    setSearch(value);

    const records = departments.filter((dep) =>
      dep.dep_name.toLowerCase().includes(value.toLowerCase())
    );

    setFilteredDepartments(records);
  };

  return (
    <div className="w-full min-w-0 p-2 sm:p-4 md:p-5">
      <div className="text-center">
        <h3 className="text-xl sm:text-2xl font-bold text-gray-800">
          Manage Departments
        </h3>
      </div>

      <div className="mt-5 flex flex-col sm:flex-row sm:justify-between sm:items-center gap-3">
        <input
          type="text"
          placeholder="Search by Department Name"
          value={search}
          onChange={filterDepartments}
          className="w-full sm:max-w-sm px-4 py-2 border border-gray-300 rounded-lg outline-none focus:ring-2 focus:ring-teal-500"
        />

        <Link
          to="/admin-dashboard/add-department"
          className="w-full sm:w-auto text-center px-4 py-2 bg-teal-600 hover:bg-teal-700 rounded-lg text-white transition"
        >
          Add Department
        </Link>
      </div>

      <div className="mt-5 w-full min-w-0 overflow-x-auto bg-white rounded-lg shadow-sm">
        <div className="min-w-[500px]">
          <DataTable
            columns={columns}
            data={filteredDepartments}
            progressPending={depLoading}
            pagination
            highlightOnHover
            responsive
          />
        </div>
      </div>
    </div>
  );
};

export default DepartmentList;