import { Navigate, Outlet } from "react-router";
import { getStoredUserRole } from "@/shared/services/authStorage";

export function GuestRoutes() {
  const token = localStorage.getItem("access_token");
  const userRole = getStoredUserRole();

  if (!token || !userRole) {
    return <Outlet />;
  }

  switch (userRole) {
    case "STUDENT":
      return <Navigate to="/student/dashboard" replace />;
    case "TEACHER":
      return <Navigate to="/teacher/dashboard" replace />;
    case "ADMIN":
      return <Navigate to="/admin/dashboard" replace />;
    default:
      return <Navigate to="/" replace />;
  }
}
