"use client";
import { createContext, useContext, useEffect, useState } from "react";
import { CURRENCIES, FALLBACK_RATES, formatMoney, guessCurrency, loadRates } from "@/lib/currency";

const Ctx = createContext({ code: "INR", setCode() {}, rates: FALLBACK_RATES });

export function CurrencyProvider({ children }) {
  const [code, setCodeState] = useState("INR");
  const [rates, setRates] = useState(FALLBACK_RATES);
  useEffect(() => {
    let saved = null;
    try { saved = localStorage.getItem("qala_currency"); } catch {}
    setCodeState(saved && CURRENCIES.some((c) => c.code === saved) ? saved : guessCurrency());
    loadRates().then(setRates);
  }, []);
  const setCode = (c) => { setCodeState(c); try { localStorage.setItem("qala_currency", c); } catch {} };
  return <Ctx.Provider value={{ code, setCode, rates }}>{children}</Ctx.Provider>;
}

export const useCurrency = () => useContext(Ctx);

export function Price({ inr }) {
  const { code, rates } = useCurrency();
  return <span className="money">{formatMoney(inr, code, rates)}</span>;
}

export function CurrencySelect({ className = "" }) {
  const { code, setCode } = useCurrency();
  return (
    <label className={"currency-select " + className}>
      <span className="visually-hidden">Currency</span>
      <select value={code} onChange={(e) => setCode(e.target.value)} aria-label="Currency">
        {CURRENCIES.map((c) => <option key={c.code} value={c.code}>{c.code} ({c.symbol})</option>)}
      </select>
    </label>
  );
}
