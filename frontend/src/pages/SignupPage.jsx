// src/pages/SignupPage.jsx
import { useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { supabase } from "../lib/supabase";
import {
  User as UserIcon,
  Mail,
  Lock,
  Eye,
  EyeOff,
  Loader2,
  ShieldCheck,
  Sparkles,
  CheckCircle2,
} from "lucide-react";
// eslint-disable-next-line no-unused-vars
import { motion, AnimatePresence } from "framer-motion";

function getStrength(pwd = "") {
  let score = 0;
  if (pwd.length >= 8) score++;
  if (/[A-Z]/.test(pwd) && /[a-z]/.test(pwd)) score++;
  if (/\d/.test(pwd)) score++;
  if (/[^A-Za-z0-9]/.test(pwd)) score++;
  const labels = ["Very weak", "Weak", "Fair", "Good", "Strong"];
  return { score, label: labels[score] || labels[0] };
}

export default function SignupPage() {
  const [loading, setLoading] = useState(false);
  const [showPwd, setShowPwd] = useState(false);
  const [showPwd2, setShowPwd2] = useState(false);
  const [error, setError] = useState(null);

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [pwd, setPwd] = useState("");
  const [pwd2, setPwd2] = useState("");

  const navigate = useNavigate();
  const location = useLocation();

  // ?redirect=/checkout (fallback "/")
  const searchParams = new URLSearchParams(location.search);
  const redirectTo = searchParams.get("redirect") || "/";

  const strength = getStrength(pwd);
  const pwdMatch = pwd2.length === 0 ? true : pwd === pwd2;

  const canSubmit =
    !loading && name.trim() && email.trim() && pwd.length >= 6 && pwdMatch;

  const handleSignup = async (e) => {
    e.preventDefault();
    setError(null);

    if (!pwdMatch) {
      setError("Passwords do not match.");
      return;
    }
    if (pwd.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }

    setLoading(true);
    const { data, error } = await supabase.auth.signUp({
      email,
      password: pwd,
      options: {
        data: { full_name: name },
        emailRedirectTo: `${window.location.origin}/auth/callback`,
      },
    });
    setLoading(false);

    if (error) {
      setError(error.message || "Signup failed. Please try again.");
      return;
    }

    // Email confirmation ON => no session yet
    if (!data?.session) {
      alert("Signup successful! Please check your email to verify your account.");
      navigate(`/login?redirect=${redirectTo}`, { replace: true });
    } else {
      // Email confirmation OFF => signed in directly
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
  const stagger = { animate: { transition: { staggerChildren: 0.08, delayChildren: 0.12 } } };
  const item = {
    initial: { opacity: 0, y: 12 },
    animate: { opacity: 1, y: 0, transition: { duration: 0.45, ease: "easeOut" } },
  };

  const strengthWidth = `${(strength.score / 4) * 100}%`;
  const strengthColor =
    strength.score >= 4
      ? "bg-emerald-500"
      : strength.score === 3
      ? "bg-lime-500"
      : strength.score === 2
      ? "bg-amber-500"
      : "bg-rose-500";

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
          <div className="mt-1 text-sm text-black/60">Join us — it’s fast and secure</div>
        </motion.div>

        {/* Animated gradient border wrapper */}
        <motion.div variants={cardVariants} initial="initial" animate="animate" className="relative rounded-3xl p-[2px]">
          {/* Conic gradient ring (masked) */}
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
            <motion.div variants={stagger} initial="initial" animate="animate" className="p-6 sm:p-8">
              {/* Trust chips */}
              <motion.div variants={item} className="mb-5 flex items-center justify-center gap-2 text-[12px]">
                <span className="inline-flex items-center gap-1 rounded-full border border-black/10 bg-white px-3 py-1 text-black/70">
                  <ShieldCheck size={14} className="text-emerald-600" /> Secure signup
                </span>
                <span className="inline-flex items-center gap-1 rounded-full border border-black/10 bg-white px-3 py-1 text-black/70">
                  <Sparkles size={14} className="text-amber-600" /> Quick verification
                </span>
              </motion.div>

              <motion.h1 variants={item} className="text-xl font-semibold text-center">
                Create Account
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

              <motion.form variants={stagger} onSubmit={handleSignup} className="mt-5 space-y-4">
                {/* Name */}
                <motion.div variants={item}>
                  <label htmlFor="name" className="block text-sm font-medium text-black/80">
                    Full name
                  </label>
                  <div className="mt-1 relative">
                    <UserIcon
                      size={16}
                      className="absolute left-3 top-1/2 -translate-y-1/2 text-black/40 pointer-events-none"
                    />
                    <input
                      id="name"
                      name="name"
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="w-full rounded-lg border border-black/10 bg-white px-9 py-2 outline-none transition
                                 focus:ring-2 focus:ring-[#C19A6B]/40"
                      placeholder="Ananya Sharma"
                    />
                  </div>
                </motion.div>

                {/* Email */}
                <motion.div variants={item}>
                  <label htmlFor="email" className="block text-sm font-medium text-black/80">
                    Email
                  </label>
                  <div className="mt-1 relative">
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
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full rounded-lg border border-black/10 bg-white px-9 py-2 outline-none transition
                                 focus:ring-2 focus:ring-[#C19A6B]/40"
                      placeholder="you@example.com"
                    />
                  </div>
                </motion.div>

                {/* Password */}
                <motion.div variants={item}>
                  <label htmlFor="password" className="block text-sm font-medium text-black/80">
                    Password
                  </label>
                  <div className="mt-1 relative">
                    <Lock
                      size={16}
                      className="absolute left-3 top-1/2 -translate-y-1/2 text-black/40 pointer-events-none"
                    />
                    <input
                      id="password"
                      name="password"
                      type={showPwd ? "text" : "password"}
                      autoComplete="new-password"
                      required
                      value={pwd}
                      onChange={(e) => setPwd(e.target.value)}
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

                  {/* Strength meter */}
                  <div className="mt-2">
                    <div className="h-1.5 w-full rounded-full bg-black/10 overflow-hidden">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: strengthWidth }}
                        className={`h-full ${strengthColor}`}
                        transition={{ duration: 0.4 }}
                      />
                    </div>
                    <div className="mt-1 text-[12px] text-black/60">
                      {strength.label}
                      <span className="ml-2 text-black/40">
                        Use 8+ chars with upper, lower, number & symbol.
                      </span>
                    </div>
                  </div>
                </motion.div>

                {/* Confirm Password */}
                <motion.div variants={item}>
                  <label htmlFor="password2" className="block text-sm font-medium text-black/80">
                    Confirm password
                  </label>
                  <div className="mt-1 relative">
                    <Lock
                      size={16}
                      className="absolute left-3 top-1/2 -translate-y-1/2 text-black/40 pointer-events-none"
                    />
                    <input
                      id="password2"
                      name="password2"
                      type={showPwd2 ? "text" : "password"}
                      autoComplete="new-password"
                      required
                      value={pwd2}
                      onChange={(e) => setPwd2(e.target.value)}
                      className={`w-full rounded-lg border ${
                        pwd2.length && !pwdMatch ? "border-rose-300" : "border-black/10"
                      } bg-white px-9 py-2 pr-10 outline-none transition
                                 focus:ring-2 focus:ring-[#C19A6B]/40`}
                      placeholder="••••••••"
                    />
                    <motion.button
                      type="button"
                      onClick={() => setShowPwd2((s) => !s)}
                      whileTap={{ scale: 0.92 }}
                      className="absolute right-2 top-1/2 -translate-y-1/2 rounded-md p-1 text-black/50 hover:bg-black/5"
                      aria-label={showPwd2 ? "Hide password" : "Show password"}
                    >
                      <motion.span
                        key={String(showPwd2)}
                        initial={{ rotate: -90, opacity: 0 }}
                        animate={{ rotate: 0, opacity: 1 }}
                        transition={{ duration: 0.2 }}
                      >
                        {showPwd2 ? <EyeOff size={16} /> : <Eye size={16} />}
                      </motion.span>
                    </motion.button>
                  </div>
                  {!pwdMatch && pwd2.length > 0 && (
                    <div className="mt-1 text-[12px] text-rose-600">Passwords do not match.</div>
                  )}
                </motion.div>

                {/* Submit */}
                <motion.div variants={item}>
                  <motion.button
                    type="submit"
                    disabled={!canSubmit}
                    aria-busy={loading}
                    whileHover={{ scale: canSubmit ? 1.01 : 1 }}
                    whileTap={{ scale: canSubmit ? 0.985 : 1 }}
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
                          <Loader2 className="h-4 w-4 animate-spin" /> Creating account…
                        </>
                      ) : (
                        "Sign up"
                      )}
                    </span>
                  </motion.button>
                </motion.div>

                {/* Inline note */}
                <motion.div variants={item} className="flex items-center gap-2 text-[12px] text-black/60">
                  <CheckCircle2 size={14} className="text-emerald-600" />
                  You may need to verify your email to activate the account.
                </motion.div>
              </motion.form>

              <motion.p variants={item} className="mt-6 text-center text-sm text-black/60">
                Already have an account?{" "}
                <Link
                  to={`/login?redirect=${encodeURIComponent(redirectTo)}`}
                  className="font-medium text-[#5B0E2D] underline underline-offset-4"
                >
                  Log in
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

      {/* Keyframes (scoped) */}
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
