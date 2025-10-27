// src/hooks/useCurrency.js
import { useContext } from "react";
import { CurrencyContext } from "../contexts/CurrencyContext";
import { DEFAULT_RATES } from "../contexts/currencyConstants";

/**
 * @returns {{
 *   currency: string,
 *   setCurrency: (c: string) => void,
 *   rates: {INR:number, USD:number, EUR:number, GBP:number},
 *   setRates: (r: typeof DEFAULT_RATES) => void
 * }}
 */
export function useCurrency() {
  return (
    useContext(CurrencyContext) ?? {
      currency: "INR",
      setCurrency: () => {},
      rates: DEFAULT_RATES,
      setRates: () => {},
    }
  );
}
