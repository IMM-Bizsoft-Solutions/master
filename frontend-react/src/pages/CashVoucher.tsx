import { useEffect, useMemo, useState } from "react";
import { useLocation } from "react-router-dom";
import { Plus, Trash2, CheckCircle, Wallet, ArrowDownCircle } from "lucide-react";
import { api, envelopeOk, envelopeMessage, envelopeResult } from "../lib/api";
import { useAuth } from "../auth/AuthContext";
import { useToast } from "../components/toast";
import { money, fmtDate } from "../lib/format";
import { useHotkeys } from "../lib/hotkeys";
import { QuickCreateLedger } from "../components/QuickCreate";
import {
  loadVoucherRefs,
  finalizeLines,
  round2,
  type LedgerLite,
  type CostCenterLite,
} from "../lib/vouchers";
import {
  Button,
  Field,
  Input,
  Select,
  PageHeader,
  Panel,
  SearchBox,
  TableWrap,
  Th,
  Td,
  EmptyRow,
  Money,
  Badge,
  Drawer,
  ConfirmDialog,
  Spinner,
} from "../components/ui";

interface Voucher {
  id: string;
  voucherNo: string;
  voucherDate: string;
  referenceNo: string | null;
  narration: string | null;
  voucherStatus: string;
  totalDebit: number | null;
  details: any[];
}
interface PayLine {
  ledger_id: string;
  amount: number;
  tds: number;
  cost_center_id: string;
  remarks: string;
}

function emptyForm() {
  return {
    id: null as string | null,
    status: "DRAFT",
    voucher_date: new Date().toISOString().slice(0, 10),
    reference_no: "",
    narration: "",
    pay_mode: "Bank" as "Bank" | "Cash",
    account_ledger_id: "",
    cheque_no: "",
    cheque_date: "",
    lines: [{ ledger_id: "", amount: 0, tds: 0, cost_center_id: "", remarks: "" }] as PayLine[],
  };
}
type FormT = ReturnType<typeof emptyForm>;

