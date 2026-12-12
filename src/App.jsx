
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import Activity from "./pages/Activity";
import AiAssistant from "./pages/AiAssistant";
import CreateTask from "./pages/CreateTask";
import Dashboard from "./pages/Dashboard";
import Landing from "./pages/Landing";
import Login from "./pages/Login";
import Projects from "./pages/Projects";
import Register from "./pages/Register";
import Settings from "./pages/Settings";
import Tasks from "./pages/Tasks";
import ProtectedRoute from "./components/ProtectedRoute";
import WorkspaceShell from "./components/WorkspaceShell";
import ManagerRoute from "./components/ManagerRoute";
import Documents from "./pages/Documents";
// next to the /ai-assistant route:
<Route path="/documents" element={<Documents />} />

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route element={<ProtectedRoute />}>
          <Route element={<WorkspaceShell />}>
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/ai-assistant" element={<AiAssistant />} />
            <Route path="/tasks" element={<Tasks />} />
            <Route element={<ManagerRoute />}>
              <Route path="/create-task" element={<CreateTask />} />
            </Route>
            <Route path="/projects" element={<Projects />} />
            <Route path="/activity" element={<Activity />} />
            <Route path="/settings" element={<Settings />} />
          </Route>
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
