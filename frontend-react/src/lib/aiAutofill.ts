/** Helpers to map Extraction fields -> existing transaction forms. */

export function mapInvoiceToTradeForm(fields: any, opts: { isSales: boolean }) {
  const voucher_date = fields.voucher_date || new Date().toISOString().slice(0, 10);
  const invoice_no = fields.invoice_no || fields.reference_no || "";
  const place_of_supply = fields.place_of_supply || "";
  const lines = (fields.lines || []) as any[];
  const formLines = lines.length
    ? lines.map((l: any) => ({
        description: l.description || "",
        hsn: (l.hsn || "").slice(0, 8),
        qty: Number(l.qty) || 1,
        rate: Number(l.rate) || Number(l.amount) || 0,
        gst_rate: Number(l.gst_rate) || 18,
      }))
    : [{ description: "", hsn: "", qty: 1, rate: 0, gst_rate: 18 }];

  return {
    voucher_date,
    invoice_no,
    place_of_supply,
    lines: formLines,
    narration: fields.narration || "",
    partyHint: fields.party_name || fields.buyer_gstin || fields.seller_gstin || "",
    gstins: fields.gstins || [],
  };
}

export function mapCashVoucherFields(fields: any) {
  // Try numeric amount
  const amt =
    Number(fields.grand_total) ||
    Number(fields.totals?.grand_total) ||
    Number(fields.totals?.total) ||
    (fields.lines && fields.lines.length ? Number(fields.lines[0].amount || fields.lines[0].rate) : 0) ||
    0;
  return {
    voucher_date: fields.voucher_date || new Date().toISOString().slice(0, 10),
    reference_no: fields.invoice_no || fields.reference_no || fields.cheque_no || "",
    narration: fields.narration || "",
    cheque_no: fields.cheque_no || "",
    ifsc: fields.ifsc || "",
    amount: amt,
    partyHint: fields.party_name || "",
  };
}

export function mapJournalFields(fields: any, ledgers: any[]) {
  const baseLines = (fields.lines || []).slice(0, 6);
  // Create 2 default lines balanced by amount/2 if no structure
  const total = Number(fields.grand_total) || 0;
  if (baseLines.length === 0 && total) {
    return {
      voucher_date: fields.voucher_date || new Date().toISOString().slice(0, 10),
      reference_no: fields.invoice_no || "",
      narration: fields.narration || "",
      lines: [
        { ledger_id: "", debit_amount: total, credit_amount: 0, remarks: fields.party_name || "" },
        { ledger_id: "", debit_amount: 0, credit_amount: total, remarks: "" },
      ],
    };
  }
  // For journal, map first lines to debit/credit alternating
  const lines = baseLines.map((l: any, i: number) => ({
    ledger_id: "",
    debit_amount: i % 2 === 0 ? Number(l.amount || l.rate || 0) : 0,
    credit_amount: i % 2 === 1 ? Number(l.amount || l.rate || 0) : 0,
    remarks: l.description || "",
  }));
  return {
    voucher_date: fields.voucher_date || new Date().toISOString().slice(0, 10),
    reference_no: fields.invoice_no || "",
    narration: fields.narration || "",
    lines: lines.length >= 2 ? lines : [{ ledger_id: "", debit_amount: 0, credit_amount: 0, remarks: "" }, { ledger_id: "", debit_amount: 0, credit_amount: 0, remarks: "" }],
  };
}

export function findPartyByHint(parties: any[], hint: string, gstin?: string): string | null {
  if (!hint && !gstin) return null;
  const h = (hint || "").toLowerCase();
  const g = (gstin || "").toUpperCase();
  // exact gstin match via party ledger? parties have gstin field? try name
  for (const p of parties) {
    const name = (p.party_name || p.name || p["partyName"] || "").toLowerCase();
    if (h && name && name.includes(h.slice(0, 6))) return p.id;
    if (g && (p.gstin || "").toUpperCase() === g) return p.id;
  }
  // fuzzy contains
  for (const p of parties) {
    const name = (p.party_name || p.name || "").toLowerCase();
    if (h && name && (name.includes(h) || h.includes(name.split(" ")[0]))) return p.id;
  }
  return null;
}
