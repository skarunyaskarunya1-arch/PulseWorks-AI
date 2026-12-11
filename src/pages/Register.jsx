import { Link, useNavigate } from "react-router-dom";
import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { ShieldCheck } from "lucide-react";
import { apiRequest, storeSession } from "@/lib/api";

const passwordRules = [
  ["At least 8 characters", (p) => p.length >= 8],
  ["One uppercase letter", (p) => /[A-Z]/.test(p)],
  ["One lowercase letter", (p) => /[a-z]/.test(p)],
  ["One number", (p) => /\d/.test(p)],
  ["One symbol", (p) => /[^A-Za-z0-9]/.test(p)],
];

export default function Register() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleRegister = async (e) => {
    e.preventDefault();
    setMessage("");
    if (!passwordRules.every(([, test]) => test(password))) return setMessage("Please meet all the password rules.");
    if (password !== confirmPassword) return setMessage("Passwords do not match.");
    setLoading(true);
    try {
      const session = await apiRequest("/api/auth/register", { method: "POST", body: JSON.stringify({ fullName: name, email, password }) });
      storeSession(session);
      navigate("/dashboard", { replace: true });
    } catch (error) {
      setMessage(error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-[#FFF6F0] flex items-center justify-center px-5 py-12">
      <div className="w-full max-w-md">
        <Link to="/" className="flex justify-center items-center gap-2 mb-8">
          <ShieldCheck className="text-[#DE7272]" size={30} />
          <span className="text-2xl font-bold text-[#DE7272]">PulseWorks AI</span>
        </Link>

        <Card className="border-[#DE7272]/15 shadow-sm rounded-xl">
          <CardHeader className="space-y-2">
            <CardTitle className="text-2xl text-[#292B26]">Create your account</CardTitle>
            <CardDescription>Join PulseWorks AI and manage your secure workspace.</CardDescription>
          </CardHeader>

          <CardContent>
            <form onSubmit={handleRegister} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="name">Full name</Label>
                <Input id="name" placeholder="Enter your full name" value={name} onChange={(e) => setName(e.target.value)} required />
              </div>

              <div className="space-y-2">
                <Label htmlFor="email">Email address</Label>
                <Input id="email" type="email" placeholder="you@example.com" value={email} onChange={(e) => setEmail(e.target.value)} required />
              </div>

              <div className="space-y-2">
                <Label htmlFor="password">Password</Label>
                <Input id="password" type="password" placeholder="Create a strong password" value={password} onChange={(e) => setPassword(e.target.value)} required />
                <ul className="text-xs">
                  {passwordRules.map(([label, test]) => (
                    <li key={label} className={test(password) ? "text-green-700" : "text-[#777]"}>
                      {test(password) ? "✓" : "○"} {label}
                    </li>
                  ))}
                </ul>
              </div>

              <div className="space-y-2">
                <Label htmlFor="confirmPassword">Confirm password</Label>
                <Input id="confirmPassword" type="password" placeholder="Re-enter your password" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} required />
              </div>

              <Button type="submit" disabled={loading} className="w-full bg-[#DE7272] hover:bg-[#29392E] text-white">
                {loading ? "Creating..." : "Create account"}
              </Button>

              {message && <p className="mt-4 rounded-md bg-[#B4E4D6] p-3 text-center text-sm font-medium text-[#292B26]">{message}</p>}
            </form>

            <p className="text-center text-sm text-[#666] mt-6">
              Already have an account? <Link to="/login" className="text-[#DE7272] font-semibold">Sign in</Link>
            </p>
          </CardContent>
        </Card>
      </div>
    </main>
  );
}