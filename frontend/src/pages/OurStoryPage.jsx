// src/pages/OurStoryPage.jsx
import React, { useEffect } from "react";
import {
  Award,
  ShieldCheck,
  Leaf,
  Users,
  MapPin,
  Quote,
  Sparkles,
  ArrowRight,
  Truck,
  Star,
  Palette,
  Ruler,
  Scissors,
  Package,
} from "lucide-react";

import { Header, RegionBanner, Footer } from "./Homepage";
import { useCurrency } from "../hooks/useCurrency";
import { useRegion } from "../hooks/useRegion";

export default function OurStoryPage() {
  useEffect(() => {
    document.title = "Our Story – Sambalpuri Vastra";
  }, []);

  const { currency, setCurrency } = useCurrency();
  const { region } = useRegion();

  return (
    <div className="min-h-screen bg-neutral-50 text-neutral-900">
      <Header region={region} currency={currency} setCurrency={setCurrency} />
      <RegionBanner region={region} />

      <main className="max-w-7xl mx-auto px-4">
        {/* HERO */}
        <section className="relative overflow-hidden rounded-3xl border border-amber-100/70 bg-white my-8">
          <img
            src="/assets/banners/ourstory-hero.jpg"
            alt="Artisan weaving Sambalpuri saree on a wooden handloom"
            className="absolute inset-0 w-full h-full object-cover"
          />
          <div
            className="absolute inset-0"
            style={{
              background:
                "radial-gradient(80% 70% at 70% 30%, rgba(91,14,45,0.28) 0%, rgba(0,0,0,0.35) 55%, rgba(0,0,0,0.60) 100%)",
            }}
          />
          <div
            className="absolute bottom-0 left-0 right-0 h-[2px]"
            style={{
              background: "linear-gradient(90deg,#C19A6B,#E1C699,#C19A6B)",
            }}
          />
          <div className="relative px-6 md:px-10 py-14 md:py-20 text-white">
            <div className="inline-flex items-center gap-2 rounded-full px-3 py-1 text-[12px] font-medium bg-white/15 backdrop-blur border border-white/25">
              <Sparkles size={14} className="text-[#E1C699]" />
              Our Story
            </div>
            <h1 className="mt-3 text-3xl md:text-5xl font-semibold tracking-wide">
              Handwoven in Odisha, <span className="text-white/90">Loved Worldwide</span>
            </h1>
            <p className="text-white/90 mt-3 max-w-2xl md:text-lg">
              We partner directly with weaving communities across Sambalpur & beyond—
              preserving heritage crafts through fair wages, steady work, and modern design.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <a
                href="/artisans"
                className="px-5 py-2.5 rounded-full text-black font-medium"
                style={{ background: "linear-gradient(90deg,#E1C699,#C19A6B)" }}
              >
                Meet the artisans
              </a>
              <a
                href="/collections/sarees"
                className="px-5 py-2.5 rounded-full border border-white/30 bg-white/10 text-white hover:bg-white/15"
              >
                Shop Sambalpuri
              </a>
            </div>
          </div>
        </section>

        {/* TRUST / STATS STRIP */}
        <section className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-10">
          <StatCard icon={<ShieldCheck size={18} />} k="100% Authentic" v="Handloom Guaranteed" />
          <StatCard icon={<Users size={18} />} k="200+ Artisans" v="Across 8 clusters" />
          <StatCard icon={<Truck size={18} />} k={region === "IN" ? "Fast India Delivery" : "Express Worldwide"} v={region === "IN" ? "COD available" : "3–5 business days"} />
          <StatCard icon={<Star size={18} />} k="4.8 / 5" v="2k+ reviews" />
        </section>

        {/* ORIGIN STORY + COLLAGE */}
        <section className="grid md:grid-cols-2 gap-8 mb-12">
          <div className="rounded-3xl overflow-hidden border border-[#E8DFD4] bg-white p-5 md:p-6">
            <h2 className="text-2xl md:text-3xl font-semibold">Why We Started</h2>
            <p className="mt-3 text-black/70 leading-relaxed">
              Sambalpuri ikat is more than fabric—it is a living narrative of community,
              patience, and precision. In 2018, we began with a small group of weavers in
              Sambalpur and Barpali, determined to make their craft viable in a modern market.
            </p>
            <p className="mt-3 text-black/70 leading-relaxed">
              Today, we co-design collections, plan steady production cycles, and ensure
              transparent pricing that values time and skill. Every saree sold sustains a
              household and keeps a tradition alive.
            </p>

            <ul className="mt-4 grid gap-3 text-sm">
              <li className="flex items-start gap-2">
                <span className="mt-0.5 text-[#5B0E2D]"><Palette size={16} /></span>
                Natural & AZO-safe dyes where possible
              </li>
              <li className="flex items-start gap-2">
                <span className="mt-0.5 text-[#5B0E2D]"><Ruler size={16} /></span>
                Patterned warps & wefts planned with master weavers
              </li>
              <li className="flex items-start gap-2">
                <span className="mt-0.5 text-[#5B0E2D]"><Scissors size={16} /></span>
                Finishing, fall-pico support, and careful QC
              </li>
              <li className="flex items-start gap-2">
                <span className="mt-0.5 text-[#5B0E2D]"><Package size={16} /></span>
                Recyclable packaging & careful dispatch
              </li>
            </ul>

            <figure className="mt-5 rounded-2xl border border-[#E8DFD4] bg-white p-4">
              <blockquote className="text-[0.98rem] text-black/80 italic leading-relaxed">
                <Quote size={16} className="inline mr-2 -mt-1 text-[#C19A6B]" style={{ transform: "scaleX(-1)" }} />
                When you choose a Sambalpuri weave, you choose dignity for our artisans
                and a story worth wearing.
                <Quote size={16} className="inline ml-2 -mt-1 text-[#C19A6B]" />
              </blockquote>
              <figcaption className="mt-2 text-[12.5px] text-black/60 text-right">
                — Team Sambalpuri Vastra
              </figcaption>
            </figure>
          </div>

          {/* collage */}
          <div className="grid grid-cols-6 grid-rows-6 gap-3">
            <div className="col-span-6 row-span-4 rounded-3xl overflow-hidden border border-[#E8DFD4] shadow-sm">
              <img
                src="https://images.unsplash.com/photo-1583394838336-acd977736f90?q=80&w=1200&auto=format&fit=crop"
                alt="Artisan weaving on handloom"
                className="w-full h-[20rem] md:h-full object-cover"
                loading="lazy"
                decoding="async"
              />
            </div>
            <div className="col-span-3 row-span-2 rounded-2xl overflow-hidden border border-[#E8DFD4] shadow-sm">
              <img
                src="https://images.unsplash.com/photo-1562391738-b6a9a3ac86f0?q=80&w=700&auto=format&fit=crop"
                alt="Natural dyeing"
                className="w-full h-40 object-cover"
                loading="lazy"
                decoding="async"
              />
            </div>
            <div className="col-span-3 row-span-2 rounded-2xl overflow-hidden border border-[#E8DFD4] shadow-sm">
              <img
                src="https://images.unsplash.com/photo-1543168256-418811576931?q=80&w=700&auto=format&fit=crop"
                alt="Shuttle and threads"
                className="w-full h-40 object-cover"
                loading="lazy"
                decoding="async"
              />
            </div>

            {/* Location chip */}
            <div className="col-span-6">
              <span className="inline-flex items-center gap-2 rounded-full bg-white/90 backdrop-blur px-3 py-1.5 text-[12.5px] border border-white/70">
                <MapPin size={14} className="text-[#5B0E2D]" />
                Sambalpur • Barpali • Nuapatna • Sonepur
              </span>
            </div>
          </div>
        </section>

        {/* VALUES */}
        <section className="mb-12">
          <h2 className="text-2xl md:text-3xl font-semibold">What We Stand For</h2>
          <div className="mt-5 grid md:grid-cols-3 gap-4">
            <ValueCard
              icon={<Award size={18} />}
              title="Authenticity"
              desc="Direct sourcing from clusters, detailed weave notes, and honest photography."
            />
            <ValueCard
              icon={<Users size={18} />}
              title="Fair Wages"
              desc="Transparent pricing and consistent orders that prioritize livelihoods."
            />
            <ValueCard
              icon={<Leaf size={18} />}
              title="Better Materials"
              desc="Natural fibers and mindful dyeing—moving toward lower impact choices."
            />
          </div>
        </section>

        {/* TIMELINE */}
        <section className="mb-12">
          <h2 className="text-2xl md:text-3xl font-semibold">Milestones</h2>
          <div className="mt-5 grid grid-cols-[8px_1fr] gap-x-4 gap-y-4">
            <TimelineItem year="2018" text="Started with 8 looms in Sambalpur; first batch sold out locally." />
            <TimelineItem year="2020" text="Launched global shipping; partnered with 60+ artisans across clusters." />
            <TimelineItem year="2023" text="Introduced curated edits & made-to-order slots to reduce overstock." />
            <TimelineItem year="2025" text="Community fund for education & loom upgradation from every 50 sarees sold." />
          </div>
        </section>

        {/* IMPACT STRIP */}
        <section className="mb-12">
          <div className="rounded-3xl p-[1.5px] bg-gradient-to-r from-amber-200/70 via-amber-100/40 to-transparent">
            <div className="rounded-3xl bg-white/90 backdrop-blur border border-amber-100/70 p-6">
              <h2 className="text-xl md:text-2xl font-semibold">Impact Snapshot</h2>
              <div className="mt-4 grid grid-cols-2 md:grid-cols-4 gap-4">
                <ImpactPill k="Weaver Families" v="200+" />
                <ImpactPill k="Craft Clusters" v="8" />
                <ImpactPill k="Avg. Lead Time" v="10–14 days" />
                <ImpactPill k="Returns" v="Easy 7-day" />
              </div>
            </div>
          </div>
        </section>

        {/* CTA */}
        <section className="mb-16">
          <div className="rounded-3xl overflow-hidden border border-amber-100/70 bg-white">
            <div className="p-6 md:p-8 grid md:grid-cols-2 gap-6 items-center">
              <div>
                <h3 className="text-xl md:text-2xl font-semibold">Wear the Story</h3>
                <p className="text-black/70 mt-2">
                  Explore our festive edits and everyday cottons. Every purchase supports
                  artisan livelihoods and the future of handloom.
                </p>
                <div className="mt-4 flex flex-wrap gap-3">
                  <a
                    href="/collections/festive"
                    className="inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-black font-medium"
                    style={{ background: "linear-gradient(90deg,#E1C699,#C19A6B)" }}
                  >
                    Shop Festive <ArrowRight size={16} />
                  </a>
                  <a
                    href="/collections/sarees"
                    className="inline-flex items-center gap-2 rounded-full px-5 py-2.5 border border-black/15 bg-white hover:bg-black/5"
                  >
                    Browse Sarees <ArrowRight size={16} />
                  </a>
                </div>
              </div>
              <div className="rounded-2xl overflow-hidden border border-[#E8DFD4]">
                <img
                  src="https://images.unsplash.com/photo-1600728616305-2e08f1301a2b?q=80&w=1200&auto=format&fit=crop"
                  alt="Festive collection mood"
                  className="w-full h-56 md:h-64 object-cover"
                  loading="lazy"
                  decoding="async"
                />
              </div>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}

/* ---------- tiny building blocks ---------- */

function StatCard({ icon, k, v }) {
  return (
    <div className="rounded-2xl border border-amber-100/70 bg-white p-4 flex items-center gap-3">
      <div className="grid place-items-center w-9 h-9 rounded-full bg-[#5B0E2D]/10 ring-1 ring-[#C19A6B]/40">
        <span className="text-[#5B0E2D]">{icon}</span>
      </div>
      <div>
        <div className="text-sm font-semibold">{k}</div>
        <div className="text-[12px] text-black/60">{v}</div>
      </div>
    </div>
  );
}

function ValueCard({ icon, title, desc }) {
  return (
    <div className="group rounded-2xl p-[1.5px] bg-gradient-to-br from-amber-200/50 via-amber-100/20 to-transparent">
      <div className="rounded-2xl bg-white border border-black/5 p-5 h-full transition-all duration-300 group-hover:shadow-md">
        <div className="inline-grid place-items-center w-12 h-12 rounded-full bg-[#5B0E2D]/10 ring-1 ring-[#C19A6B]/40 shadow-inner mb-3">
          <span className="text-[#5B0E2D]">{icon}</span>
        </div>
        <div className="text-[1.05rem] font-semibold tracking-wide">{title}</div>
        <p className="text-[13.5px] text-black/65 mt-1.5 leading-relaxed">{desc}</p>
        <span className="mt-3 block h-[2px] w-10 rounded-full bg-gradient-to-r from-amber-300 to-amber-600 group-hover:w-24 transition-all duration-500" />
      </div>
    </div>
  );
}

function TimelineItem({ year, text }) {
  return (
    <>
      <div className="relative">
        <span className="block w-2 h-2 rounded-full bg-[#C19A6B] mt-2" />
        <span className="absolute left-1 top-3 w-[2px] h-[calc(100%+16px)] bg-[#E8DFD4]" />
      </div>
      <div className="rounded-xl bg-white border border-[#E8DFD4] p-4">
        <div className="text-sm font-semibold">{year}</div>
        <div className="text-[13.5px] text-black/70 mt-0.5">{text}</div>
      </div>
    </>
  );
}

function ImpactPill({ k, v }) {
  return (
    <div className="rounded-2xl border border-black/10 bg-white px-4 py-3">
      <div className="text-xs uppercase tracking-wider text-black/50">{k}</div>
      <div className="text-lg font-semibold">{v}</div>
    </div>
  );
}
