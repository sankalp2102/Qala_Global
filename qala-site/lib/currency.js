// Browser-side currency conversion. Prices are stored in INR.
// Live rates come from a free no-key API and are cached for 12h in localStorage;
// the numbers below are only a fallback if the API can't be reached.
export const CURRENCIES = [
  { code: "INR", symbol: "₹", name: "Indian Rupee", locale: "en-IN" },
  { code: "USD", symbol: "$", name: "US Dollar", locale: "en-US" },
  { code: "EUR", symbol: "€", name: "Euro", locale: "de-DE" },
  { code: "GBP", symbol: "£", name: "British Pound", locale: "en-GB" },
  { code: "AED", symbol: "AED", name: "UAE Dirham", locale: "en-AE" },
  { code: "AUD", symbol: "A$", name: "Australian Dollar", locale: "en-AU" },
  { code: "CAD", symbol: "C$", name: "Canadian Dollar", locale: "en-CA" },
  { code: "SGD", symbol: "S$", name: "Singapore Dollar", locale: "en-SG" },
];

export const FALLBACK_RATES = { INR: 1, USD: 0.0113, EUR: 0.0098, GBP: 0.0085, AED: 0.0415, AUD: 0.0173, CAD: 0.0158, SGD: 0.0147 };

const REGION_TO_CODE = {
  IN: "INR", US: "USD", GB: "GBP", AE: "AED", AU: "AUD", CA: "CAD", SG: "SGD",
  DE: "EUR", FR: "EUR", IT: "EUR", ES: "EUR", NL: "EUR", BE: "EUR", IE: "EUR", PT: "EUR", AT: "EUR", FI: "EUR", GR: "EUR",
};

export function guessCurrency() {
  try {
    const lang = navigator.language || "";
    const region = (lang.split("-")[1] || "").toUpperCase();
    return REGION_TO_CODE[region] || "INR";
  } catch { return "INR"; }
}

export function formatMoney(inr, code, rates) {
  const cur = CURRENCIES.find((c) => c.code === code) || CURRENCIES[0];
  const value = code === "INR" ? inr : inr * (rates[code] || FALLBACK_RATES[code] || 1);
  const n = new Intl.NumberFormat(cur.locale, { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(value);
  return `${cur.symbol} ${n}${code === "INR" ? " Rs" : ""}`;
}

export async function loadRates() {
  try {
    const raw = localStorage.getItem("qala_rates");
    if (raw) {
      const j = JSON.parse(raw);
      if (Date.now() - j.t < 12 * 3600 * 1000) return j.rates;
    }
  } catch {}
  try {
    const r = await fetch("https://open.er-api.com/v6/latest/INR");
    const j = await r.json();
    if (j && j.rates) {
      const rates = {}; CURRENCIES.forEach((c) => { if (j.rates[c.code]) rates[c.code] = j.rates[c.code]; });
      try { localStorage.setItem("qala_rates", JSON.stringify({ t: Date.now(), rates })); } catch {}
      return rates;
    }
  } catch {}
  return FALLBACK_RATES;
}
