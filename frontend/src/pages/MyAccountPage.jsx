// src/pages/MyAccountPage.jsx — Premium Profile Dashboard
import { useState } from "react";
import { useAuth } from "../hooks/useAuth";
import { supabase } from "../lib/supabase";
import { useNavigate } from "react-router-dom";
import { Header, RegionBanner, Footer } from "./Homepage";
import { useCurrency } from "../hooks/useCurrency";
import { useRegion } from "../hooks/useRegion";
import { LogOut, Mail, User2, ShieldCheck, Globe2, Wallet, CheckCircle2 } from "lucide-react";

export default function MyAccountPage() {
  const { currency, setCurrency } = useCurrency();
  const { region } = useRegion();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [loading, setLoading] = useState(false);
  const [fullName, setFullName] = useState(user?.user_metadata?.full_name || "");
  const [message, setMessage] = useState("");

  if (!user) return null; // ProtectedRoute guards this

  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage("");

    const { error } = await supabase.auth.updateUser({ data: { full_name: fullName } });

    setLoading(false);

    if (error) {
      setMessage(error.message || "Something went wrong");
    } else {
      setMessage("Profile updated successfully");
    }
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    navigate("/");
  };

  return (
    <div className="min-h-screen bg-neutral-50 text-neutral-900">
      <Header region={region} currency={currency} setCurrency={setCurrency} />
      <RegionBanner region={region} />

      <main className="max-w-6xl mx-auto p-6">
        {/* Page header */}
        <div className="mb-6 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="size-12 grid place-items-center rounded-2xl bg-white border border-black/10 shadow-sm">
              <User2 size={22} />
            </div>
            <div>
              <h1 className="text-2xl md:text-3xl font-semibold">My Account</h1>
              <div className="text-sm text-neutral-600">Manage your profile, preferences and security</div>
            </div>
          </div>
          <button
            onClick={handleLogout}
            className="inline-flex items-center gap-2 rounded-full border border-black/10 bg-white px-4 py-2 text-sm font-medium hover:bg-neutral-50"
          >
            <LogOut size={16} /> Logout
          </button>
        </div>

        {/* Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left column */}
          <section className="lg:col-span-2 space-y-6">
            {/* Profile card */}
            <div className="rounded-2xl border border-black/10 bg-white shadow-sm p-5">
              <h2 className="text-lg font-semibold">Profile</h2>
              <form onSubmit={handleUpdateProfile} className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="sm:col-span-2">
                  <label className="block text-sm font-medium">Full Name</label>
                  <div className="mt-1 relative">
                    <input
                      type="text"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      className="block w-full rounded-lg border border-black/10 bg-white px-3 py-2.5 outline-none focus:ring-2 focus:ring-black/10"
                      placeholder="Your full name"
                    />
                    <div className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-neutral-400">
                      <User2 size={16} />
                    </div>
                  </div>
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-sm font-medium">Email</label>
                  <div className="mt-1 relative">
                    <input
                      type="email"
                      value={user.email || ""}
                      disabled
                      className="block w-full rounded-lg border border-black/10 bg-neutral-50 px-3 py-2.5 text-neutral-600"
                    />
                    <div className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-neutral-400">
                      <Mail size={16} />
                    </div>
                  </div>
                </div>

                {message && (
                  <div className="sm:col-span-2">
                    <div className={`inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-sm ${
                      message.toLowerCase().includes('success')
                        ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                        : 'bg-rose-50 text-rose-700 border border-rose-200'
                    }`}>
                      <CheckCircle2 size={16} /> {message}
                    </div>
                  </div>
                )}

                <div className="sm:col-span-2">
                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full rounded-full py-2.5 text-black font-medium shadow-sm hover:shadow transition active:scale-[0.99] disabled:opacity-60"
                    style={{ background: "linear-gradient(90deg,#E1C699,#C19A6B)" }}
                  >
                    {loading ? "Saving…" : "Update Profile"}
                  </button>
                </div>
              </form>
            </div>

            {/* Preferences */}
            <div className="rounded-2xl border border-black/10 bg-white shadow-sm p-5">
              <h2 className="text-lg font-semibold">Preferences</h2>
              <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium">Currency</label>
                  <div className="mt-1 relative">
                    <select
                      value={currency}
                      onChange={(e) => setCurrency(e.target.value)}
                      className="block w-full rounded-lg border border-black/10 bg-white px-3 py-2.5 outline-none focus:ring-2 focus:ring-black/10"
                    >
                      <option value="INR">INR (₹)</option>
                      <option value="USD">USD ($)</option>
                      <option value="EUR">EUR (€)</option>
                      <option value="GBP">GBP (£)</option>
                      <option value="AUD">AUD (A$)</option>
                    </select>
                    <div className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-neutral-400">
                      <Wallet size={16} />
                    </div>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium">Region</label>
                  <div className="mt-1 relative">
                    <input
                      value={region}
                      disabled
                      className="block w-full rounded-lg border border-black/10 bg-neutral-50 px-3 py-2.5 text-neutral-600"
                    />
                    <div className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-neutral-400">
                      <Globe2 size={16} />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* Right column */}
          <aside className="space-y-6">
            {/* Security */}
            <div className="rounded-2xl border border-black/10 bg-white shadow-sm p-5">
              <h3 className="text-base font-semibold flex items-center gap-2"><ShieldCheck size={16} /> Security</h3>
              <p className="mt-2 text-sm text-neutral-600">We protect your personal information with industry‑standard encryption.</p>
              <a
                href="#"
                className="mt-3 inline-flex items-center justify-center rounded-full border border-black/10 bg-white px-4 py-2 text-sm font-medium hover:bg-neutral-50"
                onClick={(e) => { e.preventDefault(); alert('Password reset flow not wired yet.'); }}
              >
                Change Password
              </a>
            </div>

            {/* Help & Support */}
            <div className="rounded-2xl border border-black/10 bg-white shadow-sm p-5">
              <h3 className="text-base font-semibold">Help & Support</h3>
              <ul className="mt-2 text-sm text-neutral-700 space-y-1">
                <li>• Shipping & returns policy</li>
                <li>• Order tracking</li>
                <li>• Contact support</li>
              </ul>
            </div>
          </aside>
        </div>
      </main>

      <Footer />
    </div>
  );
}
