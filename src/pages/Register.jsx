
import { Link, useNavigate } from "react-router-dom";
import { useState } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { ShieldCheck } from "lucide-react";
import { apiRequest, apiUrl, storeSession } from "@/lib/api";

export default function Register() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [message, setMessage] = useState("");
  const navigate = useNavigate();
  const handleRegister = async (e) => {
    e.preventDefault();

    if (password !== confirmPassword) {
      alert("Passwords do not match!");
      return;
    }

    setMessage("");
    if (apiUrl) {
      try {
        const session = await apiRequest("/api/auth/register", { method: "POST", body: JSON.stringify({ fullName: name, email, password }) });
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
              Create your account
            </CardTitle>
            <CardDescription>
              Join PulseWorks AI and manage your secure workspace.
            </CardDescription>
          </CardHeader>

          <CardContent>
            <form onSubmit={handleRegister} className="space-y-4">

              <div className="space-y-2">
                <Label htmlFor="name">Full name</Label>
                <Input
                  id="name"
                  placeholder="Enter your full name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                />
              </div>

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
                <Label htmlFor="password">Password</Label>
                <Input
                  id="password"
                  type="password"
                  placeholder="Create a password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="confirmPassword">Confirm password</Label>
                <Input
                  id="confirmPassword"
                  type="password"
                  placeholder="Re-enter your password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  required
                />
              </div>

              <Button
                type="submit"
                className="w-full bg-[#DE7272] hover:bg-[#29392E] text-white"
              >
                Create account
              </Button>
                <p className="text-center text-xs text-[#777]">Demo registration only — account data is not sent to a server yet.</p>
                {message && (
                    <p className="mt-4 rounded-md bg-[#B4E4D6] p-3 text-center text-sm font-medium text-[#DE7272]">
                        {message}
                    </p>
                )}
            </form>

            <p className="text-center text-sm text-[#666] mt-6">
              Already have an account?{" "}
              <Link to="/login" className="text-[#DE7272] font-semibold">
                Sign in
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
