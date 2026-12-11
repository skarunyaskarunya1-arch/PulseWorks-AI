import { useEffect, useState } from "react";
import { Navigate, Outlet } from "react-router-dom";
import { apiRequest, storeSession } from "@/lib/api";

export default function ProtectedRoute() {
  const token = localStorage.getItem("pulseworks_token");
  const [status, setStatus] = useState("checking");

  useEffect(() => {
    if (!token) return;
    apiRequest("/api/auth/me")
      .then(({ user }) => {
        storeSession({ user });
        setStatus("ok");
      })
      .catch((error) => setStatus(error.message));
  }, [token]);

  if (!token) return <Navigate to="/login" replace />;
  if (status === "checking") return <p className="p-8">Checking your session...</p>;
  if (status !== "ok") return <p className="p-8">{status}</p>;
  return <Outlet />;
}