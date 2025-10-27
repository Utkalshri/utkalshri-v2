// src/hooks/useRegion.js
import { useEffect, useState } from "react";

function guessRegion() {
  try {
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || "";
    if (tz === "Asia/Kolkata") return "IN";
    const lang = navigator.language || "";
    if (/-IN\b/i.test(lang)) return "IN";
  } catch (err) {
    console.log(err);
  }
  return "GLOBAL";
}

export function useRegion() {
  const [region, setRegion] = useState(() => {
    try {
      return localStorage.getItem("region") || guessRegion();
    } catch {
      return guessRegion();
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem("region", region);
    } catch (err) {
      console.log(err);
    }
  }, [region]);

  return { region, setRegion };
}
