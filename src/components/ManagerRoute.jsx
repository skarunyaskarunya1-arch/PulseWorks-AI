import { Navigate, Outlet } from "react-router-dom";

export default function ManagerRoute() {
  return localStorage.getItem("pulseworks_role") === "manager"
    ? <Outlet />
    : <Navigate to="/tasks" replace />;
}
