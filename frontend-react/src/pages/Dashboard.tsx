import { useEffect, useState, useCallback } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  BookOpen,
  Users,
  Truck,
  Tag,
  Banknote,
  Percent,
  PieChart,
  Ruler,
  ScrollText,
  Plus,
  ArrowUpRight,
  AlertTriangle,
  History,
  RotateCw,
} from "lucide-react";
import { useAuth } from "../auth/AuthContext";
import { useCompany } from "../auth/CompanyContext";
import { api, envelopeResult } from "../lib/api";
import { fmtDateTime } from "../lib/format";
import { Spinner, Button } from "../components/ui";

interface Summary {
  chart_of_accounts: { total_ledgers: number; inactive_ledgers: number; missing_grouping: number; groups: number };
  customers: { total: number; missing_gstin: number; overdue: number; receivable_total: number; with_credit_limit: number };
  vendors: { total: number; missing_gstin: number; payable: number; payable_total: number };
  products: { total: number; inactive: number; gst_missing: number; low_stock: number };
  bank_cash: { bank_accounts: number; cash_accounts: number; reconciliation_pending: number; reconciliation_status: string };
  gst_setup: { rates: number; hsn_codes: number; configured: boolean; status: string };
  cost_centers: { total: number; departments: number; projects: number; branches: number };
  units: { total: number };
  vouchers: { draft: number; posted: number };
  recent_activity: { entity: string; entityName: string; action: string; actor: string | null; createdDate: string | null }[];
}

/** Masters landing page — tile + list hybrid per spec 4.1 with master-data
 *  health indicators and quick actions. */
