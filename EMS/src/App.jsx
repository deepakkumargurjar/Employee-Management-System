
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";

import Login from "./pages/Login";
import AdminDashboard from "./pages/AdminDashboard";
import EmployeeDashboard from "./pages/EmployeeDashboard";
import HRDashboard from "./pages/HRDashboard";

import PrivateRoutes from "./utlis/PrivateRoutes";
import RoleBaseRoutes from "./utlis/RoleBaseRoutes";

import { SocketProvider } from "./context/SocketContext";

import AdminSummary from "./components/dashboard/AdminSummary";

import DepartmentList from "./components/department/DepartmentList";
import AddDepartment from "./components/department/AddDepartment";
import EditDepartment from "./components/department/EditDepartment";

import EmployeeList from "./components/employee/List";
import AddEmployee from "./components/employee/Add";
import ViewEmployee from "./components/employee/View";
import EditEmployee from "./components/employee/Edit";
import EmployeeProfile from "./components/employee/Profile";

import HREmployees from "./components/HRDashboard/Employees";
import HRDepartments from "./components/HRDashboard/Departments";
import HRAttendance from "./components/HRDashboard/Attendance";
import HRLeaves from "./components/HRDashboard/Leaves";
import HRProfile from "./components/HRDashboard/Profile";

import Chat from "./components/chat/Chat";

import AddSalary from "./components/salary/Add";
import ViewSalary from "./components/salary/View";

import EmployeeSummary from "./components/EmployeeDashboard/Summary";
import Setting from "./components/EmployeeDashboard/Setting";
import EmployeeAttendance from "./components/EmployeeDashboard/Attendance";

import LeaveList from "./components/leave/List";
import AddLeave from "./components/leave/Add";
import LeaveTable from "./components/leave/Table";

import Attendance from "./components/attendance/Attendance";
import MonthlyReport from "./components/attendance/MonthlyReport";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Login */}
        <Route path="/login" element={<Login />} />

        {/* Home */}
        <Route
          path="/"
          element={<Navigate to="/login" replace />}
        />

        {/* Unauthorized */}
        <Route
          path="/unauthorized"
          element={
            <div className="min-h-screen flex flex-col items-center justify-center bg-gray-100">
              <h1 className="text-4xl font-bold text-red-600">
                403
              </h1>

              <p className="text-gray-600 mt-2">
                You are not authorized to access this page.
              </p>

              <a
                href="/login"
                className="mt-5 bg-teal-600 text-white px-5 py-3 rounded-lg"
              >
                Back to Login
              </a>
            </div>
          }
        />

        {/* Admin Dashboard */}
        <Route
          path="/admin-dashboard"
          element={
            <PrivateRoutes>
              <RoleBaseRoutes requiredRole={["admin"]}>
                <SocketProvider>
                  <AdminDashboard />
                </SocketProvider>
              </RoleBaseRoutes>
            </PrivateRoutes>
          }
        >
          <Route index element={<AdminSummary />} />

          <Route path="departments" element={<DepartmentList />} />
          <Route path="add-department" element={<AddDepartment />} />
          <Route path="department/:id" element={<EditDepartment />} />

          <Route path="employees" element={<EmployeeList />} />
          <Route path="add-employee" element={<AddEmployee />} />
          <Route path="employees/edit/:id" element={<EditEmployee />} />
          <Route path="employees/:id" element={<ViewEmployee />} />

          <Route path="salary/add" element={<AddSalary />} />
          <Route path="employees/salary/:id" element={<ViewSalary />} />

          <Route path="leaves" element={<LeaveTable />} />
          <Route path="attendance" element={<Attendance />} />
          <Route path="attendance-report" element={<MonthlyReport />} />

          {/* Admin Chat */}
          <Route path="chat" element={<Chat />} />
        </Route>

        {/* HR Dashboard */}
        <Route
          path="/hr-dashboard"
          element={
            <PrivateRoutes>
              <RoleBaseRoutes requiredRole={["hr"]}>
                <SocketProvider>
                  <HRDashboard />
                </SocketProvider>
              </RoleBaseRoutes>
            </PrivateRoutes>
          }
        >
          <Route index element={null} />

          <Route path="employees" element={<HREmployees />} />
          <Route path="departments" element={<HRDepartments />} />
          <Route path="attendance" element={<HRAttendance />} />
          <Route path="leaves" element={<HRLeaves />} />
          <Route path="profile" element={<HRProfile />} />

          {/* HR Chat */}
          <Route path="chat" element={<Chat />} />
        </Route>

        {/* Employee Dashboard */}
        <Route
          path="/employee-dashboard"
          element={
            <PrivateRoutes>
              <RoleBaseRoutes requiredRole={["employee"]}>
                <SocketProvider>
                  <EmployeeDashboard />
                </SocketProvider>
              </RoleBaseRoutes>
            </PrivateRoutes>
          }
        >
          <Route index element={<EmployeeSummary />} />

          <Route path="profile/:id" element={<EmployeeProfile />} />
          <Route path="attendance" element={<EmployeeAttendance />} />
          <Route path="leaves" element={<LeaveList />} />
          <Route path="add-leave" element={<AddLeave />} />
          <Route path="salary/:id" element={<ViewSalary />} />
          <Route path="setting" element={<Setting />} />

          {/* Employee Chat */}
          <Route path="chat" element={<Chat />} />
        </Route>

        {/* Invalid URL */}
        <Route
          path="*"
          element={<Navigate to="/login" replace />}
        />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
