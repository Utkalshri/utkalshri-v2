// src/contexts/CurrencyProvider.jsx
import { useEffect, useState } from "react";
import { CurrencyContext } from "./CurrencyContext";
import { DEFAULT_RATES } from "./currencyConstants";

export default function CurrencyProvider({ children }) {
  const [currency, setCurrency] = useState(() => {
    try {
      return localStorage.getItem("currency") || "INR";
    } catch {
      return "INR";
    }
  });
  const [rates, setRates] = useState(DEFAULT_RATES); // swap with live rates later

  useEffect(() => {
    try {
      localStorage.setItem("currency", currency);
    } catch(err) {console.log(err);
    }
  }, [currency]);

  return (
    <CurrencyContext.Provider value={{ currency, setCurrency, rates, setRates }}>
      {children}
    </CurrencyContext.Provider>
  );
}
