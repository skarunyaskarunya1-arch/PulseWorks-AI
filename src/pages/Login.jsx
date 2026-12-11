import { Link, useNavigate } from "react-router-dom";
import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { ShieldCheck } from "lucide-react";
import { apiRequest, storeSession } from "@/lib/api";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    setMessage("");
    setLoading(true);
    try {
      const session = await apiRequest("/api/auth/login", { method: "POST", body: JSON.stringify({ email, password }) });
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
            <CardTitle className="text-2xl text-[#292B26]">Welcome back</CardTitle>
            <CardDescription>Sign in to access your secure workspace.</CardDescription>
          </CardHeader>

          <CardContent>
            <form onSubmit={handleLogin} className="space-y-5">
              <div className="space-y-2">
                <Label htmlFor="email">Email address</Label>
                <Input id="email" type="email" placeholder="you@example.com" value={email} onChange={(e) => setEmail(e.target.value)} required />
              </div>

              <div className="space-y-2">
                <Label htmlFor="password">Password</Label>
                <Input id="password" type="password" placeholder="Enter your password" value={password} onChange={(e) => setPassword(e.target.value)} required />
              </div>

              <Button type="submit" disabled={loading} className="w-full bg-[#DE7272] hover:bg-[#29392E] text-white">
                {loading ? "Signing in..." : "Sign in"}
              </Button>

              {message && <p className="mt-4 rounded-md bg-[#B4E4D6] p-3 text-center text-sm font-medium text-[#292B26]">{message}</p>}
            </form>

            <p className="text-center text-sm text-[#666] mt-6">
              Don't have an account? <Link to="/register" className="text-[#DE7272] font-semibold">Create account</Link>
            </p>
          </CardContent>
        </Card>
      </div>
    </main>
  );
}