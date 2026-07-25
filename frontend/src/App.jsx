import React, { useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate, Outlet } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { SocketProvider } from './context/SocketContext';
import ProtectedRoute from './components/layout/ProtectedRoute';
import DashboardLayout from './components/layout/DashboardLayout';
import LoginPage from './pages/LoginPage';
import ForgotPasswordPage from './pages/ForgotPasswordPage';
import ResetPasswordPage from './pages/ResetPasswordPage';

// New School Bus Management Pages
import DashboardPage from './pages/user/DashboardPage';
import SchoolDashboardPage from './pages/user/SchoolDashboardPage';
import TrackingPage from './pages/user/TrackingPage';
import SchoolsPage from './pages/schools/SchoolsPage';
import AddSchoolPage from './pages/schools/AddSchoolPage';
import SchoolAdminsPage from './pages/schools/SchoolAdminsPage';
import UsersPage from './pages/users/UsersPage';
import BusesPage from './pages/buses/BusesPage';
import EditBusPage from './pages/buses/EditBusPage';
import DriversPage from './pages/drivers/DriversPage';
import AddDriverPage from './pages/drivers/AddDriverPage';
import EditDriverPage from './pages/drivers/EditDriverPage';
import AttendantsPage from './pages/attendants/AttendantsPage';
import AddAttendantPage from './pages/attendants/AddAttendantPage';
import EditAttendantPage from './pages/attendants/EditAttendantPage';
import StudentsPage from './pages/students/StudentsPage';
import AddStudentPage from './pages/students/AddStudentPage';
import StudentDetailsPage from './pages/students/StudentDetailsPage';
import ParentsPage from './pages/parents/ParentsPage';
import AddParentPage from './pages/parents/AddParentPage';
import RoutesPage from './pages/routes/RoutesPage';
import AddRoutePage from './pages/routes/AddRoutePage';
import LiveRouteMonitoring from './pages/routes/LiveRouteMonitoring';
import StopsPage from './pages/stops/StopsPage';
import AddStopPage from './pages/stops/AddStopPage';
import NotificationsPage from './pages/notifications/NotificationsPage';
import ReportsPage from './pages/reports/ReportsPage';
import StudentAttendanceReportPage from './pages/reports/StudentAttendanceReportPage';
import TripReportPage from './pages/reports/TripReportPage';
import DailyDistanceReportPage from './pages/reports/DailyDistanceReportPage';
import VehicleActivityReportPage from './pages/reports/VehicleActivityReportPage';
import RouteHistoryReportPage from './pages/reports/RouteHistoryReportPage';
import IgnitionReportPage from './pages/reports/IgnitionReportPage';
import OverspeedingReportPage from './pages/reports/OverspeedingReportPage';
import StoppageReportPage from './pages/reports/StoppageReportPage';
import ConsolidatedReportPage from './pages/reports/ConsolidatedReportPage';
import IndividualReportPage from './pages/reports/IndividualReportPage';
import LateArrivalReportPage from './pages/reports/LateArrivalReportPage';
import StudentNoShowReportPage from './pages/reports/StudentNoShowReportPage';
import SosIncidentReportPage from './pages/reports/SosIncidentReportPage';
import SettingsPage from './pages/settings/SettingsPage';
import AuditLogsAdminPage from './pages/admin/AuditLogsAdminPage';
// Original Admin Pages (Restored)
import VehiclesAdminPage from './pages/admin/VehiclesAdminPage';
import OrgsAdminPage from './pages/admin/OrgsAdminPage';
import UsersAdminPage from './pages/admin/UsersAdminPage';
import GroupsAdminPage from './pages/admin/GroupsAdminPage';
import DevicesAdminPage from './pages/admin/DevicesAdminPage';
import EditVehiclePage from './pages/admin/EditVehiclePage';
import MigrationPage from './pages/admin/MigrationPage';
import OnBoardDevicePage from './pages/admin/OnBoardDevicePage';
import FuelAdminPage from './pages/admin/FuelAdminPage';
import AlertsAdminPage from './pages/admin/AlertsAdminPage';
import GeofencesAdminPage from './pages/admin/GeofencesAdminPage';
import BillingAdminPage from './pages/admin/BillingAdminPage';
import OrganizationProfilePage from './modules/profile/OrganizationProfilePage';
import ParentDashboardPage from './pages/parent/ParentDashboardPage';
import ParentNotificationsPage from './pages/parent/ParentNotificationsPage';
import ParentProfilePage from './pages/parent/ParentProfilePage';
import ParentComplaintsPage from './pages/parent/ParentComplaintsPage';
import AdminComplaintsPage from './pages/admin/AdminComplaintsPage';
import { useAuth } from './hooks/useAuth';

// Role-aware dashboard — parent → ParentDashboardPage, school_admin/principal → SchoolDashboardPage, others → DashboardPage
const RoleDashboard = ({ setAppVehicles }) => {
  const { user } = useAuth();
  if (user?.role === 'parent') {
    return <ParentDashboardPage />;
  }
  if (user?.role === 'school_admin' || user?.role === 'principal') {
    return <SchoolDashboardPage />;
  }
  return <DashboardPage setAppVehicles={setAppVehicles} />;
};

