import { useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { ClipboardList, ArrowLeft } from "lucide-react";
import { Link } from "react-router-dom";
import { apiRequest, apiUrl } from "@/lib/api";

// Zod validation schema
const taskSchema = z.object({
  title: z.string().trim().min(3, "Title must contain at least 3 characters"),
  description: z.string().trim().min(10, "Description must contain at least 10 characters"),
  employee: z.string().trim().min(2, "Employee name is required"),
  priority: z.enum(["Low", "Medium", "High"]),
  dueDate: z.string().min(1, "Please select a due date"),
  status: z.enum(["Pending", "In Progress", "Completed"]),
  project: z.string().min(1, "Select a project"),
});

export default function CreateTask() {
  const [submitted, setSubmitted] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [projects, setProjects] = useState([]);
  const navigate = useNavigate();
  const {
    register,
    handleSubmit,
    formState: { errors },
    watch,
  } = useForm({
    resolver: zodResolver(taskSchema),
    defaultValues: {
      priority: "Medium",
      status: "Pending",
      project: "",
    },
  });
  const watchProject = watch("project");
  const selectedProject = projects.find((project) => project._id === watchProject);
  useEffect(() => { if (apiUrl) apiRequest("/api/projects").then(setProjects).catch(() => undefined); }, []);

  const onSubmit = async (data) => {
  setErrorMessage("");
  if (apiUrl) {
    try {
      await apiRequest("/api/tasks", { method: "POST", body: JSON.stringify(data) });
      navigate("/tasks");
      return;
    } catch (error) {
      setErrorMessage(error.message);
      return;
    }
  }
  const existingTasks = JSON.parse(
    localStorage.getItem("pulseworks_tasks") || "[]"
  );

  const newTask = {
    id: Date.now(),
    ...data,
    createdAt: new Date().toLocaleString(),
  };

  const updatedTasks = [...existingTasks, newTask];

  localStorage.setItem(
    "pulseworks_tasks",
    JSON.stringify(updatedTasks)
  );

  navigate("/tasks");
};

  const fieldStyle =
    "w-full rounded-md border border-[#DE7272]/20 bg-white px-3 py-2.5 text-sm outline-none focus:border-[#DE7272]";

  const labelStyle =
    "mb-2 block text-sm font-semibold text-[#292B26]";

  const errorStyle = "mt-1 text-xs text-red-600";

  return (
    <main className="min-h-screen bg-[#FFF6F0] px-5 py-12">
      <div className="mx-auto max-w-2xl">

        <Link
          to="/"
          className="mb-8 inline-flex items-center gap-2 text-sm text-[#DE7272]"
        >
          <ArrowLeft size={16} /> Back to Home
        </Link>

        <div className="mb-8">
          <div className="mb-3 flex items-center gap-3">
            <div className="rounded-lg bg-[#DE7272] p-3 text-white">
              <ClipboardList size={24} />
            </div>
            <p className="text-sm font-semibold uppercase tracking-widest text-[#DE7272]">
              Workspace Management
            </p>
          </div>

          <h1 className="font-serif text-4xl text-[#292B26]">
            Create New Task
          </h1>

          <p className="mt-2 text-sm text-[#666]">
            Add a task and assign it to your team.
          </p>
        </div>

        <form
          onSubmit={handleSubmit(onSubmit)}
          onChange={() => setSubmitted(false)}
          className="space-y-6 rounded-xl border border-[#DE7272]/15 bg-white p-6 shadow-sm"
        >
          <div>
            <label className={labelStyle}>Task Title</label>
            <input
              {...register("title")}
              placeholder="Enter task title"
              className={fieldStyle}
            />
            {errors.title && (
              <p className={errorStyle}>{errors.title.message}</p>
            )}
          </div>

          <div>
            <label className={labelStyle}>Description</label>
            <textarea
              {...register("description")}
              placeholder="Describe the task..."
              rows={4}
              className={fieldStyle}
            />
            {errors.description && (
              <p className={errorStyle}>{errors.description.message}</p>
            )}
          </div>

          <div>
            <label className={labelStyle}>Project</label>
            <select {...register("project")} className={fieldStyle}>
              <option value="">Select a project</option>
              {projects.map((project) => <option key={project._id} value={project._id}>{project.name}</option>)}
            </select>
            {errors.project && <p className={errorStyle}>{errors.project.message}</p>}
          </div>

          <div>
            <label className={labelStyle}>Assigned Employee</label>
            <select {...register("employee")} className={fieldStyle} disabled={!selectedProject}>
              <option value="">{selectedProject ? "Select a project member" : "Select a project first"}</option>
              {selectedProject?.members?.map((member) => <option key={member._id} value={member.email}>{member.fullName} · {member.email}</option>)}
            </select>
            {errors.employee && (
              <p className={errorStyle}>{errors.employee.message}</p>
            )}
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label className={labelStyle}>Priority</label>
              <select {...register("priority")} className={fieldStyle}>
                <option value="Low">Low</option>
                <option value="Medium">Medium</option>
                <option value="High">High</option>
              </select>
              {errors.priority && (
                <p className={errorStyle}>{errors.priority.message}</p>
              )}
            </div>

            <div>
              <label className={labelStyle}>Due Date</label>
              <input
                type="date"
                {...register("dueDate")}
                className={fieldStyle}
              />
              {errors.dueDate && (
                <p className={errorStyle}>{errors.dueDate.message}</p>
              )}
            </div>
          </div>

          <div>
            <label className={labelStyle}>Task Status</label>
            <select {...register("status")} className={fieldStyle}>
              <option value="Pending">Pending</option>
              <option value="In Progress">In Progress</option>
              <option value="Completed">Completed</option>
            </select>
          </div>

          <button
            type="submit"
            className="w-full rounded-md bg-[#DE7272] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#29392E]"
          >
            Create Task
          </button>

          {submitted && (
            <p className="rounded-md bg-[#B4E4D6] p-3 text-center text-sm font-medium text-[#DE7272]">
              Task validated and submitted successfully!
            </p>
          )}
          {errorMessage && <p className="rounded-md bg-[#FFF6A9] p-3 text-center text-sm font-medium text-[#292B26]">{errorMessage}</p>}
        </form>
      </div>
    </main>
  );
}
