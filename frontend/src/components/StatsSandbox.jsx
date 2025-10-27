// Statssandbox.jsx
import React, { useEffect, useMemo, useRef, useState } from "react";
import { Smile, Globe, Users, Heart } from "lucide-react";

/* ---------- ONE-SHOT IN-VIEW (never fires twice) ---------- */
function useOnceInView(ref, rootMargin = "0px 0px -60px 0px") {
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    if (seen) return;
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        setSeen(true);
        io.disconnect();
      }
    }, { rootMargin });
    io.observe(el);
    return () => io.disconnect();
  }, [seen]);
  return seen;
}

/* ---------- ONE-SHOT COUNTUP (requestAnimationFrame) ---------- */
function useCountUpRaw({ end, duration = 1300, start = false }) {
  const [value, setValue] = useState(0);
  const started = useRef(false);
  const raf = useRef(null);

  const target = useMemo(() => {
    // HARD sanitize & clamp
    let n = typeof end === "number" ? end : Number(String(end ?? "").replace(/[^\d]/g, ""));
    if (!Number.isFinite(n)) n = 0;
    return Math.max(0, Math.min(n, 1_000_000_000));
  }, [end]);

  useEffect(() => {
    if (!start || started.current) return;
    started.current = true;

    const prefersReduced = window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;
    if (prefersReduced || duration <= 0) { setValue(target); return; }

    const t0 = performance.now();
    const ease = (t) => 1 - Math.pow(1 - t, 3); // smooth
    const tick = (now) => {
      const p = Math.min(1, (now - t0) / duration);
      const v = Math.round(ease(p) * target);
      setValue(v);
      if (p < 1) raf.current = requestAnimationFrame(tick);
      else setValue(target);
    };
    raf.current = requestAnimationFrame(tick);
    return () => raf.current && cancelAnimationFrame(raf.current);
  }, [start, target, duration]);

  return value;
}

/* ---------- Formatter ---------- */
function formatValue(n, suffix = "") {
  const val = Number.isFinite(n) ? n : 0;
  if (val >= 1000) {
    const units = ["", "k", "M", "B"];
    let u = 0, x = val;
    while (x >= 1000 && u < units.length - 1) { x /= 1000; u++; }
    const rounded = x % 1 === 0 ? x : Number(x.toFixed(1));
    return `${rounded}${units[u]}${suffix}`;
  }
  return `${val}${suffix}`;
}

/* ---------- Simple card (no Framer required) ---------- */
function HaloStat({ icon: Icon, label, end, suffix = "", percent = false, tint = "#C19A6B" }) {
  const ref = useRef(null);
  const seen = useOnceInView(ref);
  const value = useCountUpRaw({ end, duration: 1300, start: seen });
  const progress = percent ? Math.min(100, Math.max(0, value)) : 80;

  return (
    <div
      ref={ref}
      className="group relative rounded-2xl p-5 border bg-white shadow-sm transition-all"
      style={{ borderColor: "#E8DFD4", background: "linear-gradient(135deg,#fff,rgba(255,249,243,0.9))" }}
    >
      <span aria-hidden className="absolute right-3 top-3 block w-2 h-2 rounded-full"
            style={{ background: tint, boxShadow: `0 0 0 4px ${tint}22, 0 0 18px ${tint}66` }} />
      <div className="flex items-center gap-4">
        <div className="relative shrink-0 grid place-items-center rounded-full" style={{ width: 68, height: 68, background: "#fff" }}>
          <span aria-hidden className="absolute inset-0 rounded-full" style={{ background: "conic-gradient(#eee 0deg, #eee 360deg)", boxShadow: "inset 0 0 0 8px #fff" }} />
          <span aria-hidden className="absolute inset-0 rounded-full"
                style={{
                  background: `conic-gradient(${tint} ${progress * 3.6}deg, #eee ${progress * 3.6}deg 360deg)`,
                  mask: "radial-gradient(circle 26px at center, transparent 28px, black 29px)",
                  WebkitMask: "radial-gradient(circle 26px at center, transparent 28px, black 29px)",
                  transition: "background 500ms",
                }} />
          <span className="relative grid place-items-center rounded-full" style={{ width: 44, height: 44, background: `${tint}15`, boxShadow: `inset 0 0 10px ${tint}22` }}>
            {Icon ? <Icon size={18} style={{ color: tint }} /> : null}
          </span>
        </div>
        <div>
          <div className="text-2xl font-bold tracking-tight text-gray-900">{formatValue(value, suffix)}</div>
          <div className="text-[13px] text-gray-600 mt-0.5">{label}</div>
          <span aria-hidden className="block h-[2px] w-10 rounded mt-2" style={{ background: `linear-gradient(90deg, ${tint}, #E1C699)` }} />
        </div>
      </div>
    </div>
  );
}

/* ---------- Demo section ---------- */
export default function StatSandbox() {
  return (
    <section className="max-w-7xl mx-auto px-4 py-12">
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <HaloStat icon={Smile} label="Happy Customers"   end={10000} suffix="+" tint="#5B0E2D" />
         <HaloStat icon={Globe}  label="Orders Delivered" end={15000} suffix="+" tint="#C19A6B" />
        <HaloStat icon={Users}  label="Artisans Supported" end={500}   suffix="+" tint="#1A4B84" />
        <HaloStat icon={Heart}  label="Handwoven"         end={100}   suffix="%" percent tint="#2C6E49" />
      </div>
    </section>
  );
}
