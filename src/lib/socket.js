import { io } from "socket.io-client";
import { apiUrl } from "./api";

export function connectWorkspaceSocket(onTaskChange, onProjectChange) {
  const token = localStorage.getItem("pulseworks_token");
  if (!apiUrl || !token) return () => undefined;
  const socket = io(apiUrl, { auth: { token }, transports: ["websocket"] });
  socket.on("task:changed", onTaskChange);
  socket.on("task:deleted", (task) => onTaskChange({ ...task, _deleted: true }));
  socket.on("project:changed", onProjectChange);
  return () => socket.disconnect();
}
