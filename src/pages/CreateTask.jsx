
import { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { ClipboardList, ArrowLeft } from "lucide-react";
import { Link } from "react-router-dom";

// Zod validation schema
const taskSchema = z.object({
  title: z.string().trim().min(3, "Title must contain at least 3 characters"),
  description: z.string().trim().min(10, "Description must contain at least 10 characters"),
  employee: z.string().trim().min(2, "Employee name is required"),
  priority: z.enum(["Low", "Medium", "High"]),
  dueDate: z.string().min(1, "Please select a due date"),
  status: z.enum(["Pending", "In Progress", "Completed"]),
});

export default function CreateTask() {
  const [submitted, setSubmitted] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(taskSchema),
    defaultValues: {
      priority: "Medium",
      status: "Pending",
    },
  });

  const onSubmit = (data) => {
    console.log("Validated task:", data);
    setSubmitted(true);
  };

  const fieldStyle =
    "w-full rounded-md border border-[#35483B]/20 bg-white px-3 py-2.5 text-sm outline-none focus:border-[#35483B]";

  const labelStyle =
    "mb-2 block text-sm font-semibold text-[#292B26]";

  const errorStyle = "mt-1 text-xs text-red-600";

  return (
    <main className="min-h-screen bg-[#F2EFE7] px-5 py-12">
      <div className="mx-auto max-w-2xl">

        <Link
          to="/"
          className="mb-8 inline-flex items-center gap-2 text-sm text-[#35483B]"
        >
          <ArrowLeft size={16} /> Back to Home
        </Link>

        <div className="mb-8">
          <div className="mb-3 flex items-center gap-3">
            <div className="rounded-lg bg-[#35483B] p-3 text-white">
              <ClipboardList size={24} />
            </div>
            <p className="text-sm font-semibold uppercase tracking-widest text-[#A65F4B]">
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
          className="space-y-6 rounded-xl border border-[#35483B]/15 bg-white p-6 shadow-sm"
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
            <label className={labelStyle}>Assigned Employee</label>
            <input
              {...register("employee")}
              placeholder="Enter employee name"
              className={fieldStyle}
            />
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
            className="w-full rounded-md bg-[#35483B] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#29392E]"
          >
            Create Task
          </button>

          {submitted && (
            <p className="rounded-md bg-[#E7EFE5] p-3 text-center text-sm font-medium text-[#35483B]">
              Task validated and submitted successfully!
            </p>
          )}
        </form>
      </div>
    </main>
  );
}
