import { useState, useRef, useMemo, useEffect } from "react";
import { Sparkles, Upload, Loader2, AlertTriangle, CheckCircle2, FileText, Table as TableIcon, Pencil, Plus, Trash2 } from "lucide-react";
import { Button, Field, Input, Select, Badge, Checkbox } from "./ui";
import { getActiveCompanyId, getToken, api, envelopeResult } from "../lib/api";
import { loadVoucherRefs, loadActiveVoucherTypes, gstSplit, round2, partyName, type ConfiguredVoucherType, type PartyLite, type ItemLite } from "../lib/vouchers";
import { money } from "../lib/format";

type ExtractedFields = {
  doc_type: string;
  doc_category: string;
  confidence: number;
  voucher_date: string;
  invoice_no: string;
  place_of_supply: string;
  inter_state: boolean;
  seller_gstin: string;
  buyer_gstin: string;
  gstins: string[];
  pans: string[];
  party_name: string;
  seller_name?: string;
  buyer_name?: string;
  cheque_no: string;
  ifsc: string;
  bank_name?: string;
  account_no?: string;
  lines: { description: string; hsn: string; qty: number; rate: number; gst_rate: number; amount?: number }[];
  totals: Record<string, number>;
  grand_total?: number;
  narration: string;
};

type ExtractResult = {
  vault_id: string | null;
  file_name: string;
  doc_type: string;
  doc_category: string;
  confidence: number;
  fields: ExtractedFields;
  validation_errors: Record<string, string>;
  tables: { headers: string[]; rows: string[][]; markdown?: string }[];
  markdown: string;
  processing_time_ms: number;
  page_count: number;
  fallback_used?: string | null;
};

