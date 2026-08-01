import { useEffect, useMemo, useState } from "react";
import { useLocation } from "react-router-dom";
import { Plus, Trash2, CheckCircle, Sparkles } from "lucide-react";
import { api, envelopeOk, envelopeMessage, envelopeResult } from "../lib/api";
import { useAuth } from "../auth/AuthContext";
import { useToast } from "../components/toast";
import { money, fmtDate } from "../lib/format";
import { useHotkeys } from "../lib/hotkeys";
import { QuickCreateParty, QuickCreateItem } from "../components/QuickCreate";
import {
  loadVoucherRefs,
  findLedgerByName,
  partyName,
  gstSplit,
  round2,
  finalizeLines,
  type LedgerLite,
  type PartyLite,
  type ItemLite,
} from "../lib/vouchers";
import {
  Button,
  Field,
  Input,
  Select,
  Checkbox,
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
interface ItemLine {
  item_id: string;
  description: string;
  hsn: string;
  qty: number;
  rate: number;
  gst_rate: number;
}

function emptyLine(): ItemLine {
  return { item_id: "", description: "", hsn: "", qty: 1, rate: 0, gst_rate: 18 };
}
function emptyForm() {
  return {
    id: null as string | null,
    status: "DRAFT",
    voucher_date: new Date().toISOString().slice(0, 10),
    party_id: "",
    invoice_no: "",
    place_of_supply: "",
    inter_state: false,
    narration: "",
    lines: [emptyLine()],
  };
}
type FormT = ReturnType<typeof emptyForm>;

export function TradeVoucher({ kind }: { kind: "SALES" | "PURCHASE" }) {
  const isSales = kind === "SALES";
  const Title = isSales ? "Sales Voucher" : "Purchase Voucher";
  const partyWord = isSales ? "Customer" : "Supplier";
  const partyGroup = isSales ? "C" : "V";
  const { can } = useAuth();
  const { toast } = useToast();
  const loc = useLocation();
  const canWrite = can("VOUCHER", "write");
  const canCancel = can("VOUCHER", "delete");
  const canQuickParty = can(isSales ? "CUSTOMER" : "VENDOR", "write");
  const canQuickItem = can("ITEMS", "write");

  const [vouchers, setVouchers] = useState<Voucher[]>([]);
  const [ledgers, setLedgers] = useState<LedgerLite[]>([]);
  const [parties, setParties] = useState<PartyLite[]>([]);
  const [items, setItems] = useState<ItemLite[]>([]);
  const [gstRates, setGstRates] = useState<{ rate: number }[]>([]);
  const [loading, setLoading] = useState(true);
  const [q, setQ] = useState("");
  const [drawer, setDrawer] = useState(false);
  const [form, setForm] = useState<FormT>(emptyForm());
  const [submitted, setSubmitted] = useState(false);
  const [saving, setSaving] = useState(false);
  const [toCancel, setToCancel] = useState<Voucher | null>(null);
  const [quickParty, setQuickParty] = useState(false);
  const [quickItemFor, setQuickItemFor] = useState<number | null>(null);

  const partyOptions = useMemo(
    () => parties.filter((p) => p.key_group === partyGroup || p.key_group === "B"),
    [parties, partyGroup]
  );

  async function load() {
    setLoading(true);
    const [vr, refs] = await Promise.all([api.get(`/vouchers?voucher_type=${kind}`), loadVoucherRefs()]);
    setVouchers(envelopeResult<Voucher[]>(vr) || []);
    setLedgers(refs.ledgers);
    setParties(refs.parties);
    setItems(refs.items);
    setGstRates(refs.gstRates.length ? refs.gstRates : [{ rate: 0 }, { rate: 5 }, { rate: 12 }, { rate: 18 }, { rate: 28 }]);
    setLoading(false);
  }
  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [kind]);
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
    let taxable = 0, cgst = 0, sgst = 0, igst = 0;
    for (const l of form.lines) {
      const t = round2((Number(l.qty) || 0) * (Number(l.rate) || 0));
      taxable += t;
      const s = gstSplit(t, Number(l.gst_rate) || 0, form.inter_state);
      cgst += s.cgst; sgst += s.sgst; igst += s.igst;
    }
    taxable = round2(taxable); cgst = round2(cgst); sgst = round2(sgst); igst = round2(igst);
    const raw = round2(taxable + cgst + sgst + igst);
    const grand = Math.round(raw);
    const roundOff = round2(grand - raw);
    return { taxable, cgst, sgst, igst, tax: round2(cgst + sgst + igst), raw, grand, roundOff };
  }, [form.lines, form.inter_state]);

  const readOnly = !!form.id && form.status !== "DRAFT";

  function openNew() {
    setForm(emptyForm());
    setSubmitted(false);
    setDrawer(true);
  }
  function openRow(v: Voucher) {
    // Sales/Purchase are posted as balanced ledger lines; show read-only summary
    // by reconstructing from details is lossy, so just show header + allow cancel.
    setForm({
      ...emptyForm(),
      id: v.id,
      status: v.voucherStatus,
      voucher_date: v.voucherDate,
      invoice_no: v.referenceNo || "",
      narration: v.narration || "",
    });
    setSubmitted(false);
    setDrawer(true);
  }

  function updateLine(i: number, patch: Partial<ItemLine>) {
    setForm((f) => ({ ...f, lines: f.lines.map((l, idx) => (idx === i ? { ...l, ...patch } : l)) }));
  }
  function addLine() {
    setForm((f) => ({ ...f, lines: [...f.lines, emptyLine()] }));
  }
  function removeLine(i: number) {
    setForm((f) => ({ ...f, lines: f.lines.filter((_, idx) => idx !== i) }));
  }

  function need(name: string): LedgerLite | undefined {
    return findLedgerByName(ledgers, name);
  }

  function buildDetails(): { ok: boolean; details?: any[]; error?: string } {
    const party = partyOptions.find((p) => p.id === form.party_id);
    if (!party?.ledger_id) return { ok: false, error: `${partyWord} has no linked ledger` };
    const salesAcct = need("Sales Account");
    const purchaseAcct = need("Purchase Account");
    const cgstL = need(isSales ? "Output CGST" : "Input CGST");
    const sgstL = need(isSales ? "Output SGST" : "Input SGST");
    const igstL = need(isSales ? "Output IGST" : "Input IGST");
    const roundL = need("Round Off");
    const revenueLedger = isSales ? salesAcct : purchaseAcct;
    if (!revenueLedger) return { ok: false, error: `Missing system ledger: ${isSales ? "Sales Account" : "Purchase Account"}` };

    const rows: Array<{ ledger_id: string; debit_amount: number; credit_amount: number; remarks?: string | null }> = [];
    if (isSales) {
      rows.push({ ledger_id: party.ledger_id, debit_amount: totals.grand, credit_amount: 0, remarks: form.invoice_no || null });
      rows.push({ ledger_id: revenueLedger.id, debit_amount: 0, credit_amount: totals.taxable, remarks: "Taxable value" });
      if (totals.cgst > 0 && cgstL) rows.push({ ledger_id: cgstL.id, debit_amount: 0, credit_amount: totals.cgst, remarks: "CGST" });
      if (totals.sgst > 0 && sgstL) rows.push({ ledger_id: sgstL.id, debit_amount: 0, credit_amount: totals.sgst, remarks: "SGST" });
      if (totals.igst > 0 && igstL) rows.push({ ledger_id: igstL.id, debit_amount: 0, credit_amount: totals.igst, remarks: "IGST" });
    } else {
      rows.push({ ledger_id: revenueLedger.id, debit_amount: totals.taxable, credit_amount: 0, remarks: "Taxable value" });
      if (totals.cgst > 0 && cgstL) rows.push({ ledger_id: cgstL.id, debit_amount: totals.cgst, credit_amount: 0, remarks: "CGST" });
      if (totals.sgst > 0 && sgstL) rows.push({ ledger_id: sgstL.id, debit_amount: totals.sgst, credit_amount: 0, remarks: "SGST" });
      if (totals.igst > 0 && igstL) rows.push({ ledger_id: igstL.id, debit_amount: totals.igst, credit_amount: 0, remarks: "IGST" });
      rows.push({ ledger_id: party.ledger_id, debit_amount: 0, credit_amount: totals.grand, remarks: form.invoice_no || null });
    }
    // Absorb sub-rupee rounding into Round Off to keep the voucher balanced.
    const dr = round2(rows.reduce((s, r) => s + r.debit_amount, 0));
    const cr = round2(rows.reduce((s, r) => s + r.credit_amount, 0));
    const diff = round2(dr - cr);
    if (Math.abs(diff) >= 0.01 && roundL) {
      if (diff > 0) rows.push({ ledger_id: roundL.id, debit_amount: 0, credit_amount: diff, remarks: "Round off" });
      else rows.push({ ledger_id: roundL.id, debit_amount: -diff, credit_amount: 0, remarks: "Round off" });
    }
    return { ok: true, details: finalizeLines(rows) };
  }

  function validate(): { ok: boolean; details?: any[] } {
    setSubmitted(true);
    if (!form.voucher_date) return { ok: false };
    if (!form.party_id) {
      toast({ title: `Select a ${partyWord.toLowerCase()}`, tone: "error" });
      return { ok: false };
    }
    if (form.lines.every((l) => !((Number(l.qty) || 0) * (Number(l.rate) || 0) > 0))) {
      toast({ title: "Add at least one line with quantity and rate", tone: "error" });
      return { ok: false };
    }
    const built = buildDetails();
    if (!built.ok) {
      toast({ title: "Could not build entry", desc: built.error, tone: "error" });
      return { ok: false };
    }
    return { ok: true, details: built.details };
  }

  async function persist(): Promise<string | null> {
    const v = validate();
    if (!v.ok) return null;
    setSaving(true);
    const lineDesc = form.lines
      .map((l) => l.description || items.find((it) => String(it.id) === l.item_id)?.item_name)
      .filter(Boolean)
      .join(", ");
    const payload = {
      voucher_date: form.voucher_date,
      reference_no: (form.invoice_no || "").slice(0, 50) || null,
      narration: (form.narration || lineDesc || "").slice(0, 50) || null,
      details: v.details,
    };
    const r = form.id
      ? await api.put(`/vouchers/${form.id}`, payload)
      : await api.post(`/vouchers?voucher_type=${kind}`, payload);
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

  return (
    <PageHeader
      title={Title}
      sub={isSales ? "Customer invoices with automatic GST split (CGST/SGST or IGST)" : "Vendor bills with input GST credit"}
      actions={
        canWrite && (
          <Button size="sm" onClick={() => openNew()} title="Ctrl+N">
            <Plus className="h-4 w-4 mr-1.5" />
            New {isSales ? "invoice" : "bill"}
          </Button>
        )
      }
    >
      <Panel pad={false} title={`${filtered.length} ${isSales ? "invoices" : "bills"}`} right={<SearchBox value={q} onChange={setQ} placeholder="Search no, ref, narration" />}>
        {loading ? (
          <Spinner />
        ) : (
          <TableWrap>
            <thead>
              <tr>
                <Th>Voucher</Th>
                <Th>Date</Th>
                <Th>Invoice ref</Th>
                <Th>Narration</Th>
                <Th right>Amount</Th>
                <Th className="w-28">Status</Th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 && <EmptyRow colSpan={6} text={`No ${isSales ? "sales" : "purchase"} vouchers yet.`} />}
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
        title={form.id ? `${form.status.toLowerCase()} ${isSales ? "invoice" : "bill"}` : `New ${isSales ? "sales invoice" : "purchase bill"}`}
        desc={readOnly ? "Posted vouchers are read-only. Cancel to reverse." : "GST splits automatically. Ctrl+S saves a draft."}
        footer={
          <>
            {form.id && form.status !== "CANCELLED" && canCancel && (
              <Button variant="outline" className="mr-auto text-destructive border-destructive/40 hover:text-destructive" onClick={() => setToCancel(vouchers.find((v) => v.id === form.id) || null)}>
                Cancel voucher
              </Button>
            )}
            <Button variant="outline" onClick={() => setDrawer(false)}>Close</Button>
            {!readOnly && !form.id && canWrite && (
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
        {form.id ? (
          <div className="text-sm text-muted-foreground">
            This {isSales ? "invoice" : "bill"} is <strong>{form.status.toLowerCase()}</strong>. Line-level editing of posted
            trade vouchers is disabled to protect the audit trail — cancel and re-enter if a correction is needed.
          </div>
        ) : (
          <>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-4">
              <Field label={partyWord} required className="md:col-span-2" error={submitted && !form.party_id ? "Required" : undefined}>
                <div className="flex gap-2">
                  <Select value={form.party_id} onChange={(e) => setForm({ ...form, party_id: e.target.value })}>
                    <option value="">Select {partyWord.toLowerCase()}</option>
                    {partyOptions.map((p) => (
                      <option key={p.id} value={p.id}>{partyName(p)}</option>
                    ))}
                  </Select>
                  {canQuickParty && (
                    <Button variant="outline" size="sm" className="shrink-0" onClick={() => setQuickParty(true)}>
                      <Plus className="h-4 w-4" />
                    </Button>
                  )}
                </div>
              </Field>
              <Field label="Invoice / bill no">
                <Input className="mono" value={form.invoice_no} onChange={(e) => setForm({ ...form, invoice_no: e.target.value })} />
              </Field>
              <Field label="Date" required>
                <Input type="date" value={form.voucher_date} onChange={(e) => setForm({ ...form, voucher_date: e.target.value })} />
              </Field>
              <Field label="Place of supply">
                <Input value={form.place_of_supply} onChange={(e) => setForm({ ...form, place_of_supply: e.target.value })} placeholder="e.g. Tamil Nadu" />
              </Field>
              <Field label="Tax type" className="md:col-span-3">
                <label className="flex items-center gap-2 h-9 text-[13px] cursor-pointer">
                  <Checkbox checked={form.inter_state} onChange={(e) => setForm({ ...form, inter_state: e.target.checked })} />
                  Inter-state supply (IGST). Leave unchecked for intra-state (CGST + SGST).
                </label>
              </Field>
            </div>

            <div className="rounded-md border border-border overflow-hidden">
              <table className="w-full text-[13px]">
                <thead>
                  <tr>
                    <Th className="w-10">#</Th>
                    <Th>Item / description</Th>
                    <Th className="w-24">HSN/SAC</Th>
                    <Th right className="w-20">Qty</Th>
                    <Th right className="w-28">Rate</Th>
                    <Th right className="w-24">GST %</Th>
                    <Th right className="w-28">Taxable</Th>
                    <Th className="w-10" />
                  </tr>
                </thead>
                <tbody>
                  {form.lines.map((l, i) => {
                    const taxable = round2((Number(l.qty) || 0) * (Number(l.rate) || 0));
                    return (
                      <tr key={i} className="align-top">
                        <Td className="mono text-muted-foreground">{i + 1}</Td>
                        <Td>
                          <div className="flex gap-1.5">
                            <Select
                              className="h-8"
                              value={l.item_id}
                              onChange={(e) => {
                                if (e.target.value === "__create__") { setQuickItemFor(i); return; }
                                const it = items.find((x) => String(x.id) === e.target.value);
                                updateLine(i, {
                                  item_id: e.target.value,
                                  description: it?.item_name || l.description,
                                  hsn: it?.hsn_sac || l.hsn,
                                  rate: (isSales ? it?.sale_rate : it?.purchase_rate) || l.rate,
                                  gst_rate: it?.gst_percent ?? l.gst_rate,
                                });
                              }}
                            >
                              <option value="">Free text</option>
                              {canQuickItem && <option value="__create__">＋ New item…</option>}
                              {items.map((it) => (
                                <option key={it.id} value={String(it.id)}>{it.item_name}</option>
                              ))}
                            </Select>
                          </div>
                          <Input className="h-8 mt-1" placeholder="Description" value={l.description} onChange={(e) => updateLine(i, { description: e.target.value })} />
                        </Td>
                        <Td>
                          <Input className="h-8 mono" value={l.hsn} onChange={(e) => updateLine(i, { hsn: e.target.value })} />
                        </Td>
                        <Td right>
                          <Input type="number" className="h-8 text-right fig" value={l.qty || ""} onChange={(e) => updateLine(i, { qty: +e.target.value || 0 })} />
                        </Td>
                        <Td right>
                          <Input type="number" className="h-8 text-right fig" value={l.rate || ""} onChange={(e) => updateLine(i, { rate: +e.target.value || 0 })} />
                        </Td>
                        <Td right>
                          <Select className="h-8" value={String(l.gst_rate)} onChange={(e) => updateLine(i, { gst_rate: +e.target.value })}>
                            {gstRates.map((g) => (
                              <option key={g.rate} value={g.rate}>{g.rate}%</option>
                            ))}
                          </Select>
                        </Td>
                        <Td right className="fig">{money(taxable)}</Td>
                        <Td>
                          {form.lines.length > 1 && (
                            <Button variant="ghost" size="sm" className="h-8 w-8 p-0 text-muted-foreground hover:text-destructive" onClick={() => removeLine(i)}>
                              <Trash2 className="h-3.5 w-3.5" />
                            </Button>
                          )}
                        </Td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            <Button variant="outline" size="sm" className="mt-3" onClick={addLine}>
              <Plus className="h-4 w-4 mr-1.5" />
              Add line
            </Button>

            <div className="mt-4 grid sm:grid-cols-2 gap-4">
              <div className="flex items-start gap-2 text-[12px] text-muted-foreground">
                <Sparkles className="h-4 w-4 mt-0.5 shrink-0" />
                {isSales
                  ? "Posts: Dr customer, Cr Sales Account + Output GST, with rounding to Round Off."
                  : "Posts: Dr Purchase Account + Input GST, Cr supplier, with rounding to Round Off."}
              </div>
              <div className="rounded-md border border-border bg-muted/30 p-3 space-y-1 text-[13px]">
                <Row l="Taxable value" v={totals.taxable} />
                {!form.inter_state && <Row l="CGST" v={totals.cgst} />}
                {!form.inter_state && <Row l="SGST" v={totals.sgst} />}
                {form.inter_state && <Row l="IGST" v={totals.igst} />}
                {totals.roundOff !== 0 && <Row l="Round off" v={totals.roundOff} />}
                <div className="flex justify-between pt-1.5 ledger-rule font-semibold">
                  <span>Grand total</span>
                  <span className="fig">{money(totals.grand)}</span>
                </div>
              </div>
            </div>
          </>
        )}
      </Drawer>

      <QuickCreateParty
        open={quickParty}
        onClose={() => setQuickParty(false)}
        kind={partyGroup as "C" | "V"}
        onCreated={(p) => {
          setParties((ps) => [...ps, p]);
          setForm((f) => ({ ...f, party_id: p.id }));
        }}
      />
      <QuickCreateItem
        open={quickItemFor !== null}
        onClose={() => setQuickItemFor(null)}
        onCreated={(it) => {
          setItems((xs) => [...xs, it]);
          if (quickItemFor !== null)
            updateLine(quickItemFor, {
              item_id: String(it.id),
              description: it.item_name,
              hsn: it.hsn_sac || "",
              gst_rate: it.gst_percent ?? 18,
            });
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

function Row({ l, v }: { l: string; v: number }) {
  return (
    <div className="flex justify-between">
      <span className="text-muted-foreground">{l}</span>
      <span className="fig">{money(v)}</span>
    </div>
  );
}
