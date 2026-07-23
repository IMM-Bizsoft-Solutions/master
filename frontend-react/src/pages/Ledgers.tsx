import { useEffect, useMemo, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { Plus, Download, Upload, GitMerge, Lock, Unlock, Receipt, Settings, Trash2 } from "lucide-react";
import { api, envelopeOk, envelopeMessage, envelopeResult } from "../lib/api";
import { useAuth } from "../auth/AuthContext";
import { useToast } from "../components/toast";
import { money } from "../lib/format";
import { quickGstinHint, type Hint } from "../lib/gst";
import { downloadCSV } from "../lib/csv";
import { useHotkeys } from "../lib/hotkeys";
import { ActivityDrawer } from "../components/ActivityDrawer";
import { ImportDialog } from "../components/ImportDialog";
import {
  Button,
  Checkbox,
  Field,
  Input,
  Select,
  Textarea,
  PageHeader,
  Panel,
  SearchBox,
  TableWrap,
  Th,
  Td,
  EmptyRow,
  Money,
  Badge,
  Modal,
  RowActions,
  Drawer,
  ConfirmDialog,
  Spinner,
  ValidationHint,
} from "../components/ui";

interface Ledger {
  id: string;
  name: string;
  ledger_group_id: string | null;
  category: string | null;
  balance_type: string | null;
  opening_balance: number | null;
  opening_balance_date: string | null;
  description: string | null;
  gstin: string | null;
  gst_type: string | null;
  default_gst_rate: number | null;
  hsn_sac: string | null;
  address: string | null;
  contact_person: string | null;
  email: string | null;
  mobile: string | null;
  credit_limit: number | null;
  payment_terms: string | null;
  default_narration: string | null;
  tags: string | null;
  cost_center_id: string | null;
  is_frozen: string;
  active: string;
  is_system: string;
}
interface Group {
  id: string;
  name: string;
  parent_id: string | null;
  key_group: string | null;
  balance_type: string | null;
}
interface Activity {
  voucherNo: string;
  voucherDate: string;
  voucherType: string;
  debitAmount: number;
  creditAmount: number;
  voucherStatus: string;
}
interface CostCenter {
  id: string;
  name: string;
}
interface CustomFieldDef {
  id: string;
  field_name: string;
  field_label: string;
  field_type: string;
  options: string[] | null;
  is_required: string;
}

const CATEGORIES = ["bank", "cash", "customer", "vendor", "income", "expense", "asset", "liability", "tax"];
const GST_CATEGORIES = new Set(["customer", "vendor", "income", "expense", "tax"]);

interface FormState {
  id: string | null;
  name: string;
  category: string;
  primaryId: string;
  mainId: string;
  groupId: string;
  balance_type: string;
  opening_balance: string;
  opening_balance_date: string;
  description: string;
  gstin: string;
  gst_type: string;
  default_gst_rate: string;
  hsn_sac: string;
  address: string;
  contact_person: string;
  email: string;
  mobile: string;
  credit_limit: string;
  payment_terms: string;
  default_narration: string;
  tags: string;
  cost_center_id: string;
  custom_fields: Record<string, string>;
}

const emptyForm = (): FormState => ({
  id: null,
  name: "",
  category: "",
  primaryId: "",
  mainId: "",
  groupId: "",
  balance_type: "",
  opening_balance: "",
  opening_balance_date: "",
  description: "",
  gstin: "",
  gst_type: "",
  default_gst_rate: "",
  hsn_sac: "",
  address: "",
  contact_person: "",
  email: "",
  mobile: "",
  credit_limit: "",
  payment_terms: "",
  default_narration: "",
  tags: "",
  cost_center_id: "",
  custom_fields: {},
});

export function Ledgers() {
  const { can } = useAuth();
  const { toast } = useToast();
  const loc = useLocation();
  const nav = useNavigate();
  const canWrite = can("LEDGER", "write");
  const canDelete = can("LEDGER", "delete");
  const canViewActivity = can("VOUCHER", "view");

  const [ledgers, setLedgers] = useState<Ledger[]>([]);
  const [groups, setGroups] = useState<Group[]>([]);
  const [costCenters, setCostCenters] = useState<CostCenter[]>([]);
  const [customDefs, setCustomDefs] = useState<CustomFieldDef[]>([]);
  const [gstRates, setGstRates] = useState<{ rate: number }[]>([]);
  const [loading, setLoading] = useState(true);
  const [q, setQ] = useState((loc.state as any)?.search || "");
  const [catFilter, setCatFilter] = useState("ALL");
  const [gstFilter, setGstFilter] = useState("ALL");
  const [statusFilter, setStatusFilter] = useState<"active" | "all">("active");
  const searchRef = useRef<HTMLInputElement>(null);

  const [drawer, setDrawer] = useState(false);
  const [form, setForm] = useState<FormState>(emptyForm());
  const [submitted, setSubmitted] = useState(false);
  const [saving, setSaving] = useState(false);
  const [nameHint, setNameHint] = useState<Hint | null>(null);
  const [gstinHint, setGstinHint] = useState<Hint | null>(null);
  const [groupSuggestion, setGroupSuggestion] = useState<{ id: string; name: string; balance_type: string } | null>(null);

  const [toDelete, setToDelete] = useState<Ledger | null>(null);
  const [activityFor, setActivityFor] = useState<Ledger | null>(null);
  const [activity, setActivity] = useState<Activity[]>([]);
  const [auditFor, setAuditFor] = useState<Ledger | null>(null);
  const [importOpen, setImportOpen] = useState(false);
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [mergeOpen, setMergeOpen] = useState(false);
  const [mergeTarget, setMergeTarget] = useState("");

  async function load() {
    setLoading(true);
    const inc = statusFilter === "all" ? "?include_inactive=true" : "";
    const [lr, gr, cc, cf, rr] = await Promise.all([
      api.get(`/ledgers${inc}`),
      api.get("/ledger-groups"),
      api.get("/cost-centers"),
      api.get("/custom-fields?module=LEDGER"),
      api.get("/gst/rates"),
    ]);
    setLedgers(envelopeResult<Ledger[]>(lr) || []);
    setGroups(envelopeResult<Group[]>(gr) || []);
    setCostCenters(envelopeResult<CostCenter[]>(cc) || []);
    setCustomDefs(envelopeResult<CustomFieldDef[]>(cf) || []);
    setGstRates(envelopeResult<{ rate: number }[]>(rr) || []);
    setLoading(false);
  }
  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [statusFilter]);

  useEffect(() => {
    if ((loc.state as any)?.openNew && canWrite) openNew();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useHotkeys(
    useMemo(
      () => ({
        "ctrl+n": () => canWrite && openNew(),
        "ctrl+s": () => drawer && save(false),
      }),
      // eslint-disable-next-line react-hooks/exhaustive-deps
      [drawer, form, canWrite]
    )
  );

  // Live duplicate + GSTIN validation via POST /ledgers/validate (debounced).
  useEffect(() => {
    if (!drawer) return;
    const g = quickGstinHint(form.gstin);
    if (g && g.level !== "ok") setGstinHint(g);
    const t = setTimeout(async () => {
      if (!form.name.trim() && !form.gstin) return;
      const r = await api.post("/ledgers/validate", {
        id: form.id,
        name: form.name || null,
        gstin: form.gstin || null,
      });
      const res = envelopeResult<any>(r);
      if (res?.name) setNameHint(res.name);
      if (res?.gstin)
        setGstinHint({
          level: res.gstin.level === "ok" ? "ok" : res.gstin.level,
          message: res.gstin.message,
        });
      else if (!form.gstin) setGstinHint(null);
    }, 350);
    return () => clearTimeout(t);
  }, [form.name, form.gstin, form.id, drawer]);

  // Auto-suggest group from category/name.
  useEffect(() => {
    if (!drawer || form.groupId) return;
    if (!form.category && form.name.length < 4) return;
    const t = setTimeout(async () => {
      const r = await api.get(
        `/ledgers/suggest-group?category=${encodeURIComponent(form.category)}&name=${encodeURIComponent(form.name)}`
      );
      setGroupSuggestion(envelopeResult<any>(r));
    }, 350);
    return () => clearTimeout(t);
  }, [form.category, form.name, form.groupId, drawer]);

  const groupById = useMemo(() => new Map(groups.map((g) => [g.id, g])), [groups]);
  const groupPath = (id: string | null) => {
    const parts: string[] = [];
    let g = id ? groupById.get(id) : undefined;
    while (g) {
      parts.unshift(g.name);
      g = g.parent_id ? groupById.get(g.parent_id) : undefined;
    }
    return parts.join(" › ") || "—";
  };

  const primaries = groups.filter((g) => g.key_group === "P");
  const mains = groups.filter((g) => g.key_group === "M" && g.parent_id === form.primaryId);
  const subs = groups.filter((g) => g.key_group === "S" && g.parent_id === form.mainId);

  const gstStatusOf = (l: Ledger): string => {
    if (l.gstin) return "REGISTERED";
    if (l.gst_type === "UNREGISTERED") return "UNREGISTERED";
    if (l.gst_type === "COMPOSITION") return "COMPOSITION";
    if (l.gst_type === "EXEMPT") return "EXEMPT";
    if (l.category && GST_CATEGORIES.has(l.category)) return "MISSING";
    return "NA";
  };

  const filtered = useMemo(
    () =>
      ledgers.filter(
        (l) =>
          (catFilter === "ALL" || l.category === catFilter) &&
          (gstFilter === "ALL" || gstStatusOf(l) === gstFilter) &&
          `${l.name} ${l.gstin || ""}`.toLowerCase().includes(q.toLowerCase())
      ),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [ledgers, q, catFilter, gstFilter]
  );

  const showGst = !form.category || GST_CATEGORIES.has(form.category);

  function openNew() {
    setForm(emptyForm());
    setSubmitted(false);
    setNameHint(null);
    setGstinHint(null);
    setGroupSuggestion(null);
    setDrawer(true);
  }
  function openEdit(l: Ledger) {
    const sub = l.ledger_group_id ? groupById.get(l.ledger_group_id) : undefined;
    const main = sub?.parent_id ? groupById.get(sub.parent_id) : undefined;
    const primary = main?.parent_id ? groupById.get(main.parent_id) : undefined;
    setForm({
      id: l.id,
      name: l.name,
      category: l.category ?? "",
      primaryId: primary?.id ?? "",
      mainId: main?.id ?? "",
      groupId: sub?.id ?? "",
      balance_type: l.balance_type ?? "",
      opening_balance: l.opening_balance != null ? String(l.opening_balance) : "",
      opening_balance_date: l.opening_balance_date ?? "",
      description: l.description ?? "",
      gstin: l.gstin ?? "",
      gst_type: l.gst_type ?? "",
      default_gst_rate: l.default_gst_rate != null ? String(l.default_gst_rate) : "",
      hsn_sac: l.hsn_sac ?? "",
      address: l.address ?? "",
      contact_person: l.contact_person ?? "",
      email: l.email ?? "",
      mobile: l.mobile ?? "",
      credit_limit: l.credit_limit != null ? String(l.credit_limit) : "",
      payment_terms: l.payment_terms ?? "",
      default_narration: l.default_narration ?? "",
      tags: l.tags ?? "",
      cost_center_id: l.cost_center_id ?? "",
      custom_fields: ((l as any).custom_fields as Record<string, string>) || {},
    });
    setSubmitted(false);
    setNameHint(null);
    setGstinHint(null);
    setGroupSuggestion(null);
    setDrawer(true);
  }

  async function save(andNew: boolean) {
    setSubmitted(true);
    if (!form.name.trim()) return;
    if (nameHint?.level === "error" && !form.id) return;
    setSaving(true);
    const payload = {
      name: form.name.trim(),
      category: form.category || null,
      ledger_group_id: form.groupId || null,
      balance_type: form.balance_type || null,
      opening_balance: form.opening_balance ? Number(form.opening_balance) : 0,
      opening_balance_date: form.opening_balance_date || null,
      description: form.description || null,
      gstin: form.gstin ? form.gstin.toUpperCase() : null,
      gst_type: form.gst_type || null,
      default_gst_rate: form.default_gst_rate ? Number(form.default_gst_rate) : null,
      hsn_sac: form.hsn_sac || null,
      address: form.address || null,
      contact_person: form.contact_person || null,
      email: form.email || null,
      mobile: form.mobile || null,
      credit_limit: form.credit_limit ? Number(form.credit_limit) : null,
      payment_terms: form.payment_terms || null,
      default_narration: form.default_narration || null,
      tags: form.tags || null,
      cost_center_id: form.cost_center_id || null,
      custom_fields: Object.keys(form.custom_fields).length ? form.custom_fields : null,
      active: "Y",
    };
    const r = form.id
      ? await api.put(`/ledgers/${form.id}`, payload)
      : await api.post("/ledgers", payload);
    setSaving(false);
    if (!envelopeOk(r)) {
      toast({ title: "Could not save", desc: envelopeMessage(r), tone: "error" });
      return;
    }
    toast({ title: form.id ? "Ledger updated" : "Ledger created", desc: form.name, tone: "success" });
    if (andNew) {
      setForm(emptyForm());
      setSubmitted(false);
      setNameHint(null);
      setGstinHint(null);
    } else {
      setDrawer(false);
    }
    load();
  }

  async function saveAndTransact() {
    setSubmitted(true);
    if (!form.name.trim()) return;
    if (nameHint?.level === "error" && !form.id) return;
    setSaving(true);
    const payload = {
      name: form.name.trim(),
      category: form.category || null,
      ledger_group_id: form.groupId || null,
      balance_type: form.balance_type || null,
      opening_balance: form.opening_balance ? Number(form.opening_balance) : 0,
      opening_balance_date: form.opening_balance_date || null,
      description: form.description || null,
      gstin: form.gstin ? form.gstin.toUpperCase() : null,
      gst_type: form.gst_type || null,
      default_gst_rate: form.default_gst_rate ? Number(form.default_gst_rate) : null,
      hsn_sac: form.hsn_sac || null,
      address: form.address || null,
      contact_person: form.contact_person || null,
      email: form.email || null,
      mobile: form.mobile || null,
      credit_limit: form.credit_limit ? Number(form.credit_limit) : null,
      payment_terms: form.payment_terms || null,
      default_narration: form.default_narration || null,
      tags: form.tags || null,
      cost_center_id: form.cost_center_id || null,
      custom_fields: Object.keys(form.custom_fields).length ? form.custom_fields : null,
      active: "Y",
    };
    const r = form.id
      ? await api.put(`/ledgers/${form.id}`, payload)
      : await api.post("/ledgers", payload);
    setSaving(false);
    if (!envelopeOk(r)) {
      toast({ title: "Could not save", desc: envelopeMessage(r), tone: "error" });
      return;
    }
    const saved = envelopeResult<Ledger>(r);
    setDrawer(false);
    // Jump straight into a new voucher with this ledger pre-selected (spec 5.1).
    nav("/app/journal", {
      state: { openNew: true, ledgerId: saved?.id, ledgerName: saved?.name },
    });
  }

  async function toggleFreeze(l: Ledger) {
    const next = l.is_frozen === "Y" ? "N" : "Y";
    const r = await api.patch(`/ledgers/${l.id}/freeze?frozen=${next}`);
    toast({ title: envelopeMessage(r), tone: envelopeOk(r) ? "success" : "error" });
    load();
  }

  async function confirmDelete() {
    if (!toDelete) return;
    const r = await api.del(`/ledgers/${toDelete.id}`);
    if (!envelopeOk(r)) {
      toast({ title: "Could not delete", desc: envelopeMessage(r), tone: "error" });
      return;
    }
    toast({ title: "Ledger deactivated", desc: "History is preserved.", tone: "success" });
    load();
  }

  async function openActivity(l: Ledger) {
    setActivityFor(l);
    setActivity([]);
    const r = await api.get(`/vouchers/ledger/${l.id}`);
    setActivity(envelopeResult<Activity[]>(r) || []);
  }

  function exportCSV() {
    downloadCSV(
      "ledgers.csv",
      ["name", "group", "category", "balance_type", "opening_balance", "gstin", "status"],
      filtered.map((l) => [
        l.name,
        groupPath(l.ledger_group_id),
        l.category || "",
        l.balance_type || "",
        l.opening_balance || 0,
        l.gstin || "",
        l.active === "Y" ? "Active" : "Inactive",
      ])
    );
  }

  function toggleSelect(id: string, checked: boolean) {
    setSelected((s) => {
      const n = new Set(s);
      checked ? n.add(id) : n.delete(id);
      return n;
    });
  }

  async function bulkStatus(active: "Y" | "N") {
    const r = await api.post("/import/bulk-status", { entity: "LEDGER", ids: [...selected], active });
    toast({ title: envelopeMessage(r), tone: envelopeOk(r) ? "success" : "error" });
    setSelected(new Set());
    load();
  }

  async function bulkCategory(gid: string) {
    if (!gid) return;
    const r = await api.post("/import/bulk-category", { ids: [...selected], ledger_group_id: gid });
    toast({ title: envelopeMessage(r), tone: envelopeOk(r) ? "success" : "error" });
    setSelected(new Set());
    load();
  }

  async function bulkDelete() {
    if (!confirm(`Deactivate ${selected.size} selected ledger(s)? System and frozen ledgers are skipped. History is preserved.`)) return;
    const r = await api.post("/import/bulk-delete", { entity: "LEDGER", ids: [...selected] });
    toast({ title: envelopeMessage(r), tone: envelopeOk(r) ? "success" : "error" });
    setSelected(new Set());
    load();
  }

  async function doMerge() {
    if (selected.size !== 1 || !mergeTarget) return;
    const [src] = [...selected];
    const r = await api.post("/ledgers/merge", { source_id: src, target_id: mergeTarget });
    toast({ title: envelopeMessage(r), tone: envelopeOk(r) ? "success" : "error" });
    setMergeOpen(false);
    setSelected(new Set());
    load();
  }

  const gstStatus = (l: Ledger) => {
    if (l.gstin) return <Badge tone="ok">Registered</Badge>;
    if (l.gst_type === "UNREGISTERED") return <Badge tone="muted">Unregistered</Badge>;
    if (l.gst_type === "COMPOSITION") return <Badge tone="warn">Composition</Badge>;
    if (l.gst_type === "EXEMPT") return <Badge tone="muted">Exempt</Badge>;
    if (l.category && GST_CATEGORIES.has(l.category)) return <Badge tone="warn">Missing</Badge>;
    return <span className="text-muted-foreground">—</span>;
  };

  return (
    <PageHeader
      title="Ledger Master"
      sub="Chart of accounts — every voucher line maps to a ledger"
      actions={
        <>
          <Button size="sm" variant="outline" onClick={exportCSV}>
            <Download className="h-4 w-4 mr-1.5" />
            Export
          </Button>
          {canWrite && (
            <Button size="sm" variant="outline" onClick={() => setImportOpen(true)}>
              <Upload className="h-4 w-4 mr-1.5" />
              Import
            </Button>
          )}
          {canWrite && (
            <Button size="sm" onClick={openNew} title="Ctrl+N">
              <Plus className="h-4 w-4 mr-1.5" />
              New ledger
            </Button>
          )}
          <Button size="sm" variant="ghost" title="Master settings (custom fields)" onClick={() => nav("/app/custom-fields")}>
            <Settings className="h-4 w-4" />
          </Button>
        </>
      }
    >
      {selected.size > 0 && (
        <div className="card-panel mb-4 px-4 py-2.5 flex items-center gap-3 flex-wrap fade-up">
          <span className="text-[13px] font-semibold">{selected.size} selected</span>
          <Button size="sm" variant="outline" onClick={() => bulkStatus("Y")}>Activate</Button>
          <Button size="sm" variant="outline" onClick={() => bulkStatus("N")}>Deactivate</Button>
          <Select className="h-8 w-52" defaultValue="" onChange={(e) => bulkCategory(e.target.value)}>
            <option value="">Bulk move to sub-category…</option>
            {groups.filter((g) => g.key_group === "S").map((g) => (
              <option key={g.id} value={g.id}>{g.name}</option>
            ))}
          </Select>
          {selected.size === 1 && canDelete && (
            <Button size="sm" variant="outline" onClick={() => setMergeOpen(true)}>
              <GitMerge className="h-3.5 w-3.5 mr-1" />
              Merge into…
            </Button>
          )}
          {canDelete && (
            <Button size="sm" variant="outline" className="text-destructive border-destructive/40 hover:text-destructive" onClick={bulkDelete}>
              <Trash2 className="h-3.5 w-3.5 mr-1" />
              Delete
            </Button>
          )}
          <Button size="sm" variant="ghost" onClick={() => setSelected(new Set())}>Clear</Button>
        </div>
      )}

      <Panel
        pad={false}
        title={`${filtered.length} ledgers`}
        right={
          <div className="flex items-center gap-2">
            <Select value={catFilter} onChange={(e) => setCatFilter(e.target.value)} className="h-9 w-32 bg-card">
              <option value="ALL">All types</option>
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>{c[0].toUpperCase() + c.slice(1)}</option>
              ))}
            </Select>
            <Select value={gstFilter} onChange={(e) => setGstFilter(e.target.value)} className="h-9 w-36 bg-card">
              <option value="ALL">All GST status</option>
              <option value="REGISTERED">Registered</option>
              <option value="MISSING">Missing</option>
              <option value="UNREGISTERED">Unregistered</option>
              <option value="COMPOSITION">Composition</option>
              <option value="EXEMPT">Exempt</option>
            </Select>
            <Select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value as any)} className="h-9 w-32 bg-card">
              <option value="active">Active only</option>
              <option value="all">All statuses</option>
            </Select>
            <SearchBox value={q} onChange={setQ} placeholder="Search name, GSTIN" inputRef={searchRef} />
          </div>
        }
      >
        {loading ? (
          <Spinner />
        ) : (
          <TableWrap>
            <thead>
              <tr>
                <Th className="w-8" />
                <Th>Name</Th>
                <Th>Group</Th>
                <Th className="w-24">Type</Th>
                <Th className="w-28">GST status</Th>
                <Th right>Opening balance</Th>
                <Th className="w-24">Status</Th>
                <Th className="w-44" right>Actions</Th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 && <EmptyRow colSpan={8} text="No ledgers match your search." />}
              {filtered.map((l) => (
                <tr key={l.id} className="hover:bg-muted/40">
                  <Td>
                    <Checkbox checked={selected.has(l.id)} onChange={(e) => toggleSelect(l.id, e.target.checked)} />
                  </Td>
                  <Td>
                    {canViewActivity ? (
                      <button
                        className="font-medium text-[var(--teal)] hover:underline underline-offset-2 text-left"
                        onClick={() => openActivity(l)}
                      >
                        {l.name}
                      </button>
                    ) : (
                      <span className="font-medium">{l.name}</span>
                    )}
                    {l.gstin && <div className="mono text-[11px] text-muted-foreground mt-0.5">{l.gstin}</div>}
                  </Td>
                  <Td className="text-muted-foreground">{groupPath(l.ledger_group_id)}</Td>
                  <Td>
                    {l.balance_type ? (
                      <Badge tone={l.balance_type === "DR" ? "ok" : "warn"}>
                        {l.balance_type === "DR" ? "Debit" : "Credit"}
                      </Badge>
                    ) : (
                      "—"
                    )}
                  </Td>
                  <Td>{gstStatus(l)}</Td>
                  <Td right>
                    <Money v={l.opening_balance || 0} />
                  </Td>
                  <Td>
                    <div className="flex items-center gap-1.5">
                      <Badge tone={l.active === "Y" ? "ok" : "muted"}>{l.active === "Y" ? "Active" : "Inactive"}</Badge>
                      {l.is_frozen === "Y" && (
                        <span title="Frozen for audit" className="hint-warning">
                          <Lock className="h-3.5 w-3.5" />
                        </span>
                      )}
                    </div>
                  </Td>
                  <Td>
                    <div className="flex items-center justify-end gap-1">
                      {canWrite && l.is_system !== "Y" && (
                        <Button
                          variant="ghost"
                          size="sm"
                          className="h-7 px-2 text-xs"
                          title={l.is_frozen === "Y" ? "Unfreeze ledger" : "Freeze / block for audit"}
                          onClick={() => toggleFreeze(l)}
                        >
                          {l.is_frozen === "Y" ? <Unlock className="h-3.5 w-3.5" /> : <Lock className="h-3.5 w-3.5" />}
                        </Button>
                      )}
                      <RowActions
                        canEdit={canWrite && l.is_frozen !== "Y"}
                        canDelete={canDelete && l.is_system !== "Y"}
                        onActivity={() => setAuditFor(l)}
                        onEdit={() => openEdit(l)}
                        onDelete={() => setToDelete(l)}
                      />
                    </div>
                  </Td>
                </tr>
              ))}
            </tbody>
          </TableWrap>
        )}
      </Panel>

      {/* Create / edit drawer with contextual sections */}
      <Drawer
        open={drawer}
        onClose={() => setDrawer(false)}
        wide
        title={form.id ? "Edit ledger" : "New ledger"}
        desc="GST fields appear only for relevant categories. Ctrl+S saves."
        footer={
          <>
            <Button variant="outline" onClick={() => setDrawer(false)}>
              Cancel
            </Button>
            {!form.id && (
              <Button variant="secondary" onClick={() => save(true)} disabled={saving}>
                Save & New
              </Button>
            )}
            {canViewActivity && (
              <Button variant="secondary" onClick={saveAndTransact} disabled={saving} title="Save and open a new voucher">
                <Receipt className="h-4 w-4 mr-1.5" />
                Save & Create Transaction
              </Button>
            )}
            <Button onClick={() => save(false)} disabled={saving}>
              {form.id ? "Save changes" : "Create ledger"}
            </Button>
          </>
        }
      >
        <div className="space-y-6">
          <div>
            <div className="eyebrow mb-3">Basic info</div>
            <div className="grid md:grid-cols-2 gap-3">
              <Field
                label="Ledger name"
                required
                error={submitted && !form.name.trim() ? "Ledger name is required." : undefined}
                hint={<ValidationHint level={nameHint?.level} message={nameHint?.message} />}
              >
                <Input
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="e.g. HDFC Bank – 5521"
                  autoFocus
                />
              </Field>
              <Field label="Category">
                <Select
                  value={form.category}
                  onChange={(e) => setForm({ ...form, category: e.target.value })}
                >
                  <option value="">Select</option>
                  {CATEGORIES.map((c) => (
                    <option key={c} value={c}>{c[0].toUpperCase() + c.slice(1)}</option>
                  ))}
                </Select>
              </Field>
            </div>

            {groupSuggestion && !form.groupId && (
              <button
                className="mt-2 text-[12.5px] rounded-[5px] px-2.5 py-1.5 bg-[var(--teal-soft)] text-[var(--teal)] font-medium hover:opacity-80"
                onClick={() => {
                  const sub = groups.find((g) => g.id === groupSuggestion.id);
                  const main = sub?.parent_id ? groupById.get(sub.parent_id) : undefined;
                  const primary = main?.parent_id ? groupById.get(main.parent_id) : undefined;
                  setForm({
                    ...form,
                    primaryId: primary?.id || "",
                    mainId: main?.id || "",
                    groupId: groupSuggestion.id,
                    balance_type: form.balance_type || groupSuggestion.balance_type,
                  });
                }}
              >
                ✨ Suggested group: {groupSuggestion.name} — click to apply
              </button>
            )}

            <div className="grid grid-cols-3 gap-3 mt-3">
              <Field label="Primary">
                <Select
                  value={form.primaryId}
                  onChange={(e) => setForm({ ...form, primaryId: e.target.value, mainId: "", groupId: "" })}
                >
                  <option value="">Select</option>
                  {primaries.map((g) => (
                    <option key={g.id} value={g.id}>{g.name}</option>
                  ))}
                </Select>
              </Field>
              <Field label="Main">
                <Select
                  value={form.mainId}
                  disabled={!form.primaryId}
                  onChange={(e) => setForm({ ...form, mainId: e.target.value, groupId: "" })}
                >
                  <option value="">Select</option>
                  {mains.map((g) => (
                    <option key={g.id} value={g.id}>{g.name}</option>
                  ))}
                </Select>
              </Field>
              <Field label="Sub-category">
                <Select
                  value={form.groupId}
                  disabled={!form.mainId}
                  onChange={(e) => setForm({ ...form, groupId: e.target.value })}
                >
                  <option value="">Select</option>
                  {subs.map((g) => (
                    <option key={g.id} value={g.id}>{g.name}</option>
                  ))}
                </Select>
              </Field>
            </div>

            <div className="grid grid-cols-3 gap-3 mt-3">
              <Field label="Opening balance">
                <Input
                  type="number"
                  value={form.opening_balance}
                  onChange={(e) => setForm({ ...form, opening_balance: e.target.value })}
                />
              </Field>
              <Field label="Dr / Cr">
                <Select
                  value={form.balance_type}
                  onChange={(e) => setForm({ ...form, balance_type: e.target.value })}
                >
                  <option value="">Select</option>
                  <option value="DR">Debit</option>
                  <option value="CR">Credit</option>
                </Select>
              </Field>
              <Field label="As on date">
                <Input
                  type="date"
                  value={form.opening_balance_date || ""}
                  onChange={(e) => setForm({ ...form, opening_balance_date: e.target.value })}
                />
              </Field>
            </div>
          </div>

          {showGst && (
            <div className="fade-up">
              <div className="eyebrow mb-3">GST & tax</div>
              <div className="grid md:grid-cols-2 gap-3">
                <Field label="GSTIN" hint={<ValidationHint level={gstinHint?.level} message={gstinHint?.message} />}>
                  <Input
                    className="mono uppercase"
                    maxLength={15}
                    value={form.gstin}
                    onChange={(e) => setForm({ ...form, gstin: e.target.value.toUpperCase() })}
                    placeholder="33AAAAA0000A1Z5"
                  />
                </Field>
                <Field label="GST type">
                  <Select value={form.gst_type} onChange={(e) => setForm({ ...form, gst_type: e.target.value })}>
                    <option value="">Select</option>
                    <option value="REGISTERED">Registered</option>
                    <option value="UNREGISTERED">Unregistered</option>
                    <option value="COMPOSITION">Composition</option>
                    <option value="EXEMPT">Exempt</option>
                  </Select>
                </Field>
                <Field label="Default GST rate">
                  <Select value={form.default_gst_rate} onChange={(e) => setForm({ ...form, default_gst_rate: e.target.value })}>
                    <option value="">Select</option>
                    {gstRates.map((g) => (
                      <option key={g.rate} value={g.rate}>{g.rate}%</option>
                    ))}
                  </Select>
                </Field>
                <Field label="HSN / SAC">
                  <Input className="mono" value={form.hsn_sac} onChange={(e) => setForm({ ...form, hsn_sac: e.target.value })} />
                </Field>
              </div>
            </div>
          )}

          <div>
            <div className="eyebrow mb-3">Contact details</div>
            <div className="grid md:grid-cols-2 gap-3">
              <Field label="Address" className="md:col-span-2">
                <Textarea rows={2} value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} />
              </Field>
              <Field label="Contact person">
                <Input value={form.contact_person} onChange={(e) => setForm({ ...form, contact_person: e.target.value })} />
              </Field>
              <Field label="Mobile">
                <Input value={form.mobile} onChange={(e) => setForm({ ...form, mobile: e.target.value })} />
              </Field>
              <Field label="Email" className="md:col-span-2">
                <Input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
              </Field>
            </div>
          </div>

          <div>
            <div className="eyebrow mb-3">Credit & billing</div>
            <div className="grid grid-cols-3 gap-3">
              <Field label="Credit limit">
                <Input type="number" value={form.credit_limit} onChange={(e) => setForm({ ...form, credit_limit: e.target.value })} />
              </Field>
              <Field label="Payment terms">
                <Select value={form.payment_terms} onChange={(e) => setForm({ ...form, payment_terms: e.target.value })}>
                  <option value="">Select</option>
                  <option>Due on receipt</option>
                  <option>Net 15</option>
                  <option>Net 30</option>
                  <option>Net 45</option>
                </Select>
              </Field>
              <Field label="Default narration">
                <Input value={form.default_narration} onChange={(e) => setForm({ ...form, default_narration: e.target.value })} />
              </Field>
            </div>
          </div>

          <div>
            <div className="eyebrow mb-3">Advanced</div>
            <div className="grid md:grid-cols-2 gap-3">
              <Field label="Tags (comma separated)">
                <Input value={form.tags} onChange={(e) => setForm({ ...form, tags: e.target.value })} placeholder="priority, north-zone" />
              </Field>
              <Field label="Department / project">
                <Select value={form.cost_center_id} onChange={(e) => setForm({ ...form, cost_center_id: e.target.value })}>
                  <option value="">None</option>
                  {costCenters.map((c) => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </Select>
              </Field>
              {customDefs.map((d) => (
                <Field key={d.id} label={d.field_label} required={d.is_required === "Y"}>
                  {d.field_type === "SELECT" && d.options ? (
                    <Select
                      value={form.custom_fields[d.field_name] || ""}
                      onChange={(e) => setForm({ ...form, custom_fields: { ...form.custom_fields, [d.field_name]: e.target.value } })}
                    >
                      <option value="">Select</option>
                      {d.options.map((o) => (
                        <option key={o}>{o}</option>
                      ))}
                    </Select>
                  ) : (
                    <Input
                      type={d.field_type === "NUMBER" ? "number" : d.field_type === "DATE" ? "date" : "text"}
                      value={form.custom_fields[d.field_name] || ""}
                      onChange={(e) => setForm({ ...form, custom_fields: { ...form.custom_fields, [d.field_name]: e.target.value } })}
                    />
                  )}
                </Field>
              ))}
              <Field label="Description" className="md:col-span-2">
                <Textarea rows={2} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
              </Field>
            </div>
          </div>
        </div>
      </Drawer>

      {/* Transactions drawer */}
      <Drawer
        open={!!activityFor}
        onClose={() => setActivityFor(null)}
        wide
        title={activityFor ? `Transactions — ${activityFor.name}` : ""}
        desc={activityFor ? groupPath(activityFor.ledger_group_id) : undefined}
      >
        {activityFor && (
          <>
            <div className="flex flex-wrap items-center gap-2 mb-4">
              {canWrite && activityFor.is_frozen !== "Y" && (
                <Button size="sm" variant="outline" onClick={() => { const l = activityFor; setActivityFor(null); openEdit(l); }}>
                  Edit ledger
                </Button>
              )}
              {canWrite && activityFor.is_system !== "Y" && (
                <Button size="sm" variant="outline" onClick={() => toggleFreeze(activityFor)}>
                  {activityFor.is_frozen === "Y" ? <Unlock className="h-3.5 w-3.5 mr-1" /> : <Lock className="h-3.5 w-3.5 mr-1" />}
                  {activityFor.is_frozen === "Y" ? "Unfreeze" : "Freeze"}
                </Button>
              )}
              <Button size="sm" variant="outline" onClick={() => { const l = activityFor; setActivityFor(null); setAuditFor(l); }}>
                Change history
              </Button>
              {canViewActivity && (
                <Button size="sm" onClick={() => nav("/app/journal", { state: { openNew: true, ledgerId: activityFor.id, ledgerName: activityFor.name } })}>
                  <Receipt className="h-3.5 w-3.5 mr-1" />
                  New transaction
                </Button>
              )}
            </div>
            <div className="grid grid-cols-3 gap-3 mb-5">
              {[
                { l: "Opening balance", v: activityFor.opening_balance || 0 },
                { l: "Total debits", v: activity.reduce((s, a) => s + (a.debitAmount || 0), 0) },
                { l: "Total credits", v: activity.reduce((s, a) => s + (a.creditAmount || 0), 0) },
              ].map((s) => (
                <div key={s.l} className="rounded-[5px] border border-border bg-muted/30 px-3.5 py-3">
                  <div className="text-[10.5px] uppercase tracking-wider text-muted-foreground">{s.l}</div>
                  <div className="fig text-lg mt-0.5">{money(s.v)}</div>
                </div>
              ))}
            </div>
            <TableWrap>
              <thead>
                <tr>
                  <Th>Voucher</Th>
                  <Th>Date</Th>
                  <Th right>Debit</Th>
                  <Th right>Credit</Th>
                  <Th className="w-24">Status</Th>
                </tr>
              </thead>
              <tbody>
                {activity.length === 0 && (
                  <EmptyRow colSpan={5} text="No posted transactions for this ledger." />
                )}
                {activity.map((a, i) => (
                  <tr key={i}>
                    <Td className="mono">{a.voucherNo}</Td>
                    <Td>{a.voucherDate}</Td>
                    <Td right>{a.debitAmount ? <Money v={a.debitAmount} /> : <span className="text-muted-foreground">—</span>}</Td>
                    <Td right>{a.creditAmount ? <Money v={a.creditAmount} /> : <span className="text-muted-foreground">—</span>}</Td>
                    <Td>
                      <Badge tone={a.voucherStatus === "POSTED" ? "ok" : "warn"}>{a.voucherStatus}</Badge>
                    </Td>
                  </tr>
                ))}
              </tbody>
            </TableWrap>
          </>
        )}
      </Drawer>

      <ActivityDrawer
        open={!!auditFor}
        onClose={() => setAuditFor(null)}
        entity="ledger"
        entityId={auditFor?.id || null}
        title={auditFor?.name || ""}
      />

      <ImportDialog
        open={importOpen}
        onClose={() => setImportOpen(false)}
        entity="LEDGER"
        entityLabel="Ledgers"
        fields={[
          { key: "name", label: "Name", required: true },
          { key: "group", label: "Group" },
          { key: "balance_type", label: "Dr/Cr" },
          { key: "opening_balance", label: "Opening balance" },
          { key: "gstin", label: "GSTIN" },
          { key: "description", label: "Description" },
        ]}
        onImported={load}
      />

      <Modal
        open={mergeOpen}
        onClose={() => setMergeOpen(false)}
        title="Merge duplicate ledger"
        desc="Voucher lines are repointed to the target and the source is deactivated (audit-trailed)."
        footer={
          <>
            <Button variant="outline" onClick={() => setMergeOpen(false)}>Cancel</Button>
            <Button variant="destructive" onClick={doMerge} disabled={!mergeTarget}>Merge</Button>
          </>
        }
      >
        <Field label="Merge into">
          <Select value={mergeTarget} onChange={(e) => setMergeTarget(e.target.value)}>
            <option value="">Select target ledger</option>
            {ledgers.filter((l) => !selected.has(l.id)).map((l) => (
              <option key={l.id} value={l.id}>{l.name}</option>
            ))}
          </Select>
        </Field>
      </Modal>

      <ConfirmDialog
        open={!!toDelete}
        onClose={() => setToDelete(null)}
        title={`Deactivate “${toDelete?.name}”?`}
        desc="Soft delete: vouchers referencing this ledger keep their history."
        confirmLabel="Deactivate"
        onConfirm={confirmDelete}
      />
    </PageHeader>
  );
}
