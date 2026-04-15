import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';

import Login from './pages/Login';
import Register from './pages/Register';
import ProtectedRoute from './components/ProtectedRoute';

import UserDashboard from './pages/user/Dashboard';
import Vehicles from './pages/user/Vehicles';
import BookAppointment from './pages/user/BookAppointment';
import MyAppointments from './pages/user/MyAppointments';
import InspectionHistory from './pages/user/InspectionHistory';
import Payments from './pages/user/Payments';

import StaffDashboard from './pages/staff/Dashboard';
import AppointmentList from './pages/staff/AppointmentList';
import InspectionForm from './pages/staff/InspectionForm';

import AdminDashboard from './pages/admin/Dashboard';
import ManageCenters from './pages/admin/ManageCenters';
import ManageUsers from './pages/admin/ManageUsers';
import ManageRegulations from './pages/admin/ManageRegulations';

function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      
      {/* Defaults to Login */}
      <Route path="/" element={<Navigate to="/login" replace />} />

      {/* ----------------- USER ROUTES ----------------- */}
      <Route element={<ProtectedRoute allowedRoles={['USER']} title="Trang chủ Chủ Xe" />}>
        <Route path="/user" element={<UserDashboard />} />
        <Route path="/user/vehicles" element={<Vehicles />} />
        <Route path="/user/book" element={<BookAppointment />} />
        <Route path="/user/appointments" element={<MyAppointments />} />
        <Route path="/user/history" element={<InspectionHistory />} />
        <Route path="/user/payments" element={<Payments />} />
      </Route>

      {/* ----------------- STAFF ROUTES ---------------- */}
      <Route element={<ProtectedRoute allowedRoles={['STAFF', 'ADMIN']} title="Trang chủ Nhân Viên" />}>
        <Route path="/staff" element={<StaffDashboard />} />
        <Route path="/staff/appointments" element={<AppointmentList />} />
        <Route path="/staff/inspections" element={<InspectionForm />} />
      </Route>

      {/* ----------------- ADMIN ROUTES ---------------- */}
      <Route element={<ProtectedRoute allowedRoles={['ADMIN']} title="Trang chủ Quản Trị Hệ Thống" />}>
        <Route path="/admin" element={<AdminDashboard />} />
        <Route path="/admin/centers" element={<ManageCenters />} />
        <Route path="/admin/users" element={<ManageUsers />} />
        <Route path="/admin/regulations" element={<ManageRegulations />} />
      </Route>

      {/* 404 Not Found */}
      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
  );
}

export default App;