export function Dashboard() {
  const { user, can } = useAuth();
  const { companyId } = useCompany();
  const nav = useNavigate();
  const [s, setS] = useState<Summary | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchSummary = useCallback(() => {
    setLoading(true);
    setLoadError(null);
    api.get("/dashboard/summary").then((r) => {
      const data = envelopeResult<Summary>(r);
      if (data) {
        setLoadError(null);
        setS(data);
      } else {
        setLoadError(r.data?.message || r.data?.detail || "Could not load dashboard");
        setS(null);
      }
      setLoading(false);
    });
  }, []);

  useEffect(() => {
    fetchSummary();
  }, [fetchSummary, companyId]);

  if (loading && !s) return <Spinner />;
  if (!s && loadError) {
    return (
      <div className="p-8 max-w-lg">
        <div className="flex items-start gap-3 text-destructive">
          <AlertTriangle className="h-5 w-5 mt-0.5 shrink-0" />
          <div>
            <div className="font-semibold">Dashboard failed to load</div>
            <div className="text-sm text-muted-foreground mt-1">{loadError}</div>
            <Button variant="outline" size="sm" className="mt-4" onClick={fetchSummary}>
              <RotateCw className="h-4 w-4 mr-1.5" />
              Retry
            </Button>
          </div>
        </div>
      </div>
    );
  }
  if (!s) return <Spinner />;

  type Tile = {
    perm: string;
    to: string;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
    big: number;
    unit: string;
    facts: { v: number; l: string; warn: boolean }[];
    note?: string;
    noteWarn?: boolean;
    action: string;
    actionState: Record<string, unknown>;
  };

  const tiles: Tile[] = [
    {
      perm: "LEDGER",
      to: "/app/ledgers",
      label: "Chart of Accounts",
      icon: BookOpen,
      big: s.chart_of_accounts.total_ledgers,
      unit: "ledgers",
      facts: [
        { v: s.chart_of_accounts.inactive_ledgers, l: "inactive", warn: false },
        { v: s.chart_of_accounts.missing_grouping, l: "missing grouping", warn: true },
      ],
      action: "+ New Ledger",
      actionState: { openNew: true },
    },
    {
      perm: "CUSTOMER",
      to: "/app/customers",
      label: "Customers",
      icon: Users,
      big: s.customers.total,
      unit: "customers",
      facts: [
        { v: s.customers.overdue, l: "overdue", warn: true },
        { v: s.customers.missing_gstin, l: "missing GSTIN", warn: true },
      ],
      action: "+ New Customer",
      actionState: { openNew: true },
    },
    {
      perm: "VENDOR",
      to: "/app/vendors",
      label: "Vendors",
      icon: Truck,
      big: s.vendors.total,
      unit: "vendors",
      facts: [
        { v: s.vendors.payable, l: "with payables", warn: true },
        { v: s.vendors.missing_gstin, l: "missing GST details", warn: true },
      ],
      action: "+ New Vendor",
      actionState: { openNew: true },
    },
    {
      perm: "ITEMS",
      to: "/app/products",
      label: "Products / Services",
      icon: Tag,
      big: s.products.total,
      unit: "items",
      facts: [
        { v: s.products.gst_missing, l: "GST missing", warn: true },
        { v: s.products.inactive, l: "inactive", warn: false },
        { v: s.products.low_stock, l: "low stock", warn: true },
      ],
      action: "+ New Item",
      actionState: { openNew: true },
    },
    {
      perm: "BANK_CASH",
      to: "/app/banks",
      label: "Bank & Cash",
      icon: Banknote,
      big: s.bank_cash.bank_accounts + s.bank_cash.cash_accounts,
      unit: "accounts",
      facts: [
        { v: s.bank_cash.bank_accounts, l: "bank", warn: false },
        { v: s.bank_cash.cash_accounts, l: "cash", warn: false },
      ],
      note: `Reconciliation: ${s.bank_cash.reconciliation_status}`,
      noteWarn: s.bank_cash.reconciliation_pending > 0,
      action: "+ New Bank",
      actionState: { openNew: true },
    },
    {
      perm: "GST_SETUP",
      to: "/app/gst",
      label: "GST Setup",
      icon: Percent,
      big: s.gst_setup.rates,
      unit: "GST rates",
      facts: [{ v: s.gst_setup.hsn_codes, l: "HSN/SAC records", warn: false }],
      note: `Setup: ${s.gst_setup.status}`,
      noteWarn: !s.gst_setup.configured,
      action: "Configure",
      actionState: {},
    },
    {
      perm: "COST_CENTER",
      to: "/app/cost-centers",
      label: "Cost Centers",
      icon: PieChart,
      big: s.cost_centers.total,
      unit: "dimensions",
      facts: [
        { v: s.cost_centers.departments, l: "departments", warn: false },
        { v: s.cost_centers.projects, l: "projects", warn: false },
        { v: s.cost_centers.branches, l: "branches", warn: false },
      ],
      action: "+ New Cost Center",
      actionState: { openNew: true },
    },
    {
      perm: "UNITS",
      to: "/app/units",
      label: "Units",
      icon: Ruler,
      big: s.units.total,
      unit: "units of measure",
      facts: [],
      action: "Manage",
      actionState: {},
    },
    {
      perm: "VOUCHER",
      to: "/app/journal",
      label: "Journal Vouchers",
      icon: ScrollText,
      big: s.vouchers.posted,
      unit: "posted",
      facts: [{ v: s.vouchers.draft, l: "drafts pending", warn: s.vouchers.draft > 0 }],
      action: "+ New Entry",
      actionState: { openNew: true },
    },
  ].filter((t) => can(t.perm, "view"));

  return (
    <div className="px-6 py-5 lg:px-8 max-w-[1440px] mx-auto">
      <div className="pb-4 mb-5 ledger-rule">
        <div className="eyebrow">Masters overview</div>
        <h1 className="text-[22px] font-semibold tracking-tight mt-1">
          Good day, {user?.first_name || user?.user_name}
        </h1>
        <p className="text-[13px] text-muted-foreground mt-0.5">
          Master-data health at a glance. Press <span className="mono">Ctrl+K</span> to search anything.
        </p>
      </div>

      <div className="grid lg:grid-cols-[1fr_320px] gap-5 items-start">
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
          {tiles.map((t) => (
            <div key={t.to} className="card-panel p-5 flex flex-col gap-3 hover:border-[var(--teal)] transition-colors group fade-up">
              <div className="flex items-center justify-between">
                <span
                  className="h-10 w-10 rounded-md grid place-items-center"
                  style={{ background: "var(--teal-soft)", color: "var(--teal)" }}
                >
                  <t.icon className="h-5 w-5" />
                </span>
                <Link to={t.to} className="text-muted-foreground group-hover:text-[var(--teal)]">
                  <ArrowUpRight className="h-4 w-4" />
                </Link>
              </div>
              <div>
                <div className="text-[13px] font-semibold">{t.label}</div>
                <div className="flex items-baseline gap-1.5 mt-0.5">
                  <span className="fig text-[28px] leading-none">{t.big}</span>
                  <span className="text-[11.5px] text-muted-foreground">{t.unit}</span>
                </div>
              </div>
              <div className="flex flex-wrap gap-x-3 gap-y-1 min-h-[18px]">
                {t.facts.filter((f) => f.v > 0 || !f.warn).map((f) => (
                  <span
                    key={f.l}
                    className={
                      "inline-flex items-center gap-1 text-[11.5px] " +
                      (f.warn && f.v > 0 ? "hint-warning font-medium" : "text-muted-foreground")
                    }
                  >
                    {f.warn && f.v > 0 && <AlertTriangle className="h-3 w-3" />}
                    {f.v} {f.l}
                  </span>
                ))}
              </div>
              {t.note && (
                <div
                  className={
                    "inline-flex items-center gap-1 text-[11px] -mt-1 " +
                    (t.noteWarn ? "hint-warning font-medium" : "text-muted-foreground")
                  }
                >
                  {t.noteWarn && <AlertTriangle className="h-3 w-3" />}
                  {t.note}
                </div>
              )}
              <button
                onClick={() => nav(t.to, { state: t.actionState })}
                className="mt-auto inline-flex items-center gap-1.5 text-[12.5px] font-semibold rounded-[5px] border border-[var(--teal)]/40 text-[var(--teal)] px-3 py-1.5 hover:bg-[var(--teal-soft)] transition-colors w-fit"
              >
                {t.action.startsWith("+") && <Plus className="h-3.5 w-3.5" />}
                {t.action.replace("+ ", "")}
              </button>
            </div>
          ))}
        </div>

        <div className="card-panel p-5">
          <div className="flex items-center gap-2 pb-3 ledger-rule">
            <History className="h-4 w-4" style={{ color: "var(--brass)" }} />
            <span className="eyebrow">Recent activity</span>
          </div>
          <ul className="divide-y divide-border/70">
            {s.recent_activity.length === 0 && (
              <li className="py-6 text-center text-sm text-muted-foreground">No activity yet.</li>
            )}
            {s.recent_activity.map((a, i) => (
              <li key={i} className="py-2.5">
                <div className="text-[13px]">
                  <span className="font-medium">{a.entityName || a.entity}</span>{" "}
                  <span className="text-muted-foreground lowercase">{a.action.toLowerCase()}d</span>
                </div>
                <div className="text-[11px] text-muted-foreground mono mt-0.5">
                  {a.entity} · {fmtDateTime(a.createdDate)}
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
