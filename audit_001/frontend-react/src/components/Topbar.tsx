import { useState, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { LogOut } from "lucide-react";
import { useAuth } from "../auth/AuthContext";
import { api, envelopeResult } from "../lib/api";
import { GlobalSearch } from "./GlobalSearch";

export function Topbar({ title }: { title: string }) {
  const { user, logout, can } = useAuth();
  const nav = useNavigate();
  const [open, setOpen] = useState(false);
  const [companyName, setCompanyName] = useState<string | null>(null);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onDoc = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", onDoc);
    return () => document.removeEventListener("mousedown", onDoc);
  }, []);

  useEffect(() => {
    if (!can("COMPANY", "view")) return;
    api.get("/companies").then((r) => {
      const list = envelopeResult<any[]>(r) || [];
      const def = list.find((c) => c.is_default === "Y") || list[0];
      if (def) setCompanyName(def.company_name);
    });
  }, [can]);

  const initials = `${user?.first_name?.[0] ?? ""}${user?.last_name?.[0] ?? ""}` || "U";

  return (
    <header className="h-[60px] sticky top-0 z-30 flex items-center justify-between gap-4 px-6 lg:px-8 bg-background/85 backdrop-blur border-b border-border">
      <div className="min-w-0">
        <div className="text-[11px] uppercase tracking-[0.14em] text-muted-foreground leading-none">
          {companyName || "ImmBiz Books"}
        </div>
        <div className="text-[15px] font-semibold tracking-tight truncate">{title}</div>
      </div>

      <div className="flex items-center gap-3">
        <GlobalSearch />
        <div className="hidden sm:flex items-center gap-2 rounded-[5px] border border-border bg-card px-2.5 py-1.5 text-xs text-muted-foreground">
          <span className="h-1.5 w-1.5 rounded-full" style={{ background: "var(--teal)" }} />
          FY 2026–27
        </div>
        <div className="relative" ref={ref}>
          <button
            onClick={() => setOpen((o) => !o)}
            className="flex items-center gap-2.5 rounded-full pl-1 pr-2.5 py-1 hover:bg-muted transition-colors outline-none"
          >
            <span
              className="h-8 w-8 rounded-full grid place-items-center text-white text-xs font-semibold"
              style={{ background: "var(--ink-3)" }}
            >
              {initials}
            </span>
            <span className="hidden lg:block text-left leading-tight">
              <span className="block text-[13px] font-medium">
                {user?.first_name} {user?.last_name}
              </span>
              <span className="block text-[11px] text-muted-foreground">{user?.user_email}</span>
            </span>
          </button>
          {open && (
            <div className="absolute right-0 mt-2 w-52 rounded-md border bg-popover text-popover-foreground shadow-lg p-1">
              <div className="px-2 py-1.5 text-xs text-muted-foreground truncate">{user?.user_email}</div>
              <div className="my-1 h-px bg-muted" />
              <button
                className="w-full flex items-center gap-2 rounded-sm px-2 py-1.5 text-sm text-destructive hover:bg-accent"
                onClick={async () => {
                  await logout();
                  nav("/login");
                }}
              >
                <LogOut className="h-4 w-4" />
                Sign out
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
