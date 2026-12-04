
import { Link, useNavigate } from "react-router-dom";
import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { ShieldCheck } from "lucide-react";
import { apiRequest, apiUrl, storeSession } from "@/lib/api";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const navigate = useNavigate();
  const handleLogin = async (e) => {
    e.preventDefault();
    setMessage("");
    if (apiUrl) {
      try {
        const session = await apiRequest("/api/auth/login", { method: "POST", body: JSON.stringify({ email, password }) });
        storeSession(session);
        navigate("/dashboard", { replace: true });
        return;
      } catch (error) {
        if (error.status) { setMessage(error.message); return; }
      }
    }
    storeSession({ user: { email } });
    navigate("/dashboard", { replace: true });
  };

  return (
    <main className="min-h-screen bg-[#FFF6F0] flex items-center justify-center px-5 py-12">
      <div className="w-full max-w-md">

        <Link to="/" className="flex justify-center items-center gap-2 mb-8">
          <ShieldCheck className="text-[#DE7272]" size={30} />
          <span className="text-2xl font-bold text-[#DE7272]">
            PulseWorks AI
          </span>
        </Link>

        <Card className="border-[#DE7272]/15 shadow-sm rounded-xl">
          <CardHeader className="space-y-2">
            <CardTitle className="text-2xl text-[#292B26]">
              Welcome back
            </CardTitle>
            <CardDescription>
              Sign in to access your secure workspace.
            </CardDescription>
          </CardHeader>

          <CardContent>
            <form onSubmit={handleLogin} className="space-y-5">

              <div className="space-y-2">
                <Label htmlFor="email">Email address</Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>

              <div className="space-y-2">
                <div className="flex justify-between">
                  <Label htmlFor="password">Password</Label>
                  <button type="button" className="text-sm text-[#DE7272]">
                    Forgot password?
                  </button>
                </div>

                <Input
                  id="password"
                  type="password"
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
              </div>

              <Button
                type="submit"
                className="w-full bg-[#DE7272] hover:bg-[#29392E] text-white"
              >
                Sign in
              </Button>
                <p className="text-center text-xs text-[#777]">Demo login only — no real backend authentication is connected yet.</p>
                {message && (
                    <p className="mt-4 rounded-md bg-[#B4E4D6] p-3 text-center text-sm font-medium text-[#DE7272]">
                        {message}
                    </p>
                )}
            </form>

            <p className="text-center text-sm text-[#666] mt-6">
              Don't have an account?{" "}
              <Link to="/register" className="text-[#DE7272] font-semibold">
                Create account
              </Link>
            </p>
          </CardContent>
        </Card>

        <p className="text-center text-xs text-[#777] mt-6">
          Secure enterprise workspace · PulseWorks AI
        </p>
      </div>
    </main>
  );
}
