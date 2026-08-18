const inr2 = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

export function money(v: number | null | undefined): string {
  return inr2.format(Number(v || 0));
}

export function fmtDate(v: string | null | undefined): string {
  if (!v) return "—";
  const d = new Date(v);
  if (isNaN(d.getTime())) return "—";
  return d.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

export function fmtDateTime(v: string | null | undefined): string {
  if (!v) return "—";
  const d = new Date(v.endsWith("Z") || v.includes("+") ? v : v + "Z");
  if (isNaN(d.getTime())) return "—";
  return d.toLocaleString("en-GB", {
    day: "2-digit",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function cn(...parts: (string | false | null | undefined)[]): string {
  return parts.filter(Boolean).join(" ");
}

export function amountInWords(amount: number | null | undefined): string {
  const n = Math.round(Number(amount || 0));
  if (n <= 0) return "Zero Rupees Only";

  const ones = [
    "", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine",
    "Ten", "Eleven", "Twelve", "Thirteen", "Fourteen", "Fifteen", "Sixteen",
    "Seventeen", "Eighteen", "Nineteen"
  ];
  const tens = [
    "", "", "Twenty", "Thirty", "Forty", "Fifty", "Sixty", "Seventy", "Eighty", "Ninety"
  ];

  function numToWords(num: number): string {
    if (num === 0) return "";
    if (num < 20) return ones[num] + " ";
    if (num < 100) return tens[Math.floor(num / 10)] + " " + numToWords(num % 10);
    if (num < 1000) return ones[Math.floor(num / 100)] + " Hundred " + numToWords(num % 100);
    if (num < 100000) return numToWords(Math.floor(num / 1000)) + "Thousand " + numToWords(num % 1000);
    if (num < 10000000) return numToWords(Math.floor(num / 100000)) + "Lakh " + numToWords(num % 100000);
    return numToWords(Math.floor(num / 10000000)) + "Crore " + numToWords(num % 10000000);
  }

  return "INR " + numToWords(n).trim() + " Only";
}