function App() {
  const [vehicles, setVehicles] = useState([]);

  return (
    <BrowserRouter>
      <AuthProvider>
        <SocketProvider>
          <Routes>
            {/* Public authentication route */}
            <Route path="/login" element={<LoginPage />} />
            <Route path="/forgot-password" element={<ForgotPasswordPage />} />
            <Route path="/reset-password" element={<ResetPasswordPage />} />

            {/* Layout shell */}
            <Route path="/" element={<DashboardLayout vehicles={vehicles} />}>
              <Route index element={<Navigate to="/dashboard" replace />} />
              <Route path="dashboard" element={<RoleDashboard setAppVehicles={setVehicles} />} />
              <Route path="parent/dashboard" element={<ParentDashboardPage />} />
              <Route path="parent/notifications" element={<ParentNotificationsPage />} />
              <Route path="parent/profile" element={<ParentProfilePage />} />
              <Route path="parent/complaints" element={<ParentComplaintsPage />} />
              <Route path="complaints" element={<AdminComplaintsPage />} />
              <Route path="tracking" element={<TrackingPage setAppVehicles={setVehicles} />} />

              {/* New School Bus Management Modules */}
              <Route path="schools" element={<SchoolsPage />} />
              <Route path="schools/add" element={<AddSchoolPage />} />
              <Route path="schools/edit/:id" element={<AddSchoolPage />} />
              <Route path="school-admins" element={<SchoolAdminsPage />} />
              <Route path="users" element={<UsersPage />} />
              <Route path="buses" element={<BusesPage />} />
              <Route path="buses/edit/:id" element={<EditBusPage />} />
              <Route path="drivers" element={<DriversPage />} />
              <Route path="drivers/add" element={<AddDriverPage />} />
              <Route path="drivers/edit/:id" element={<EditDriverPage />} />
              <Route path="attendants" element={<AttendantsPage />} />
              <Route path="attendants/add" element={<AddAttendantPage />} />
              <Route path="attendants/edit/:id" element={<EditAttendantPage />} />
              <Route path="students" element={<StudentsPage />} />
              <Route path="students/add" element={<AddStudentPage />} />
              <Route path="students/edit/:id" element={<AddStudentPage />} />
              <Route path="students/view/:id" element={<StudentDetailsPage />} />
              <Route path="parents" element={<ParentsPage />} />
              <Route path="parents/add" element={<AddParentPage />} />
              <Route path="parents/edit/:id" element={<AddParentPage />} />
              <Route path="routes" element={<RoutesPage />} />
              <Route path="routes/add" element={<AddRoutePage />} />
              <Route path="routes/edit/:id" element={<AddRoutePage />} />
              <Route path="routes/live/:id" element={<LiveRouteMonitoring />} />
              <Route path="stops" element={<StopsPage />} />
              <Route path="stops/add" element={<AddStopPage />} />
              <Route path="stops/edit/:id" element={<AddStopPage />} />
              <Route path="notifications" element={<NotificationsPage />} />
              <Route path="reports" element={<ReportsPage />} />
              <Route path="reports/stoppages" element={<StoppageReportPage />} />
              <Route path="reports/student-attendance" element={<ProtectedRoute><StudentAttendanceReportPage /></ProtectedRoute>} />
              <Route path="reports/late-arrivals" element={<ProtectedRoute><LateArrivalReportPage /></ProtectedRoute>} />
              <Route path="reports/no-shows" element={<ProtectedRoute><StudentNoShowReportPage /></ProtectedRoute>} />
              <Route path="reports/sos-alerts" element={<ProtectedRoute><SosIncidentReportPage /></ProtectedRoute>} />
              <Route path="reports/trip" element={<TripReportPage />} />
              <Route path="reports/distance" element={<DailyDistanceReportPage />} />
              <Route path="reports/activity" element={<VehicleActivityReportPage />} />
              <Route path="reports/route-history" element={<RouteHistoryReportPage />} />
              <Route path="reports/ignition" element={<IgnitionReportPage />} />
              <Route path="reports/overspeeding" element={<OverspeedingReportPage />} />
              <Route path="reports/stoppages" element={<StoppageReportPage />} />
              <Route path="reports/consolidated" element={<ConsolidatedReportPage />} />
              <Route path="reports/individual" element={<IndividualReportPage />} />
              <Route path="settings" element={<SettingsPage />} />
              <Route path="audit-logs" element={<AuditLogsAdminPage />} />
              <Route path="audit-logs/archived" element={<AuditLogsAdminPage />} />
              {/* Restored Admin Protected Routes (Strictly Superadmin/Dealer) */}
              <Route path="admin" element={<ProtectedRoute allowedRoles={['superadmin', 'dealer']}><Outlet /></ProtectedRoute>}>
                <Route path="organizations" element={<OrgsAdminPage />} />
                <Route path="users" element={<UsersAdminPage />} />
                <Route path="groups" element={<GroupsAdminPage />} />
                <Route path="vehicles" element={<VehiclesAdminPage />} />
                <Route path="vehicles/add" element={<EditVehiclePage />} />
                <Route path="vehicles/edit/:id" element={<EditVehiclePage />} />
                <Route path="vehicles/migration/:id" element={<MigrationPage />} />
                <Route path="devices" element={<DevicesAdminPage />} />
                <Route path="billing" element={<BillingAdminPage />} />
                <Route path="profile" element={<OrganizationProfilePage />} />
              </Route>

              {/* Restored Customer / Shared Admin Protected Routes */}
              <Route path="admin" element={<ProtectedRoute allowedRoles={['superadmin', 'dealer', 'customer']}><Outlet /></ProtectedRoute>}>
                <Route path="fuel" element={<FuelAdminPage />} />
                <Route path="alerts" element={<AlertsAdminPage />} />
                <Route path="geofences" element={<GeofencesAdminPage />} />
              </Route>

              <Route path="onBoardDevice" element={<OnBoardDevicePage />} />
            </Route>

            {/* Catch-all redirect */}
            <Route path="*" element={<Navigate to="/dashboard" replace />} />
          </Routes>
        </SocketProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
