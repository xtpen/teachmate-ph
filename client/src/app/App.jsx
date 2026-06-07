import { Navigate, Route, Routes } from "react-router-dom";
import { AuthProvider } from "../features/auth/AuthContext.jsx";
import { AttendancePage } from "../features/attendance/AttendancePage.jsx";
import { LoginPage } from "../features/auth/LoginPage.jsx";
import { ProtectedRoute } from "../features/auth/ProtectedRoute.jsx";
import { RegisterPage } from "../features/auth/RegisterPage.jsx";
import { ClassDetailPage } from "../features/classes/ClassDetailPage.jsx";
import { ClassesPage } from "../features/classes/ClassesPage.jsx";
import { DashboardPage } from "../features/dashboard/DashboardPage.jsx";
import { AppLayout } from "../layouts/AppLayout.jsx";

export function App() {
  return (
    <AuthProvider>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route element={<ProtectedRoute />}>
          <Route element={<AppLayout />}>
            <Route path="/" element={<DashboardPage />} />
            <Route path="/classes" element={<ClassesPage />} />
            <Route path="/classes/:classId" element={<ClassDetailPage />} />
            <Route path="/attendance" element={<AttendancePage />} />
          </Route>
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </AuthProvider>
  );
}
