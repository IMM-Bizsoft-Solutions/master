import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowLeft, BookMarked } from "lucide-react";
import { useAuth } from "../auth/AuthContext";
import { Button, Input, Field } from "../components/ui";

export function Login() {
  const { login } = useAuth();
  const nav = useNavigate();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!username.trim() || !password.trim()) {
      setError("Enter your username and password.");
      return;
    }
    setBusy(true);
    setError("");
    const r = await login(username, password);
    setBusy(false);
    if (!r.ok) {
      setError(r.message);
      return;
    }
    const mustChange = localStorage.getItem("must_change_password") === "Y";
    nav(mustChange ? "/change-password" : "/app/dashboard");
  }

  return (
    <div className="min-h-screen grid place-items-center p-4 relative" style={{ background: "var(--ink)" }}>
      <Link
        to="/"
        className="absolute top-5 left-5 inline-flex items-center gap-1.5 text-[13px] font-medium text-[#B9C1CC] hover:text-white transition-colors"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to home
      </Link>
      <div className="w-full max-w-sm">
        <div className="flex items-center gap-2.5 justify-center mb-6">
          <span className="h-10 w-10 rounded-md grid place-items-center" style={{ background: "var(--teal)" }}>
            <BookMarked className="h-5 w-5 text-white" />
          </span>
          <div className="leading-tight">
            <div className="text-white font-semibold text-lg tracking-tight">ImmBiz Books</div>
            <div className="text-[10px] uppercase tracking-[0.16em] text-[#7C8694]">CAAI Accounting</div>
          </div>
        </div>
        <div className="card-panel p-6">
          <h1 className="text-lg font-semibold">Sign in</h1>
          <p className="text-sm text-muted-foreground mb-5">Use your ImmBiz Books account.</p>
          <form onSubmit={onSubmit} className="space-y-4">
            <Field label="Username">
              <Input value={username} onChange={(e) => setUsername(e.target.value)} autoFocus autoComplete="username" />
            </Field>
            <Field label="Password">
              <Input type="password" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="current-password" />
            </Field>
            {error && <p className="text-sm text-destructive">{error}</p>}
            <Button type="submit" className="w-full" disabled={busy}>
              {busy ? "Signing in…" : "Sign in"}
            </Button>
          </form>
        </div>
        <p className="text-center text-[11px] text-[#7C8694] mt-4">All data stays on this computer.</p>
      </div>
    </div>
  );
}
