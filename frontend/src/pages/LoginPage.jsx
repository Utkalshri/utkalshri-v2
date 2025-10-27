// src/pages/LoginPage.jsx
import { useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { supabase } from "../lib/supabase";
import { Mail, Lock, Eye, EyeOff, Loader2, ShieldCheck, Sparkles } from "lucide-react";
// eslint-disable-next-line no-unused-vars
import { motion, AnimatePresence } from "framer-motion";

export default function LoginPage() {
  const [loading, setLoading] = useState(false);
  const [showPwd, setShowPwd] = useState(false);
  const [error, setError] = useState(null);

  const navigate = useNavigate();
  const location = useLocation();

  // ?redirect=/checkout (fallback "/")
  const searchParams = new URLSearchParams(location.search);
  const redirectTo = searchParams.get("redirect") || "/";

  const handleLogin = async (e) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    const form = new FormData(e.currentTarget);
    const email = String(form.get("email") || "").trim();
    const password = String(form.get("password") || "");

    const { data, error } = await supabase.auth.signInWithPassword({ email, password });

    setLoading(false);

    if (error) {
      setError(error.message || "Login failed. Please try again.");
      return;
    }
    if (data?.session) {
      navigate(redirectTo, { replace: true });
    }
  };

  // Motion variants
  const cardVariants = {
    initial: { opacity: 0, y: 18, scale: 0.98 },
    animate: {
      opacity: 1,
      y: 0,
      scale: 1,
      transition: { duration: 0.6, ease: [0.22, 1, 0.36, 1] },
    },
  };

  const staggerVariants = {
    animate: { transition: { staggerChildren: 0.08, delayChildren: 0.12 } },
  };

  const item = {
    initial: { opacity: 0, y: 12 },
    animate: { opacity: 1, y: 0, transition: { duration: 0.45, ease: "easeOut" } },
  };

  return (
    <div className="min-h-screen relative flex items-center justify-center bg-[#FFF8F0] overflow-hidden">
      {/* Soft animated gradient canvas */}
      <div
        className="absolute inset-0 -z-20 opacity-90"
        style={{
          background:
            "linear-gradient(120deg,#FFF8F0 0%,#FFEAD7 35%,#FCE2C2 55%,#FFEBD6 75%,#FFF8F0 100%)",
        }}
      />
      {/* Subtle dotted weave */}
      <div
        className="absolute inset-0 -z-20 opacity-[0.05] pointer-events-none"
        style={{
          backgroundImage:
            "radial-gradient(circle at 16px 16px, #5B0E2D 1px, transparent 0)",
          backgroundSize: "32px 32px",
        }}
      />
      {/* Floating gold blobs */}
      <div className="pointer-events-none absolute -z-10">
        <span className="absolute w-[38vw] h-[38vw] -top-24 -left-24 rounded-full blur-3xl opacity-30 mix-blend-multiply bg-amber-300 animate-[float_18s_ease-in-out_infinite]" />
        <span className="absolute w-[32vw] h-[32vw] bottom-[-12rem] -right-20 rounded-full blur-3xl opacity-25 mix-blend-multiply bg-yellow-400 animate-[float_22s_ease-in-out_infinite_reverse]" />
      </div>

      <div className="w-full max-w-md px-4 py-10">
        {/* Brand */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0, transition: { duration: 0.5 } }}
          className="mb-6 text-center"
        >
          <div className="mx-auto mb-3 w-12 h-12 rounded-full bg-gradient-to-tr from-amber-400 to-yellow-600 shadow-inner" />
          <div className="text-2xl font-semibold tracking-wide">
            Sambalpuri <span className="text-yellow-700">Vastra</span>
          </div>
          <div className="mt-1 text-sm text-black/60">Welcome back — sign in to continue</div>
        </motion.div>

        {/* Animated gradient border wrapper */}
        <motion.div
          variants={cardVariants}
          initial="initial"
          animate="animate"
          className="relative rounded-3xl p-[2px] bg-white/0"
        >
          {/* Spinning conic border layer (masked to show as a 2px ring) */}
          <div
            className="pointer-events-none absolute inset-0 -z-10 rounded-[1.5rem] animate-[spin_12s_linear_infinite]"
            style={{
              background:
                "conic-gradient(from 0deg, #E1C699, #C19A6B, #E1C699 75%)",
              WebkitMask:
                "linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0)",
              WebkitMaskComposite: "xor",
              maskComposite: "exclude",
              padding: "2px",
            }}
          />
          {/* Card */}
          <motion.div
            whileHover={{ y: -2 }}
            transition={{ duration: 0.35 }}
            className="rounded-[calc(1.5rem-2px)] bg-white/90 backdrop-blur-xl border border-white/60 shadow-[0_10px_40px_rgba(193,154,107,0.18)]"
          >
            <motion.div
              variants={staggerVariants}
              initial="initial"
              animate="animate"
              className="p-6 sm:p-8"
            >
              {/* Trust chips */}
              <motion.div variants={item} className="mb-5 flex items-center justify-center gap-2 text-[12px]">
                <span className="inline-flex items-center gap-1 rounded-full border border-black/10 bg-white px-3 py-1 text-black/70">
                  <ShieldCheck size={14} className="text-emerald-600" /> Secure login
                </span>
                <span className="inline-flex items-center gap-1 rounded-full border border-black/10 bg-white px-3 py-1 text-black/70">
                  <Sparkles size={14} className="text-amber-600" /> Fast checkout
                </span>
              </motion.div>

              <motion.h1 variants={item} className="text-xl font-semibold text-center">
                Log in
              </motion.h1>

              <AnimatePresence>
                {error && (
                  <motion.div
                    initial={{ y: -12, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    exit={{ y: -12, opacity: 0 }}
                    transition={{ duration: 0.3 }}
                    className="mt-4 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700"
                    role="alert"
                    aria-live="assertive"
                  >
                    {error}
                  </motion.div>
                )}
              </AnimatePresence>

              <motion.form variants={staggerVariants} onSubmit={handleLogin} className="mt-5 space-y-4">
                {/* Email */}
                <motion.div variants={item}>
                  <label htmlFor="email" className="block text-sm font-medium text-black/80">
                    Email
                  </label>
                  <div className="mt-1 relative group">
                    <Mail
                      size={16}
                      className="absolute left-3 top-1/2 -translate-y-1/2 text-black/40 pointer-events-none"
                    />
                    <input
                      id="email"
                      name="email"
                      type="email"
                      autoComplete="email"
                      required
                      autoFocus
                      className="w-full rounded-lg border border-black/10 bg-white px-9 py-2 outline-none transition
                                 focus:ring-2 focus:ring-[#C19A6B]/40"
                      placeholder="you@example.com"
                    />
                  </div>
                </motion.div>

                {/* Password */}
                <motion.div variants={item}>
                  <div className="flex items-center justify-between">
                    <label htmlFor="password" className="block text-sm font-medium text-black/80">
                      Password
                    </label>
                    {/* <Link to="/forgot-password" className="text-xs text-black/60 hover:underline">
                      Forgot password?
                    </Link> */}
                  </div>
                  <div className="mt-1 relative">
                    <Lock
                      size={16}
                      className="absolute left-3 top-1/2 -translate-y-1/2 text-black/40 pointer-events-none"
                    />
                    <input
                      id="password"
                      name="password"
                      type={showPwd ? "text" : "password"}
                      autoComplete="current-password"
                      required
                      className="w-full rounded-lg border border-black/10 bg-white px-9 py-2 pr-10 outline-none transition
                                 focus:ring-2 focus:ring-[#C19A6B]/40"
                      placeholder="••••••••"
                    />
                    <motion.button
                      type="button"
                      onClick={() => setShowPwd((s) => !s)}
                      whileTap={{ scale: 0.92 }}
                      className="absolute right-2 top-1/2 -translate-y-1/2 rounded-md p-1 text-black/50 hover:bg-black/5"
                      aria-label={showPwd ? "Hide password" : "Show password"}
                    >
                      <motion.span
                        key={String(showPwd)}
                        initial={{ rotate: -90, opacity: 0 }}
                        animate={{ rotate: 0, opacity: 1 }}
                        transition={{ duration: 0.2 }}
                      >
                        {showPwd ? <EyeOff size={16} /> : <Eye size={16} />}
                      </motion.span>
                    </motion.button>
                  </div>
                </motion.div>

                {/* Submit */}
                <motion.div variants={item}>
                  <motion.button
                    type="submit"
                    disabled={loading}
                    aria-busy={loading}
                    whileHover={{ scale: 1.01 }}
                    whileTap={{ scale: 0.985 }}
                    className="group relative w-full overflow-hidden rounded-xl px-4 py-2.5 font-medium text-black transition
                               focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C19A6B]/40
                               disabled:opacity-60"
                    style={{ background: "linear-gradient(90deg,#E1C699,#C19A6B)" }}
                  >
                    {/* animated sheen */}
                    <span className="absolute inset-0 pointer-events-none">
                      <span className="absolute -inset-y-1 -left-1/3 w-1/3 rotate-6 bg-white/40 blur-md opacity-0 group-hover:opacity-60 transition-opacity
                                       animate-[button-sheen_1.6s_ease-in-out_infinite]" />
                    </span>
                    <span className="relative inline-flex items-center gap-2">
                      {loading ? (
                        <>
                          <Loader2 className="h-4 w-4 animate-spin" /> Logging in…
                        </>
                      ) : (
                        "Log in"
                      )}
                    </span>
                  </motion.button>
                </motion.div>

                {/* Social auth example (optional) */}
                {/* <motion.div variants={item} className="flex items-center gap-3 py-1">
                  <span className="h-px flex-1 bg-black/10" />
                  <span className="text-[12px] text-black/50">or</span>
                  <span className="h-px flex-1 bg-black/10" />
                </motion.div>
                <motion.button
                  variants={item}
                  type="button"
                  onClick={() => supabase.auth.signInWithOAuth({ provider: "google" })}
                  className="w-full rounded-xl border border-black/10 bg-white px-4 py-2.5 text-sm hover:bg-black/[0.03] transition"
                >
                  Continue with Google
                </motion.button> */}
              </motion.form>

              <motion.p variants={item} className="mt-6 text-center text-sm text-black/60">
                Don’t have an account?{" "}
                <Link
                  to={`/signup?redirect=${encodeURIComponent(redirectTo)}`}
                  className="font-medium text-[#5B0E2D] underline underline-offset-4"
                >
                  Sign up
                </Link>
              </motion.p>
            </motion.div>
          </motion.div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0, transition: { delay: 0.3 } }}
          className="mt-4 text-center text-[12px] text-black/50"
        >
          256-bit SSL • Secure Authentication
        </motion.div>
      </div>

      {/* Keyframes scoped to this page */}
      <style>{`
        @keyframes float {
          0% { transform: translateY(0) translateX(0) }
          50% { transform: translateY(-22px) translateX(12px) }
          100% { transform: translateY(0) translateX(0) }
        }
        @keyframes button-sheen {
          0% { transform: translateX(-120%); opacity: 0 }
          30% { opacity: .6 }
          60% { opacity: .6 }
          100% { transform: translateX(320%); opacity: 0 }
        }
        @media (prefers-reduced-motion: reduce) {
          .animate-[spin_12s_linear_infinite],
          .animate-[float_18s_ease-in-out_infinite],
          .animate-[float_22s_ease-in-out_infinite_reverse],
          .animate-[button-sheen_1.6s_ease-in-out_infinite] {
            animation: none !important;
          }
        }
      `}</style>
    </div>
  );
}
