
import React from "react";
import { useNavigate } from "react-router-dom";
import { FaEye } from "react-icons/fa";

export const columns = [
  {
    name: "S.No",
    selector: (row) => row.sno,
    width: "70px",
  },
  {
    name: "Employee ID",
    selector: (row) => row.employeeId,
  },
  {
    name: "Employee Name",
    selector: (row) => row.name,
    sortable: true,
  },
  {
    name: "Department",
    selector: (row) => row.department,
  },
  {
    name: "Leave Type",
    selector: (row) => row.leaveType,
  },
  {
    name: "Days",
    selector: (row) => row.days,
  },
  {
    name: "Status",
    selector: (row) => row.status,
  },
  {
    name: "Action",
    cell: (row) => row.action,
    center: true,
  },
];

export const LeaveButtons = ({ Id }) => {
  const navigate = useNavigate();

  return (
    <button
      onClick={() => navigate(`/admin-dashboard/leave/${Id}`)}
      className="text-teal-600 hover:text-teal-800"
      title="View Leave"
    >
      <FaEye />
    </button>
  );
};
