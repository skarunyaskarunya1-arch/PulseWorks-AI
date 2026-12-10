import { useEffect, useRef, useState } from "react";
import { Bell, ImagePlus, LockKeyhole, Trash2 } from "lucide-react";
import { apiRequest, apiUrl } from "@/lib/api";

export default function Settings() {
  const inputRef = useRef(null);
  const fallbackEmail = localStorage.getItem("pulseworks_demo_email") || "demo@pulseworks.ai";
  const [user, setUser] = useState({ email: fallbackEmail });
  const [status, setStatus] = useState("");
  const [busy, setBusy] = useState(false);
  const [passwords, setPasswords] = useState({ currentPassword: "", newPassword: "", confirmPassword: "" });
  const [passwordStatus, setPasswordStatus] = useState("");

  useEffect(() => {
    if (apiUrl && localStorage.getItem("pulseworks_token")) {
      apiRequest("/api/auth/me").then(({ user: currentUser }) => setUser(currentUser)).catch(() => undefined);
    }
  }, []);

  const uploadAvatar = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    setBusy(true);
    setStatus("");
    const formData = new FormData();
    formData.append("avatar", file);
    try {
      const response = await apiRequest("/api/users/me/avatar", { method: "PUT", body: formData });
      setUser(response.user);
      setStatus("Profile image uploaded successfully.");
    } catch (error) {
      setStatus(error.message || "Profile image upload failed.");
    } finally {
      setBusy(false);
      event.target.value = "";
    }
  };

  const removeAvatar = async () => {
    setBusy(true);
    try {
      const response = await apiRequest("/api/users/me/avatar", { method: "DELETE" });
      setUser(response.user);
      setStatus("Profile image removed.");
    } catch (error) {
      setStatus(error.message || "Profile image removal failed.");
    } finally {
      setBusy(false);
    }
  };

  const changePassword = async (event) => {
    event.preventDefault();
    setPasswordStatus("");
    if (passwords.newPassword !== passwords.confirmPassword) { setPasswordStatus("New passwords do not match."); return; }
    try { const result = await apiRequest("/api/auth/password", { method: "PUT", body: JSON.stringify({ currentPassword: passwords.currentPassword, newPassword: passwords.newPassword }) }); setPasswordStatus(result.message); setPasswords({ currentPassword: "", newPassword: "", confirmPassword: "" }); }
    catch (error) { setPasswordStatus(error.message || "Password change failed."); }
  };

  const initials = (user.fullName || user.email || "PW").slice(0, 2).toUpperCase();
  const cards = [
    [Bell, "Notifications", "Workspace updates", "Notification preferences will be connected with the backend later."],
    [LockKeyhole, "Security", "JWT authentication", "Passwords are hashed and sessions use expiring tokens when Atlas is connected."],
  ];

  return <section className="mx-auto max-w-5xl">
    <div className="mb-8"><p className="text-sm font-semibold uppercase tracking-[0.18em] text-[#DE7272]">Workspace preferences</p><h1 className="mt-2 text-3xl font-bold">Settings</h1><p className="mt-2 text-[#77776E]">Manage your workspace profile and preferences.</p></div>
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-5 rounded-2xl border border-[#292B26]/10 bg-white p-5 shadow-sm">
        <div className="relative flex h-16 w-16 items-center justify-center overflow-hidden rounded-full bg-[#B4E4D6] text-lg font-bold text-[#292B26]">{user.avatarUrl ? <img src={user.avatarUrl} alt="Profile" className="h-full w-full object-cover" /> : initials}</div>
        <div className="min-w-[220px] flex-1"><p className="font-semibold">Profile</p><p className="mt-1 text-sm font-medium">{user.fullName || user.email}</p><p className="mt-1 text-sm text-[#77776E]">JPG, PNG, or WEBP up to 2 MB. Images are stored in Cloudinary.</p></div>
        <div className="flex gap-2"><input ref={inputRef} type="file" accept="image/jpeg,image/png,image/webp" onChange={uploadAvatar} className="hidden" /><button disabled={busy || !apiUrl} onClick={() => inputRef.current?.click()} className="inline-flex items-center gap-2 rounded-lg bg-[#DE7272] px-4 py-2.5 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:opacity-50"><ImagePlus size={16} />{busy ? "Uploading..." : "Upload image"}</button>{user.avatarUrl && <button disabled={busy} onClick={removeAvatar} className="inline-flex items-center gap-2 rounded-lg border border-[#292B26]/15 px-4 py-2.5 text-sm font-semibold hover:bg-[#FFF6A9] disabled:opacity-50"><Trash2 size={16} />Remove</button>}</div>
      </div>
      {status && <p className="rounded-lg bg-[#B4E4D6] px-4 py-3 text-sm font-medium">{status}</p>}
      <form onSubmit={changePassword} className="rounded-2xl border border-[#292B26]/10 bg-white p-5 shadow-sm"><div className="flex items-start gap-4"><span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#FFF6A9]"><LockKeyhole size={18} /></span><div><p className="font-semibold">Change password</p><p className="mt-1 text-sm text-[#77776E]">Use at least 8 characters and keep it unique.</p></div></div><div className="mt-5 grid gap-3 sm:grid-cols-3">{[["currentPassword", "Current password"], ["newPassword", "New password"], ["confirmPassword", "Confirm new password"]].map(([name, label]) => <label key={name} className="text-sm font-semibold">{label}<input required minLength={8} type="password" value={passwords[name]} onChange={(event) => setPasswords({ ...passwords, [name]: event.target.value })} className="mt-2 w-full rounded-lg border border-[#292B26]/15 px-3 py-2.5 text-sm font-normal outline-none focus:border-[#DE7272]" /></label>)}</div><button disabled={!apiUrl} className="mt-4 rounded-lg bg-[#292B26] px-4 py-2.5 text-sm font-semibold text-white disabled:opacity-50">Change password</button>{passwordStatus && <p className="mt-3 rounded-lg bg-[#B4E4D6] px-3 py-2 text-sm">{passwordStatus}</p>}</form>
      {!apiUrl && <p className="rounded-lg bg-[#FFF6A9] px-4 py-3 text-sm">Set <code>VITE_API_URL</code> and restart the frontend to enable Cloudinary uploads.</p>}
      {cards.map(([Icon, title, value, description]) => <div key={title} className="flex items-start gap-4 rounded-2xl border border-[#292B26]/10 bg-white p-5 shadow-sm"><span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#FFF6A9]"><Icon size={18} /></span><div><p className="font-semibold">{title}</p><p className="mt-1 text-sm font-medium">{value}</p><p className="mt-1 text-sm text-[#77776E]">{description}</p></div></div>)}
    </div>
  </section>;
}
