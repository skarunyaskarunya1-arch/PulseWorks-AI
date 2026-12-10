import { useEffect, useRef, useState } from "react";
import { FolderKanban, ImagePlus, Plus, Trash2, X } from "lucide-react";
import { apiRequest, apiUrl } from "@/lib/api";
import { connectWorkspaceSocket } from "@/lib/socket";

const blankProject = { name: "", description: "", status: "Planning", color: "#DE7272", memberIds: [] };

export default function Projects() {
  const manager = localStorage.getItem("pulseworks_role") === "manager";
  const coverInputRef = useRef(null);
  const [projects, setProjects] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [form, setForm] = useState(blankProject);
  const [isCreating, setIsCreating] = useState(false);
  const [coverFile, setCoverFile] = useState(null);
  const [status, setStatus] = useState("");
  const [busy, setBusy] = useState(false);
  const [editingMembers, setEditingMembers] = useState(null);

  useEffect(() => {
    if (apiUrl) { apiRequest("/api/projects").then(setProjects).catch((error) => setStatus(error.message)); apiRequest("/api/users").then((users) => setEmployees(users.filter((user) => user.role !== "manager"))).catch(() => undefined); }
    return connectWorkspaceSocket(() => undefined, (changedProject) => setProjects((items) => items.some((item) => item._id === changedProject?._id) ? items.map((item) => item._id === changedProject._id ? changedProject : item) : [changedProject, ...items]));
  }, []);

  const updateField = (event) => setForm((current) => ({ ...current, [event.target.name]: event.target.value }));

  const createProject = async (event) => {
    event.preventDefault();
    setBusy(true);
    setStatus("");
    try {
      const project = await apiRequest("/api/projects", { method: "POST", body: JSON.stringify(form) });
      let savedProject = project;
      if (coverFile) {
        const data = new FormData();
        data.append("cover", coverFile);
        savedProject = await apiRequest(`/api/projects/${project._id}/cover`, { method: "PUT", body: data });
      }
      setProjects((current) => current.some((item) => item._id === savedProject._id) ? current.map((item) => item._id === savedProject._id ? savedProject : item) : [savedProject, ...current]);
      setForm(blankProject);
      setCoverFile(null);
      setIsCreating(false);
      setStatus("Project created and saved to MongoDB Atlas.");
    } catch (error) {
      setStatus(error.message || "Project creation failed.");
    } finally {
      setBusy(false);
    }
  };

  const deleteProject = async (projectId) => {
    if (!window.confirm("Delete this project?")) return;
    try {
      await apiRequest(`/api/projects/${projectId}`, { method: "DELETE" });
      setProjects((current) => current.filter((project) => project._id !== projectId));
    } catch (error) {
      setStatus(error.message || "Project deletion failed.");
    }
  };

  const toggleMember = (id) => setForm((current) => ({ ...current, memberIds: current.memberIds.includes(id) ? current.memberIds.filter((memberId) => memberId !== id) : [...current.memberIds, id] }));
  const toggleProjectMember = (id) => setEditingMembers((current) => ({ ...current, memberIds: current.memberIds.includes(id) ? current.memberIds.filter((memberId) => memberId !== id) : [...current.memberIds, id] }));
  const saveMembers = async (projectId) => { try { const saved = await apiRequest(`/api/projects/${projectId}`, { method: "PUT", body: JSON.stringify({ memberIds: editingMembers.memberIds }) }); setProjects((items) => items.map((item) => item._id === saved._id ? saved : item)); setEditingMembers(null); setStatus("Project team updated."); } catch (error) { setStatus(error.message); } };

  return <section className="mx-auto max-w-5xl">
    <div className="mb-8 flex flex-wrap items-end justify-between gap-4"><div><p className="text-sm font-semibold uppercase tracking-[0.18em] text-[#DE7272]">Portfolio</p><h1 className="mt-2 text-3xl font-bold">Projects</h1><p className="mt-2 text-[#77776E]">{manager ? "Create initiatives, allot team members, and organize project work." : "Projects and workspaces assigned to you."}</p></div>{manager && <button onClick={() => setIsCreating((value) => !value)} className="inline-flex items-center gap-2 rounded-lg bg-[#DE7272] px-4 py-2.5 text-sm font-semibold text-white">{isCreating ? <X size={16} /> : <Plus size={16} />}{isCreating ? "Close" : "New project"}</button>}</div>
    {isCreating && <form onSubmit={createProject} className="mb-6 rounded-2xl border border-[#DE7272]/20 bg-white p-6 shadow-sm"><div className="mb-5 flex items-center justify-between"><div><h2 className="text-xl font-bold">Create project</h2><p className="mt-1 text-sm text-[#77776E]">Create the workspace, then allot employees before assigning tasks.</p></div></div><div className="grid gap-4 sm:grid-cols-2"><label className="text-sm font-semibold">Project name<input name="name" value={form.name} onChange={updateField} required minLength={2} className="mt-2 w-full rounded-lg border border-[#292B26]/15 px-3 py-2.5 font-normal outline-none focus:border-[#DE7272]" placeholder="Website relaunch" /></label><label className="text-sm font-semibold">Status<select name="status" value={form.status} onChange={updateField} className="mt-2 w-full rounded-lg border border-[#292B26]/15 px-3 py-2.5 font-normal"><option>Planning</option><option>Active</option><option>Completed</option></select></label></div><label className="mt-4 block text-sm font-semibold">Description<textarea name="description" value={form.description} onChange={updateField} rows={3} className="mt-2 w-full rounded-lg border border-[#292B26]/15 px-3 py-2.5 font-normal outline-none focus:border-[#DE7272]" placeholder="What is this project about?" /></label><div className="mt-4 rounded-xl bg-[#F8F8F4] p-4"><p className="text-sm font-semibold">Allot team members</p><div className="mt-3 grid gap-2 sm:grid-cols-2">{employees.map((employee) => <label key={employee._id} className="flex items-center gap-2 rounded-lg bg-white px-3 py-2 text-sm"><input type="checkbox" checked={form.memberIds.includes(employee._id)} onChange={() => toggleMember(employee._id)} />{employee.fullName} <span className="text-xs text-[#999]">{employee.email}</span></label>)}{employees.length === 0 && <p className="text-xs text-[#77776E]">Register employees first to allot them.</p>}</div></div><div className="mt-4 flex flex-wrap items-center gap-3"><input ref={coverInputRef} type="file" accept="image/jpeg,image/png,image/webp" onChange={(event) => setCoverFile(event.target.files?.[0] || null)} className="hidden" /><button type="button" onClick={() => coverInputRef.current?.click()} className="inline-flex items-center gap-2 rounded-lg border border-[#292B26]/15 px-4 py-2.5 text-sm font-semibold hover:bg-[#FFF6A9]"><ImagePlus size={16} />{coverFile ? coverFile.name : "Add cover image"}</button><button disabled={busy || !apiUrl} className="rounded-lg bg-[#292B26] px-4 py-2.5 text-sm font-semibold text-white disabled:opacity-50">{busy ? "Saving..." : "Create project"}</button></div></form>}
    {status && <p className="mb-5 rounded-lg bg-[#B4E4D6] px-4 py-3 text-sm font-medium">{status}</p>}
    {!apiUrl && <div className="rounded-lg bg-[#FFF6A9] p-4 text-sm">Set <code>VITE_API_URL</code> and restart the frontend to manage Atlas-backed projects.</div>}
    {projects.length === 0 ? <div className="rounded-2xl border border-dashed border-[#DE7272]/40 bg-white p-12 text-center"><FolderKanban size={42} className="mx-auto text-[#DE7272]" /><h2 className="mt-4 text-xl font-bold">No projects yet</h2><p className="mx-auto mt-2 max-w-md text-sm text-[#77776E]">{manager ? "Create your first project to see it here." : "Projects allotted to you will appear here."}</p></div> : <div className="grid gap-5 md:grid-cols-2">{projects.map((project) => <article key={project._id} className="overflow-hidden rounded-2xl border border-[#292B26]/10 bg-white shadow-sm">{project.coverUrl ? <img src={project.coverUrl} alt="" className="h-36 w-full object-cover" /> : <div className="h-3 w-full" style={{ backgroundColor: project.color || "#DE7272" }} />}<div className="p-5"><div className="flex items-start justify-between gap-3"><div><h2 className="text-lg font-bold">{project.name}</h2><span className="mt-2 inline-block rounded-full bg-[#FFF6A9] px-2.5 py-1 text-xs font-semibold">{project.status}</span></div>{manager && <button onClick={() => deleteProject(project._id)} aria-label={`Delete ${project.name}`} className="text-[#999] hover:text-[#DE7272]"><Trash2 size={17} /></button>}</div>{project.description && <p className="mt-4 text-sm leading-6 text-[#77776E]">{project.description}</p>}<div className="mt-4 border-t border-[#292B26]/10 pt-4"><div className="flex items-center justify-between"><p className="text-xs font-semibold uppercase tracking-wide text-[#77776E]">Team · {project.members?.length || 0}</p>{manager && <button onClick={() => setEditingMembers({ id: project._id, memberIds: project.members?.map((member) => member._id) || [] })} className="text-xs font-semibold text-[#DE7272]">Manage team</button>}</div><p className="mt-2 text-sm text-[#55564f]">{project.members?.map((member) => member.fullName).join(", ") || "No members allotted yet"}</p>{editingMembers?.id === project._id && <div className="mt-3 rounded-xl bg-[#F8F8F4] p-3"><div className="space-y-2">{employees.map((employee) => <label key={employee._id} className="flex items-center gap-2 text-xs"><input type="checkbox" checked={editingMembers.memberIds.includes(employee._id)} onChange={() => toggleProjectMember(employee._id)} />{employee.fullName} <span className="text-[#999]">{employee.email}</span></label>)}</div><div className="mt-3 flex gap-2"><button onClick={() => saveMembers(project._id)} className="rounded-lg bg-[#292B26] px-3 py-2 text-xs font-semibold text-white">Save team</button><button onClick={() => setEditingMembers(null)} className="rounded-lg border px-3 py-2 text-xs">Cancel</button></div></div>}</div><p className="mt-4 text-xs text-[#999]">Saved in MongoDB Atlas</p></div></article>)}</div>}
  </section>;
}