export function AiExtractModal({
  open,
  onClose,
  onAutoFill,
  voucherKind,
  title = "AI Mode — Extract & Review",
}: {
  open: boolean;
  onClose: () => void;
  onAutoFill: (result: ExtractResult, editedFields: ExtractedFields) => void;
  voucherKind?: string; // SALES/PURCHASE/PAYMENT/RECEIPT/JOURNAL
  title?: string;
}) {
  const [file, setFile] = useState<File | null>(null);
  const [dragOver, setDragOver] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<ExtractResult | null>(null);
  const [edited, setEdited] = useState<ExtractedFields | null>(null);
  const [tab, setTab] = useState<"edit" | "markdown" | "tables">("edit");
  const inputRef = useRef<HTMLInputElement>(null);
  const isTrade = voucherKind === "SALES" || voucherKind === "PURCHASE";
  const [tradeVoucherTypes, setTradeVoucherTypes] = useState<ConfiguredVoucherType[]>([]);
  const [tradeParties, setTradeParties] = useState<PartyLite[]>([]);
  const [tradeItems, setTradeItems] = useState<ItemLite[]>([]);
  const [tradeGstRates, setTradeGstRates] = useState<{rate:number}[]>([]);
  // keep place/inter_state in sync with edited for trade


  const confidenceTone = useMemo(() => {
    if (!result) return "muted" as const;
    if (result.confidence >= 0.75) return "ok" as const;
    if (result.confidence >= 0.5) return "warn" as const;
    return "bad" as const;
  }, [result]);

  // Clear stale extraction when switching voucherKind or re-entering page (fixes "last file still visible" on Purchase)
  useEffect(() => {
    setResult(null);
    setEdited(null);
    setFile(null);
    setError(null);
    setTab("edit");
  }, [voucherKind]);

  // Also clear when modal closes
  useEffect(() => {
    if (!open) {
      // keep result for next open? No — clear on close per user request
      // delay to allow close animation
      const t = setTimeout(() => {
        setResult(null);
        setEdited(null);
        setFile(null);
        setError(null);
      }, 300);
      return () => clearTimeout(t);
    }
  }, [open]);

  const [savingDraft, setSavingDraft] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const handleCancel = () => {
    setResult(null);
    setEdited(null);
    setFile(null);
    setError(null);
    onClose();
  };

  const handleDelete = async () => {
    if (!result?.vault_id) {
      handleCancel();
      return;
    }
    setDeleting(true);
    try {
      const tok = getToken();
      const cid = getActiveCompanyId();
      const headers: Record<string,string> = {};
      if (tok) headers["Authorization"] = `Bearer ${tok}`;
      if (cid) headers["X-Company-Id"] = cid;
      await fetch(`/api/documents/vault/${result.vault_id}`, { method: "DELETE", headers });
    } catch {}
    setDeleting(false);
    handleCancel();
  };

  const handleSaveDraft = async () => {
    if (!result || !edited) return;
    setSavingDraft(true);
    try {
      // For trade, build voucher payload similar to TradeVoucher persist and POST as DRAFT
      if (isTrade) {
        // Resolve party
        const party = tradeParties.find(p => partyName(p).toLowerCase() === edited.party_name.toLowerCase());
        if (!party) {
          throw new Error(`Select a ${voucherKind==="PURCHASE"?"supplier":"customer"} (no ledger for "${edited.party_name}")`);
        }
        const voucherType = tradeVoucherTypes[0];
        if (!voucherType) throw new Error("No Voucher Type configured for " + voucherKind);
        // Build lines totals like TradeVoucher
        let taxable=0,cgst=0,sgst=0,igst=0;
        for(const l of edited.lines){
          const t = round2((Number(l.qty)||0)*(Number(l.rate)||0));
          taxable+=t;
          const s = gstSplit(t, Number(l.gst_rate)||0, !!edited.inter_state);
          cgst+=s.cgst; sgst+=s.sgst; igst+=s.igst;
        }
        taxable=round2(taxable); cgst=round2(cgst); sgst=round2(sgst); igst=round2(igst);
        // Need ledgers for system accounts — fetch via API if not already
        const tok = getToken(); const cid = getActiveCompanyId();
        const headers: Record<string,string> = {"Content-Type":"application/json"};
        if (tok) headers["Authorization"] = `Bearer ${tok}`;
        if (cid) headers["X-Company-Id"] = cid;
        // Use same mapping as TradeVoucher.buildDetails would — let backend validate
        // For draft we can post via /api/vouchers with built details if we have ledger ids, otherwise fallback to simple Auto-Fill
        // Simpler: trigger Auto-Fill and let parent save — but we want direct draft
        // Build details manually by reusing party ledger + system ledgers (fetch ledgers)
        const ledgersRes = await fetch("/api/ledgers", { headers });
        const ledgersJson = await ledgersRes.json().catch(()=>null);
        const ledgers: any[] = ledgersJson?.result || [];
        const findLedger = (name:string)=> ledgers.find((l:any)=> (l.name||"").toLowerCase()===name.toLowerCase());
        const salesAcct = findLedger("Sales Account");
        const purchaseAcct = findLedger("Purchase Account");
        const cgstL = findLedger(voucherKind==="SALES"?"Output CGST":"Input CGST");
        const sgstL = findLedger(voucherKind==="SALES"?"Output SGST":"Input SGST");
        const igstL = findLedger(voucherKind==="SALES"?"Output IGST":"Input IGST");
        const revenueLedger = voucherKind==="SALES" ? salesAcct : purchaseAcct;
        if (!revenueLedger || !party?.ledger_id) throw new Error("Missing system ledger or party ledger");
        const rows:any[] = [];
        if (voucherKind==="SALES") {
          rows.push({ ledger_id: party.ledger_id, debit_amount: Math.round(taxable+cgst+sgst+igst), credit_amount:0, remarks: edited.invoice_no||null });
          rows.push({ ledger_id: revenueLedger.id, debit_amount:0, credit_amount: taxable, remarks:"Taxable" });
          if(cgst>0 && cgstL) rows.push({ ledger_id: cgstL.id, debit_amount:0, credit_amount:cgst, remarks:"CGST"});
          if(sgst>0 && sgstL) rows.push({ ledger_id: sgstL.id, debit_amount:0, credit_amount:sgst, remarks:"SGST"});
          if(igst>0 && igstL) rows.push({ ledger_id: igstL.id, debit_amount:0, credit_amount:igst, remarks:"IGST"});
        } else {
          rows.push({ ledger_id: revenueLedger.id, debit_amount: taxable, credit_amount:0, remarks:"Taxable"});
          if(cgst>0 && cgstL) rows.push({ ledger_id: cgstL.id, debit_amount:cgst, credit_amount:0, remarks:"CGST"});
          if(sgst>0 && sgstL) rows.push({ ledger_id: sgstL.id, debit_amount:sgst, credit_amount:0, remarks:"SGST"});
          if(igst>0 && igstL) rows.push({ ledger_id: igstL.id, debit_amount:igst, credit_amount:0, remarks:"IGST"});
          rows.push({ ledger_id: party.ledger_id, debit_amount:0, credit_amount: Math.round(taxable+cgst+sgst+igst), remarks: edited.invoice_no||null});
        }
        const details = rows.map((r,i)=>({ line_no:i+1, ledger_id:r.ledger_id, debit_amount:r.debit_amount, credit_amount:r.credit_amount, remarks:r.remarks }));
        const payload = { voucher_date: edited.voucher_date || new Date().toISOString().slice(0,10), reference_no: (edited.invoice_no||"").slice(0,50)||null, narration: (edited.narration||"").slice(0,50)||null, details };
        const res = await fetch(`/api/vouchers?voucher_type=${voucherKind}&voucher_type_id=${encodeURIComponent(voucherType.id)}`, { method:"POST", headers, body: JSON.stringify(payload) });
        const j = await res.json();
        if (!res.ok || j.status==="ERROR") throw new Error(j.message || "Save draft failed");
        // Also mark vault as POSTED if needed
        alert(`Draft saved: ${j.result?.voucherNo || j.result?.id || "OK"}`);
        handleCancel();
        return;
      }
      // Generic fallback: Auto-Fill then let user save
      onAutoFill(result, edited);
      onClose();
    } catch(e:any){
      setError(e.message || String(e));
    } finally {
      setSavingDraft(false);
    }
  };

  // Load trade refs when modal opens for SALES/PURCHASE (mirrors TradeVoucher)
  useEffect(() => {
    if (!open || !isTrade) return;
    let cancelled = false;
    (async () => {
      try {
        const [refs, vts] = await Promise.all([loadVoucherRefs(), loadActiveVoucherTypes(voucherKind as any)]);
        if (!cancelled) {
          setTradeParties(refs.parties);
          setTradeItems(refs.items);
          setTradeGstRates(refs.gstRates.length ? refs.gstRates : [{rate:0},{rate:5},{rate:12},{rate:18},{rate:28}]);
          setTradeVoucherTypes(vts);
        }
      } catch {}
    })();
    return () => { cancelled = true; };
  }, [open, isTrade, voucherKind]);

  if (!open) return null;

  const doExtract = async (f: File) => {
    setLoading(true);
    setError(null);
    setResult(null);
    setEdited(null);
    try {
      const fd = new FormData();
      fd.append("file", f);
      if (voucherKind) fd.append("voucher_kind", voucherKind);
      const tok = getToken();
      const cid = getActiveCompanyId();
      const headers: Record<string, string> = {};
      if (tok) headers["Authorization"] = `Bearer ${tok}`;
      if (cid) headers["X-Company-Id"] = cid;
      const res = await fetch("/api/documents/extract", { method: "POST", headers, body: fd });
      const j = await res.json();
      if (!res.ok || j.status === "ERROR") throw new Error(j.message || `HTTP ${res.status}`);
      const r: ExtractResult = j.result;
      setResult(r);
      setEdited(structuredClone(r.fields));
      setTab("edit");
    } catch (e: any) {
      setError(e.message || String(e));
    } finally {
      setLoading(false);
    }
  };

  const handleFiles = (files: FileList | null) => {
    if (!files || files.length === 0) return;
    const f = files[0];
    setFile(f);
    doExtract(f);
  };

  const updateLine = (i: number, patch: Partial<ExtractedFields["lines"][number]>) => {
    if (!edited) return;
    const next = { ...edited, lines: edited.lines.map((l, idx) => (idx === i ? { ...l, ...patch } : l)) };
    setEdited(next);
  };
  const addLine = () => {
    if (!edited) return;
    setEdited({ ...edited, lines: [...edited.lines, { description: "", hsn: "", qty: 1, rate: 0, gst_rate: 18 }] });
  };
  const removeLine = (i: number) => {
    if (!edited) return;
    setEdited({ ...edited, lines: edited.lines.filter((_, idx) => idx !== i) });
  };

  return (
    <div className="fixed inset-0 z-[70] flex flex-col">
      <div className="absolute inset-0 bg-black/50" onClick={onClose} />
      <div className="relative z-10 flex-1 flex flex-col min-h-0 max-h-[92vh] mt-auto sm:mt-10 sm:mb-10 sm:mx-auto sm:w-[96vw] sm:max-w-[900px] bg-background rounded-t-lg sm:rounded-lg shadow-xl overflow-hidden">
        {/* header */}
        <div className="px-5 py-4 border-b flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="h-8 w-8 rounded-md bg-primary text-primary-foreground grid place-items-center"><Sparkles className="h-4 w-4" /></div>
            <div>
              <h3 className="font-semibold text-[15px] leading-none">{title}</h3>
              <p className="text-xs text-muted-foreground mt-0.5">{voucherKind ? `${voucherKind} • ` : ""}Upload → Preview & Edit → Auto-Fill. Offline CPU mode.</p>
            </div>
          </div>
          <button onClick={onClose} className="text-muted-foreground hover:text-foreground text-sm px-2 py-1">✕</button>
        </div>

        {/* body */}
        <div className="flex-1 min-h-0 overflow-auto p-5 space-y-4">
          {!result && (
            <div
              onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
              onDragLeave={() => setDragOver(false)}
              onDrop={(e) => { e.preventDefault(); setDragOver(false); handleFiles(e.dataTransfer.files); }}
              onClick={() => inputRef.current?.click()}
              className={`rounded-lg border-2 border-dashed p-8 text-center cursor-pointer transition-colors ${dragOver ? "border-primary bg-primary/5" : "border-border hover:bg-muted/30"}`}
            >
              <Upload className="h-7 w-7 mx-auto text-muted-foreground mb-2" />
              <p className="text-sm font-medium">Drop invoice / bill / receipt here</p>
              <p className="text-xs text-muted-foreground mt-1">PDF, JPG, PNG, CSV, XLSX, JSON, XML, TXT, ZIP — up to 25MB. Batch ZIP supported.</p>
              <p className="text-xs text-muted-foreground mt-1">Offline: no internet after install, vault audit saved.</p>
              <Button size="sm" variant="outline" className="mt-3" type="button">Choose file</Button>
              <input ref={inputRef} type="file" className="hidden" accept=".pdf,.jpg,.jpeg,.png,.csv,.xlsx,.xls,.json,.xml,.txt,.zip" onChange={(e) => handleFiles(e.target.files)} />
              {file && <p className="text-xs mt-2 text-muted-foreground">{file.name} • {(file.size / 1024).toFixed(0)} KB</p>}
            </div>
          )}

          {loading && (
            <div className="flex items-center gap-3 p-4 rounded-md bg-muted/40 border">
              <Loader2 className="h-5 w-5 animate-spin" />
              <div className="text-sm">
                <div className="font-medium">Docling is extracting…</div>
                <div className="text-xs text-muted-foreground">FAST CPU mode (≤8GB RAM). Native PDFs use PyMuPDF fallback.</div>
              </div>
            </div>
          )}

          {error && (
            <div className="flex gap-2 p-3 rounded-md bg-[var(--red-soft)] text-[var(--red)] text-sm border border-[var(--red)]/20">
              <AlertTriangle className="h-4 w-4 mt-0.5 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {result && edited && (
            <>
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <Badge tone={confidenceTone}>Confidence {(result.confidence * 100).toFixed(0)}%</Badge>
                <Badge tone="muted">{result.doc_type}</Badge>
                <Badge tone="muted">{result.doc_category}</Badge>
                {result.fallback_used && <Badge tone="warn">fallback: {result.fallback_used}</Badge>}
                <span className="text-muted-foreground">{result.page_count} page(s) • {result.processing_time_ms} ms</span>
                <Button size="sm" variant="ghost" className="ml-auto h-7" onClick={() => { setResult(null); setEdited(null); setFile(null); }}>← Re-upload</Button>
              </div>

              {Object.keys(result.validation_errors).length > 0 && (
                <div className="rounded-md border border-amber-200 bg-amber-50 p-3 text-xs space-y-1">
                  {Object.entries(result.validation_errors).map(([k, v]) => (
                    <div key={k} className="flex gap-1.5 text-amber-800"><AlertTriangle className="h-3.5 w-3.5 mt-0.5" /> <span><b>{k}:</b> {v}</span></div>
                  ))}
                  <div className="text-amber-700">Yellow fields need attention before Auto-Fill. You can still fill and correct in the form.</div>
                </div>
              )}

              <div className="flex gap-1 border-b">
                {(["edit", "markdown", "tables"] as const).map((t) => (
                  <button key={t} onClick={() => setTab(t)} className={`px-3 py-2 text-xs font-medium flex items-center gap-1 ${tab === t ? "border-b-2 border-primary text-foreground" : "text-muted-foreground"}`}>
                    {t === "edit" ? <><Pencil className="h-3.5 w-3.5" /> Edit & Verify</> : t === "markdown" ? <><FileText className="h-3.5 w-3.5" /> Markdown</> : <><TableIcon className="h-3.5 w-3.5" /> Tables</>}
                  </button>
                ))}
              </div>

              {tab === "edit" && (
                isTrade ? (
                  // Mirrors TradeVoucher New form exactly — same fields, same look
                  <div className="space-y-4">
                    {/* Hidden doc meta kept for vault, but form fields match New Invoice drawer */}
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                      <Field label="Doc type" className="hidden"><Input value={edited.doc_type} onChange={(e)=>setEdited({...edited, doc_type:e.target.value})} /></Field>
                      <Field label="Voucher Type" className="md:col-span-2">
                        <Select value={tradeVoucherTypes.find(vt=>vt.name.toLowerCase().includes(edited.doc_type.toLowerCase().includes('purchase')?'purchase':'sales'))?.id || ""} onChange={()=>{}}>
                          <option value="">Auto (from document)</option>
                          {tradeVoucherTypes.map(vt=><option key={vt.id} value={vt.id}>{vt.name}</option>)}
                        </Select>
                      </Field>
                      <Field label={voucherKind==="PURCHASE"?"Supplier":"Customer"} className="md:col-span-2">
                        <Select value={tradeParties.find(p=> partyName(p).toLowerCase()===edited.party_name.toLowerCase())?.id || ""} onChange={(e)=>{
                          const p = tradeParties.find(x=>x.id===e.target.value);
                          if(p) setEdited({...edited, party_name: partyName(p)});
                        }}>
                          <option value="">Select {voucherKind==="PURCHASE"?"supplier":"customer"} — {edited.party_name || "hint from document"}</option>
                          {tradeParties.filter(p=> voucherKind==="SALES" ? (p.key_group==="C"||p.key_group==="B") : (p.key_group==="V"||p.key_group==="B")).map(p=><option key={p.id} value={p.id}>{partyName(p)} {(p.gstin?"· "+p.gstin:"")}</option>)}
                        </Select>
                      </Field>
                      <Field label="Invoice / bill no" error={result.validation_errors.invoice_no?"Missing":undefined}><Input className={`mono ${result.validation_errors.invoice_no?"border-amber-400":""}`} value={edited.invoice_no} onChange={(e)=>setEdited({...edited, invoice_no:e.target.value})} /></Field>
                      <Field label="Date" error={result.validation_errors.voucher_date?"Missing":undefined}><Input type="date" className={result.validation_errors.voucher_date?"border-amber-400":""} value={edited.voucher_date} onChange={(e)=>setEdited({...edited, voucher_date:e.target.value})} /></Field>
                      <Field label="Place of Supply"><Input value={edited.place_of_supply} onChange={(e)=>setEdited({...edited, place_of_supply:e.target.value})} placeholder="e.g. Tamil Nadu" /></Field>
                      <Field label="Seller GSTIN"><Input className="mono text-xs" value={edited.seller_gstin} onChange={(e)=>setEdited({...edited, seller_gstin:e.target.value})} placeholder="33AABCA..." /></Field>
                      <Field label="Buyer GSTIN"><Input className="mono text-xs" value={edited.buyer_gstin} onChange={(e)=>setEdited({...edited, buyer_gstin:e.target.value})} placeholder="29AAACX..." /></Field>
                      <Field label="PANs"><Input className="mono text-xs" value={(edited.pans||[]).join(", ")} onChange={(e)=>setEdited({...edited, pans:e.target.value.split(",").map(s=>s.trim()).filter(Boolean)})} /></Field>
                      <Field label="Place (party hint)" className="md:col-span-2"><Input value={edited.party_name} onChange={(e)=>setEdited({...edited, party_name:e.target.value})} placeholder="Will match ledger on Auto-Fill" /></Field>
                      <Field label="Tax type" className="md:col-span-4">
                        <label className="flex items-center gap-2 h-9 text-[13px] cursor-pointer">
                          <Checkbox checked={!!edited.inter_state} onChange={(e)=>setEdited({...edited, inter_state:(e.target as HTMLInputElement).checked})} />
                          Inter-state supply (IGST). Leave unchecked for intra-state (CGST + SGST).
                        </label>
                      </Field>
                    </div>

                    <div className="rounded-md border border-border overflow-hidden">
                      <table className="w-full text-[13px]">
                        <thead><tr><th className="px-2 py-1.5 text-left w-10">#</th><th className="px-2 py-1.5 text-left">Item / description</th><th className="px-2 py-1.5 text-left w-24">HSN/SAC</th><th className="px-2 py-1.5 text-right w-20">Qty</th><th className="px-2 py-1.5 text-right w-28">Rate</th><th className="px-2 py-1.5 text-right w-24">GST %</th><th className="px-2 py-1.5 text-right w-28">Taxable</th><th className="w-10" /></tr></thead>
                        <tbody>
                          {edited.lines.length===0 ? (
                            <tr><td colSpan={8} className="px-3 py-6 text-center text-xs text-muted-foreground">No line items extracted. Add manually or check Tables tab.</td></tr>
                          ) : edited.lines.map((l,i)=>{
                            const taxable = round2((Number(l.qty)||0)*(Number(l.rate)||0));
                            return (
                              <tr key={i} className="align-top border-t">
                                <td className="px-2 py-1 mono text-muted-foreground">{i+1}</td>
                                <td className="px-1 py-1">
                                  <Select className="h-8 text-xs" value={(l as any).item_id || ""} onChange={(e)=>{
                                    const it = tradeItems.find(x=>String(x.id)===e.target.value);
                                    if(it) updateLine(i,{description:it.item_name, hsn: it.hsn_sac||l.hsn, rate: (voucherKind==="SALES"? it.sale_rate: it.purchase_rate)||l.rate, gst_rate: (it.gst_percent as any)??l.gst_rate} as any);
                                    else updateLine(i,{description:l.description} as any);
                                  }}>
                                    <option value="">Free text</option>
                                    {tradeItems.slice(0,80).map(it=><option key={it.id} value={String(it.id)}>{it.item_name}</option>)}
                                  </Select>
                                  <Input className="h-8 mt-1 text-xs" placeholder="Description" value={l.description} onChange={(e)=>updateLine(i,{description:e.target.value})} />
                                </td>
                                <td className="px-1 py-1"><Input className="h-8 mono text-xs" value={l.hsn} onChange={(e)=>updateLine(i,{hsn:e.target.value})} /></td>
                                <td className="px-1 py-1"><Input type="number" className="h-8 text-right fig text-xs" value={l.qty||""} onChange={(e)=>updateLine(i,{qty: parseFloat(e.target.value)||0})} /></td>
                                <td className="px-1 py-1"><Input type="number" className="h-8 text-right fig text-xs" value={l.rate||""} onChange={(e)=>updateLine(i,{rate: parseFloat(e.target.value)||0})} /></td>
                                <td className="px-1 py-1">
                                  <Select className="h-8 text-xs" value={String(l.gst_rate)} onChange={(e)=>updateLine(i,{gst_rate: parseFloat(e.target.value)||0})}>
                                    {tradeGstRates.map(g=><option key={g.rate} value={String(g.rate)}>{g.rate}%</option>)}
                                  </Select>
                                </td>
                                <td className="px-2 py-1 text-right fig text-xs">{money(taxable)}</td>
                                <td className="px-1 py-1 text-center">{edited.lines.length>1 && <button onClick={()=>removeLine(i)} className="h-8 w-8 grid place-items-center text-muted-foreground hover:text-destructive"><Trash2 className="h-3.5 w-3.5" /></button>}</td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                    <Button variant="outline" size="sm" className="mt-1" onClick={addLine}><Plus className="h-4 w-4 mr-1.5" />Add line</Button>

                    {(() => {
                      let taxable=0,cgst=0,sgst=0,igst=0;
                      for(const l of edited.lines){ const t=round2((Number(l.qty)||0)*(Number(l.rate)||0)); taxable+=t; const s=gstSplit(t, Number(l.gst_rate)||0, !!edited.inter_state); cgst+=s.cgst; sgst+=s.sgst; igst+=s.igst; }
                      taxable=round2(taxable); cgst=round2(cgst); sgst=round2(sgst); igst=round2(igst);
                      const raw=round2(taxable+cgst+sgst+igst); const grand=Math.round(raw); const ro=round2(grand-raw);
                      return (
                        <div className="grid sm:grid-cols-2 gap-4 mt-2">
                          <div className="flex items-start gap-2 text-[12px] text-muted-foreground"><CheckCircle2 className="h-4 w-4 mt-0.5 shrink-0" />{voucherKind==="SALES"?"Posts: Dr customer, Cr Sales + Output GST":"Posts: Dr Purchase + Input GST, Cr supplier"} — with rounding to Round Off. Party/GSTIN blank → select on Auto-Fill.</div>
                          <div className="rounded-md border bg-muted/30 p-3 space-y-1 text-[13px]">
                            <div className="flex justify-between"><span className="text-muted-foreground">Taxable</span><span className="fig">{money(taxable)}</span></div>
                            {!edited.inter_state ? <><div className="flex justify-between"><span className="text-muted-foreground">CGST</span><span className="fig">{money(cgst)}</span></div><div className="flex justify-between"><span className="text-muted-foreground">SGST</span><span className="fig">{money(sgst)}</span></div></> : <div className="flex justify-between"><span className="text-muted-foreground">IGST</span><span className="fig">{money(igst)}</span></div>}
                            {ro!==0 && <div className="flex justify-between"><span className="text-muted-foreground">Round off</span><span className="fig">{money(ro)}</span></div>}
                            <div className="flex justify-between pt-1.5 font-semibold border-t"><span>Grand total</span><span className="fig">{money(grand)}</span></div>
                            {(edited.totals?.grand_total || edited.grand_total) && <div className="text-xs text-muted-foreground">Doc grand {money(edited.totals?.grand_total||edited.grand_total||0)} {Math.abs(grand - (edited.totals?.grand_total||edited.grand_total||0))>1 ? <span className="text-amber-600">— diff {money(Math.abs(grand - (edited.totals?.grand_total||edited.grand_total||0)))}</span> : <span className="text-[var(--teal)]">✓ matches</span>}</div>}
                          </div>
                        </div>
                      );
                    })()}

                    <Field label="Narration"><Input value={edited.narration} onChange={(e)=>setEdited({...edited, narration:e.target.value})} placeholder="Imported from file" /></Field>
                    {edited.bank_name || edited.ifsc ? <div className="text-xs text-muted-foreground">Bank: {edited.bank_name||""} {edited.ifsc?`· IFSC ${edited.ifsc}`:""} {edited.account_no?`· A/c ${edited.account_no}`:""}</div> : null}
                  </div>
                ) : (
                <div className="space-y-3">
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                    <Field label="Doc type"><Input value={edited.doc_type} onChange={(e) => setEdited({ ...edited, doc_type: e.target.value })} /></Field>
                    <Field label="Invoice / Ref no" error={result.validation_errors.invoice_no ? "Missing" : undefined}><Input className={result.validation_errors.invoice_no ? "border-amber-400" : ""} value={edited.invoice_no} onChange={(e) => setEdited({ ...edited, invoice_no: e.target.value })} /></Field>
                    <Field label="Date" error={result.validation_errors.voucher_date ? "Missing" : undefined}><Input type="date" className={result.validation_errors.voucher_date ? "border-amber-400" : ""} value={edited.voucher_date} onChange={(e) => setEdited({ ...edited, voucher_date: e.target.value })} /></Field>
                    <Field label="Place of Supply"><Input value={edited.place_of_supply} onChange={(e) => setEdited({ ...edited, place_of_supply: e.target.value })} /></Field>
                    <Field label="Seller GSTIN"><Input className="mono" value={edited.seller_gstin} onChange={(e) => setEdited({ ...edited, seller_gstin: e.target.value })} /></Field>
                    <Field label="Buyer GSTIN"><Input className="mono" value={edited.buyer_gstin} onChange={(e) => setEdited({ ...edited, buyer_gstin: e.target.value })} /></Field>
                    <Field label="PANs"><Input value={(edited.pans || []).join(", ")} onChange={(e) => setEdited({ ...edited, pans: e.target.value.split(",").map(s=>s.trim()).filter(Boolean) })} /></Field>
                    <Field label="Cheque / IFSC"><Input value={`${edited.cheque_no || ""} ${edited.ifsc || ""}`} onChange={(e) => setEdited({ ...edited, cheque_no: e.target.value })} placeholder="Chq + IFSC" /></Field>
                    <Field label="Party name hint" className="col-span-2"><Input value={edited.party_name} onChange={(e) => setEdited({ ...edited, party_name: e.target.value })} placeholder="Matched suggested name - select actual ledger on Auto-Fill" /></Field>
                    <Field label="Narration" className="col-span-2"><Input value={edited.narration} onChange={(e) => setEdited({ ...edited, narration: e.target.value })} /></Field>
                  </div>

                  <div className="text-xs font-semibold uppercase tracking-wider text-muted-foreground flex items-center gap-2">
                    Lines {edited.lines.length > 0 ? `(${edited.lines.length})` : <span className="text-amber-600">— no table detected</span>}
                    <Button size="sm" variant="outline" className="ml-auto h-7" onClick={addLine}>+ Add line</Button>
                  </div>
                  {edited.lines.length === 0 ? (
                    <div className="text-xs text-muted-foreground border rounded-md p-3">No line items extracted. Add manually or check Tables tab.</div>
                  ) : (
                    <div className="rounded-md border overflow-hidden">
                      <table className="w-full text-xs">
                        <thead><tr className="bg-muted/40"><th className="px-2 py-1.5 text-left">#</th><th className="px-2 py-1.5 text-left">Description</th><th className="px-2 py-1.5 text-left">HSN</th><th className="px-2 py-1.5 text-right">Qty</th><th className="px-2 py-1.5 text-right">Rate</th><th className="px-2 py-1.5 text-right">GST%</th><th /></tr></thead>
                        <tbody>
                          {edited.lines.map((l, i) => (
                            <tr key={i} className="border-t">
                              <td className="px-2 py-1 mono">{i+1}</td>
                              <td className="px-1 py-1"><Input className="h-7 text-xs" value={l.description} onChange={(e)=>updateLine(i,{description:e.target.value})} /></td>
                              <td className="px-1 py-1"><Input className="h-7 mono text-xs w-20" value={l.hsn} onChange={(e)=>updateLine(i,{hsn:e.target.value})} /></td>
                              <td className="px-1 py-1"><Input className="h-7 text-xs text-right w-16" type="number" value={l.qty} onChange={(e)=>updateLine(i,{qty: parseFloat(e.target.value)||0})} /></td>
                              <td className="px-1 py-1"><Input className="h-7 text-xs text-right w-20" type="number" value={l.rate} onChange={(e)=>updateLine(i,{rate: parseFloat(e.target.value)||0})} /></td>
                              <td className="px-1 py-1"><Input className="h-7 text-xs text-right w-14" type="number" value={l.gst_rate} onChange={(e)=>updateLine(i,{gst_rate: parseFloat(e.target.value)||0})} /></td>
                              <td className="px-1 py-1"><button onClick={()=>removeLine(i)} className="text-destructive text-xs">×</button></td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                  <div className="text-xs text-muted-foreground flex items-center gap-1.5"><CheckCircle2 className="h-3.5 w-3.5" /> On Auto-Fill, party/item suggestions are shown in form. Unmatched ledgers stay blank for you to select. Totals validated via GST service.</div>
                </div>
                )
              )}

              {tab === "markdown" && (
                <pre className="text-xs bg-muted/30 border rounded-md p-3 max-h-[320px] overflow-auto whitespace-pre-wrap break-words">{result.markdown}</pre>
              )}
              {tab === "tables" && (
                <div className="space-y-3">
                  {result.tables.length === 0 ? <div className="text-xs text-muted-foreground">No tables detected.</div> : result.tables.map((t, idx) => (
                    <div key={idx} className="rounded-md border overflow-auto">
                      <table className="w-full text-xs"><thead><tr className="bg-muted/40">{(t.headers || []).map((h,i)=><th key={i} className="px-2 py-1.5 text-left border-b">{h}</th>)}</tr></thead><tbody>{(t.rows||[]).slice(0,8).map((r,i)=><tr key={i} className="border-t">{r.map((c,j)=><td key={j} className="px-2 py-1 border-b border-border/40">{c}</td>)}</tr>)}</tbody></table>
                    </div>
                  ))}
                </div>
              )}
            </>
          )}
        </div>

        {/* footer */}
        <div className="px-5 py-3 border-t bg-muted/20 flex flex-wrap justify-end gap-2 shrink-0">
          <Button variant="outline" onClick={handleCancel} disabled={savingDraft||deleting}>Cancel</Button>
          {result && (
            <Button variant="outline" onClick={handleDelete} disabled={deleting||savingDraft} className="text-destructive border-destructive/30 hover:text-destructive">
              {deleting ? <Loader2 className="h-4 w-4 animate-spin mr-1.5" /> : <Trash2 className="h-4 w-4 mr-1.5" />}
              Delete
            </Button>
          )}
          <Button variant="outline" onClick={onClose} disabled={savingDraft}>Close</Button>
          {result && edited && (
            <>
              <Button variant="secondary" onClick={handleSaveDraft} disabled={savingDraft||deleting}>
                {savingDraft ? <Loader2 className="h-4 w-4 animate-spin mr-1.5" /> : null}
                Save draft
              </Button>
              <Button onClick={() => { onAutoFill(result, edited); onClose(); }} disabled={savingDraft}>
                <Sparkles className="h-4 w-4 mr-1.5" /> Auto-Fill Form
              </Button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