export function CashVoucher({ mode }: { mode: "PAYMENT" | "RECEIPT" }) {
  const isPayment = mode === "PAYMENT";
  const Title = isPayment ? "Payment Voucher" : "Receipt Voucher";
  const partyWord = isPayment ? "Payee" : "Received from";
  const { can } = useAuth();
  const { toast } = useToast();
  const loc = useLocation();
  const canWrite = can("VOUCHER", "write");
  const canCancel = can("VOUCHER", "delete");
  const canQuickLedger = can("LEDGER", "write");

  const [vouchers, setVouchers] = useState<Voucher[]>([]);
  const [ledgers, setLedgers] = useState<LedgerLite[]>([]);
  const [costCenters, setCostCenters] = useState<CostCenterLite[]>([]);
  const [loading, setLoading] = useState(true);
  const [q, setQ] = useState("");
  const [drawer, setDrawer] = useState(false);
  const [form, setForm] = useState<FormT>(emptyForm());
  const [submitted, setSubmitted] = useState(false);
  const [saving, setSaving] = useState(false);
  const [toCancel, setToCancel] = useState<Voucher | null>(null);
  const [quickFor, setQuickFor] = useState<number | null>(null);

  const bankLedgers = useMemo(
    () => ledgers.filter((l) => l.is_bank === "Y" || (l.category || "").toLowerCase() === "bank"),
    [ledgers]
  );
  const cashLedgers = useMemo(
    () => ledgers.filter((l) => l.is_cash === "Y" || (l.category || "").toLowerCase() === "cash"),
    [ledgers]
  );

  async function load() {
    setLoading(true);
    const [vr, refs] = await Promise.all([
      api.get(`/vouchers?voucher_type=${mode}`),
      loadVoucherRefs(),
    ]);
    setVouchers(envelopeResult<Voucher[]>(vr) || []);
    setLedgers(refs.ledgers);
    setCostCenters(refs.costCenters);
    setLoading(false);
  }
  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode]);
  useEffect(() => {
    if ((loc.state as any)?.openNew && canWrite) openNew();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useHotkeys(
    useMemo(
      () => ({ "ctrl+n": () => canWrite && openNew(), "ctrl+s": () => drawer && saveDraft() }),
      // eslint-disable-next-line react-hooks/exhaustive-deps
      [drawer, form, canWrite]
    )
  );

  const filtered = vouchers.filter((v) =>
    `${v.voucherNo} ${v.referenceNo || ""} ${v.narration || ""}`.toLowerCase().includes(q.toLowerCase())
  );

  const totals = useMemo(() => {
    const gross = form.lines.reduce((s, l) => s + (Number(l.amount) || 0), 0);
    const tds = form.lines.reduce((s, l) => s + (Number(l.tds) || 0), 0);
    return { gross: round2(gross), tds: round2(tds), net: round2(gross - tds) };
  }, [form.lines]);

  const readOnly = !!form.id && form.status !== "DRAFT";

  function openNew() {
    const f = emptyForm();
    // Default the account ledger to the first cash/bank ledger available.
    const firstBank = ledgers.find((l) => l.is_bank === "Y" || (l.category || "").toLowerCase() === "bank");
    if (firstBank) f.account_ledger_id = firstBank.id;
    setForm(f);
    setSubmitted(false);
    setDrawer(true);
  }
  function openRow(v: Voucher) {
    // Reconstruct the friendly line view from the balanced details.
    const details = v.details || [];
    const accountLine = isPayment
      ? details.find((d) => (d.creditAmount || 0) > 0 && !isTdsLedger(d.ledgerId))
      : details.find((d) => (d.debitAmount || 0) > 0);
    const acctLedger = ledgers.find((l) => l.id === accountLine?.ledgerId);
    const partyLines = details.filter((d) =>
      isPayment ? (d.debitAmount || 0) > 0 : (d.creditAmount || 0) > 0 && d.ledgerId !== accountLine?.ledgerId
    );
    setForm({
      id: v.id,
      status: v.voucherStatus,
      voucher_date: v.voucherDate,
      reference_no: v.referenceNo || "",
      narration: v.narration || "",
      pay_mode:
        acctLedger && (acctLedger.is_cash === "Y" || (acctLedger.category || "").toLowerCase() === "cash")
          ? "Cash"
          : "Bank",
      account_ledger_id: accountLine?.ledgerId || "",
      cheque_no: "",
      cheque_date: "",
      lines:
        partyLines.length > 0
          ? partyLines.map((d) => ({
              ledger_id: d.ledgerId,
              amount: isPayment ? d.debitAmount || 0 : d.creditAmount || 0,
              tds: 0,
              cost_center_id: d.costCenterId || "",
              remarks: d.remarks || "",
            }))
          : emptyForm().lines,
    });
    setSubmitted(false);
    setDrawer(true);
  }

  function isTdsLedger(ledgerId: string) {
    const l = ledgers.find((x) => x.id === ledgerId);
    return (l?.name || "").toLowerCase().includes("tds");
  }

  function updateLine(i: number, patch: Partial<PayLine>) {
    setForm((f) => ({ ...f, lines: f.lines.map((l, idx) => (idx === i ? { ...l, ...patch } : l)) }));
  }
  function addLine() {
    setForm((f) => ({ ...f, lines: [...f.lines, { ledger_id: "", amount: 0, tds: 0, cost_center_id: "", remarks: "" }] }));
  }
  function removeLine(i: number) {
    setForm((f) => ({ ...f, lines: f.lines.filter((_, idx) => idx !== i) }));
  }

  function buildDetails() {
    const acct = form.account_ledger_id;
    const tdsLedger = ledgers.find((l) => (l.name || "").toLowerCase() === "tds payable");
    const rows: Array<{ ledger_id: string; debit_amount: number; credit_amount: number; cost_center_id?: string | null; remarks?: string | null }> = [];
    if (isPayment) {
      // Dr payees (gross), Cr TDS payable (sum), Cr bank/cash (net).
      form.lines.forEach((l) =>
        rows.push({ ledger_id: l.ledger_id, debit_amount: round2(Number(l.amount) || 0), credit_amount: 0, cost_center_id: l.cost_center_id || null, remarks: l.remarks || null })
      );
      if (totals.tds > 0 && tdsLedger)
        rows.push({ ledger_id: tdsLedger.id, debit_amount: 0, credit_amount: totals.tds, remarks: "TDS deducted" });
      rows.push({ ledger_id: acct, debit_amount: 0, credit_amount: totals.net, remarks: form.narration || null });
    } else {
      // Dr bank/cash (gross), Cr each party line.
      rows.push({ ledger_id: acct, debit_amount: totals.gross, credit_amount: 0, remarks: form.narration || null });
      form.lines.forEach((l) =>
        rows.push({ ledger_id: l.ledger_id, debit_amount: 0, credit_amount: round2(Number(l.amount) || 0), cost_center_id: l.cost_center_id || null, remarks: l.remarks || null })
      );
    }
    return finalizeLines(rows);
  }

  function validate(): boolean {
    setSubmitted(true);
    if (!form.voucher_date) return false;
    if (!form.account_ledger_id) {
      toast({ title: `Select the ${form.pay_mode.toLowerCase()} account`, tone: "error" });
      return false;
    }
    if (form.lines.some((l) => !l.ledger_id || !(Number(l.amount) > 0))) {
      toast({ title: `Each ${partyWord.toLowerCase()} line needs a ledger and amount`, tone: "error" });
      return false;
    }
    if (isPayment && form.lines.some((l) => Number(l.tds) > Number(l.amount))) {
      toast({ title: "TDS cannot exceed the line amount", tone: "error" });
      return false;
    }
    if (form.pay_mode === "Bank" && form.cheque_no && !form.cheque_no.trim()) return false;
    return true;
  }

  async function persist(): Promise<string | null> {
    if (!validate()) return null;
    const details = buildDetails();
    setSaving(true);
    const refParts = [form.reference_no, form.cheque_no ? `Cheque ${form.cheque_no}` : ""].filter(Boolean);
    const payload = {
      voucher_date: form.voucher_date,
      reference_no: refParts.join(" · ").slice(0, 50) || null,
      narration: (form.narration || "").slice(0, 50) || null,
      details,
    };
    const r = form.id
      ? await api.put(`/vouchers/${form.id}`, payload)
      : await api.post(`/vouchers?voucher_type=${mode}`, payload);
    setSaving(false);
    if (!envelopeOk(r)) {
      toast({ title: "Could not save", desc: envelopeMessage(r), tone: "error" });
      return null;
    }
    return form.id || (r.data?.result?.id ?? null);
  }

  async function revealVoucher(id: string) {
    await load();
    const r = await api.get(`/vouchers/${id}`);
    const v = envelopeResult<Voucher>(r);
    if (v) openRow(v);
  }

  async function saveDraft() {
    const id = await persist();
    if (!id) return;
    toast({ title: "Draft saved", tone: "success" });
    await revealVoucher(id);
  }
  async function saveAndPost() {
    const id = await persist();
    if (!id) return;
    const r = await api.patch(`/vouchers/${id}/post`, {});
    if (!envelopeOk(r)) {
      toast({ title: "Could not post", desc: envelopeMessage(r), tone: "error" });
      return;
    }
    toast({ title: `${Title} posted`, tone: "success" });
    await revealVoucher(id);
  }
  async function cancelVoucher() {
    if (!toCancel) return;
    const r = await api.patch(`/vouchers/${toCancel.id}/cancel`, {});
    if (!envelopeOk(r)) {
      toast({ title: "Could not cancel", desc: envelopeMessage(r), tone: "error" });
      return;
    }
    toast({ title: "Voucher cancelled", tone: "success" });
    setDrawer(false);
    load();
  }

  const accountOptions = form.pay_mode === "Cash" ? cashLedgers : bankLedgers;

  return (
    <PageHeader
      title={Title}
      sub={isPayment ? "Money paid out via cash or bank — with optional TDS" : "Money received from customers into cash or bank"}
      actions={
        canWrite && (
          <Button size="sm" onClick={() => openNew()} title="Ctrl+N">
            <Plus className="h-4 w-4 mr-1.5" />
            New {isPayment ? "payment" : "receipt"}
          </Button>
        )
      }
    >
      <Panel pad={false} title={`${filtered.length} vouchers`} right={<SearchBox value={q} onChange={setQ} placeholder="Search no, ref, narration" />}>
        {loading ? (
          <Spinner />
        ) : (
          <TableWrap>
            <thead>
              <tr>
                <Th>Voucher</Th>
                <Th>Date</Th>
                <Th>Reference</Th>
                <Th>Narration</Th>
                <Th right>Amount</Th>
                <Th className="w-28">Status</Th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 && <EmptyRow colSpan={6} text={`No ${isPayment ? "payment" : "receipt"} vouchers yet.`} />}
              {filtered.map((v) => (
                <tr key={v.id} className="hover:bg-muted/40 cursor-pointer" onClick={() => openRow(v)}>
                  <Td className="mono">{v.voucherNo}</Td>
                  <Td>{fmtDate(v.voucherDate)}</Td>
                  <Td className="mono text-muted-foreground">{v.referenceNo || "—"}</Td>
                  <Td className="max-w-[280px] truncate">{v.narration || "—"}</Td>
                  <Td right><Money v={v.totalDebit || 0} /></Td>
                  <Td>
                    <Badge tone={v.voucherStatus === "POSTED" ? "ok" : v.voucherStatus === "DRAFT" ? "warn" : "bad"}>
                      {v.voucherStatus}
                    </Badge>
                  </Td>
                </tr>
              ))}
            </tbody>
          </TableWrap>
        )}
      </Panel>

      <Drawer
        open={drawer}
        onClose={() => setDrawer(false)}
        wide
        title={form.id ? `${form.status.toLowerCase()} ${isPayment ? "payment" : "receipt"}` : `New ${isPayment ? "payment" : "receipt"}`}
        desc={readOnly ? "Posted vouchers are read-only. Cancel to reverse." : "Ctrl+S saves a draft. Post to affect the books."}
        footer={
          <>
            {form.id && form.status !== "CANCELLED" && canCancel && (
              <Button variant="outline" className="mr-auto text-destructive border-destructive/40 hover:text-destructive" onClick={() => setToCancel(vouchers.find((v) => v.id === form.id) || null)}>
                Cancel voucher
              </Button>
            )}
            <Button variant="outline" onClick={() => setDrawer(false)}>Close</Button>
            {!readOnly && canWrite && (
              <>
                <Button variant="secondary" onClick={saveDraft} disabled={saving}>Save draft</Button>
                <Button onClick={saveAndPost} disabled={saving}>
                  <CheckCircle className="h-4 w-4 mr-1.5" />
                  Save &amp; post
                </Button>
              </>
            )}
          </>
        }
      >
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-4">
          <Field label="Date" required error={submitted && !form.voucher_date ? "Required" : undefined}>
            <Input type="date" disabled={readOnly} value={form.voucher_date} onChange={(e) => setForm({ ...form, voucher_date: e.target.value })} />
          </Field>
          <Field label="Mode">
            <Select
              disabled={readOnly}
              value={form.pay_mode}
              onChange={(e) => {
                const pm = e.target.value as "Bank" | "Cash";
                const first = (pm === "Cash" ? cashLedgers : bankLedgers)[0];
                setForm({ ...form, pay_mode: pm, account_ledger_id: first?.id || "" });
              }}
            >
              <option value="Bank">Bank</option>
              <option value="Cash">Cash</option>
            </Select>
          </Field>
          <Field label={`${form.pay_mode} account`} required className="md:col-span-2" error={submitted && !form.account_ledger_id ? "Required" : undefined}>
            <Select disabled={readOnly} value={form.account_ledger_id} onChange={(e) => setForm({ ...form, account_ledger_id: e.target.value })}>
              <option value="">Select {form.pay_mode.toLowerCase()} ledger</option>
              {accountOptions.map((l) => (
                <option key={l.id} value={l.id}>{l.name}</option>
              ))}
            </Select>
          </Field>
          <Field label="Reference / UTR no">
            <Input className="mono" disabled={readOnly} value={form.reference_no} onChange={(e) => setForm({ ...form, reference_no: e.target.value })} />
          </Field>
          {form.pay_mode === "Bank" && (
            <>
              <Field label="Cheque no">
                <Input className="mono" disabled={readOnly} value={form.cheque_no} onChange={(e) => setForm({ ...form, cheque_no: e.target.value })} />
              </Field>
              <Field label="Cheque date">
                <Input type="date" disabled={readOnly} value={form.cheque_date} onChange={(e) => setForm({ ...form, cheque_date: e.target.value })} />
              </Field>
            </>
          )}
          <Field label="Narration" className={form.pay_mode === "Bank" ? "md:col-span-4" : "md:col-span-2"}>
            <Input disabled={readOnly} value={form.narration} onChange={(e) => setForm({ ...form, narration: e.target.value })} />
          </Field>
        </div>

        <div className="rounded-md border border-border overflow-hidden">
          <table className="w-full text-[13px]">
            <thead>
              <tr>
                <Th className="w-10">#</Th>
                <Th>{partyWord} ledger</Th>
                <Th className="w-36">Cost center</Th>
                <Th right className="w-32">Amount</Th>
                {isPayment && <Th right className="w-28">TDS</Th>}
                <Th className="w-36">Remarks</Th>
                <Th className="w-10" />
              </tr>
            </thead>
            <tbody>
              {form.lines.map((l, i) => (
                <tr key={i} className="align-top">
                  <Td className="mono text-muted-foreground">{i + 1}</Td>
                  <Td>
                    <Select
                      className={"h-8 " + (submitted && !l.ledger_id ? "border-destructive" : "")}
                      disabled={readOnly}
                      value={l.ledger_id}
                      onChange={(e) => {
                        if (e.target.value === "__create__") { setQuickFor(i); return; }
                        updateLine(i, { ledger_id: e.target.value });
                      }}
                    >
                      <option value="">Select ledger</option>
                      {canQuickLedger && !readOnly && <option value="__create__">＋ Create new ledger…</option>}
                      {ledgers.map((lg) => (
                        <option key={lg.id} value={lg.id}>{lg.name}</option>
                      ))}
                    </Select>
                  </Td>
                  <Td>
                    <Select className="h-8" disabled={readOnly} value={l.cost_center_id} onChange={(e) => updateLine(i, { cost_center_id: e.target.value })}>
                      <option value="">—</option>
                      {costCenters.map((c) => (
                        <option key={c.id} value={c.id}>{c.name}</option>
                      ))}
                    </Select>
                  </Td>
                  <Td right>
                    <Input type="number" className="h-8 text-right fig" disabled={readOnly} value={l.amount || ""} onChange={(e) => updateLine(i, { amount: +e.target.value || 0 })} />
                  </Td>
                  {isPayment && (
                    <Td right>
                      <Input type="number" className="h-8 text-right fig" disabled={readOnly} value={l.tds || ""} onChange={(e) => updateLine(i, { tds: +e.target.value || 0 })} />
                    </Td>
                  )}
                  <Td>
                    <Input className="h-8" disabled={readOnly} value={l.remarks} onChange={(e) => updateLine(i, { remarks: e.target.value })} />
                  </Td>
                  <Td>
                    {!readOnly && form.lines.length > 1 && (
                      <Button variant="ghost" size="sm" className="h-8 w-8 p-0 text-muted-foreground hover:text-destructive" onClick={() => removeLine(i)}>
                        <Trash2 className="h-3.5 w-3.5" />
                      </Button>
                    )}
                  </Td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr className="ledger-rule-strong bg-muted/40">
                <td colSpan={3} className="px-4 py-2.5 text-right text-[11px] uppercase tracking-wider font-semibold text-muted-foreground">
                  {isPayment ? "Gross / TDS / Net" : "Total received"}
                </td>
                <td className="px-4 py-2.5 text-right fig font-medium">{money(totals.gross)}</td>
                {isPayment && <td className="px-4 py-2.5 text-right fig font-medium">{money(totals.tds)}</td>}
                <td colSpan={2} className="px-4 py-2.5 text-[12px] font-semibold" style={{ color: "var(--teal)" }}>
                  Net {money(totals.net)}
                </td>
              </tr>
            </tfoot>
          </table>
        </div>
        {!readOnly && (
          <Button variant="outline" size="sm" className="mt-3" onClick={addLine}>
            <Plus className="h-4 w-4 mr-1.5" />
            Add line
          </Button>
        )}

        <div className="mt-4 flex items-center gap-2 text-[12px] text-muted-foreground">
          {isPayment ? <Wallet className="h-4 w-4" /> : <ArrowDownCircle className="h-4 w-4" />}
          {isPayment
            ? "Posts: Dr payees, Cr TDS Payable (if any), Cr the selected bank/cash account."
            : "Posts: Dr the selected bank/cash account, Cr each party ledger."}
        </div>
      </Drawer>

      <QuickCreateLedger
        open={quickFor !== null}
        onClose={() => setQuickFor(null)}
        onCreated={(led) => {
          setLedgers((ls) => [...ls, led].sort((a, b) => a.name.localeCompare(b.name)));
          if (quickFor !== null) updateLine(quickFor, { ledger_id: led.id });
        }}
      />

      <ConfirmDialog
        open={!!toCancel}
        onClose={() => setToCancel(null)}
        title={`Cancel ${toCancel?.voucherNo}?`}
        desc="The voucher stays on record as cancelled and no longer affects the books."
        confirmLabel="Cancel voucher"
        onConfirm={cancelVoucher}
      />
    </PageHeader>
  );
}
