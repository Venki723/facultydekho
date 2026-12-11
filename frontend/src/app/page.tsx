'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  ArrowRight,
  Award,
  BadgeCheck,
  BookOpen,
  Briefcase,
  Calculator,
  CheckCircle2,
  CreditCard,
  Headphones,
  Scale,
  Search,
  ShieldCheck,
  Sparkles,
  Star,
  TrendingUp,
  Truck,
} from 'lucide-react';
import { api } from '@/lib/api';
import { Category, Faculty, Lecture } from '@/lib/types';
import { LectureCard } from '@/components/LectureCard';
import { FacultyCard } from '@/components/FacultyCard';

const CATEGORY_VISUALS: Record<
  string,
  { icon: React.ComponentType<{ className?: string }>; badge: string; accent: string }
> = {
  CA: {
    icon: Calculator,
    badge: 'ICAI New Scheme',
    accent: 'from-navy-900 to-royal-700',
  },
  CS: {
    icon: Scale,
    badge: 'ICSI Executive & Prof.',
    accent: 'from-indigo-950 to-royal-700',
  },
  CMA: {
    icon: Briefcase,
    badge: 'ICMAI Cost & Mgmt',
    accent: 'from-slate-900 to-sky-700',
  },
  CFA: {
    icon: TrendingUp,
    badge: 'Global Finance Prep',
    accent: 'from-navy-950 to-blue-700',
  },
};

const TESTIMONIALS = [
  {
    name: 'Ritika Agrawal',
    rank: 'CA Final • AIR 19 (Nov 2025)',
    course: 'CA Final FR & AFM',
    quote:
      'Comparing faculty demo batches and ordering both FR and AFM together on FacultyDekho saved me days of research. Dispatch was instant and the books arrived in 3 days.',
  },
  {
    name: 'Devansh Chatterjee',
    rank: 'CS Executive • Both Groups Cleared',
    course: 'CS Company Law & CMSL',
    quote:
      'CS Nandini Iyer’s Company Law batch was exactly what I needed. Clear pricing, Razorpay instant receipt, and super responsive student support whenever I had a validity query.',
  },
  {
    name: 'Meera Krishnan',
    rank: 'CFA Level I • >90th Percentile',
    course: 'CFA Level I Intensive',
    quote:
      'As a working analyst in Bengaluru, having structured subject filters helped me pick the exact CFA batch matching my timeline. Cleanest EdTech marketplace I have used.',
  },
];

const WHY_CHOOSE = [
  {
    icon: BadgeCheck,
    title: '100% Authorized Faculty Batches',
    desc: 'Every lecture listing is sourced directly from India’s leading CA, CS, CMA & CFA educators with latest exam amendments.',
  },
  {
    icon: Truck,
    title: 'Fast Google Drive & Pen Drive Delivery',
    desc: 'Receive activation credentials quickly with printed color books & chart summaries dispatched pan-India.',
  },
  {
    icon: CreditCard,
    title: 'Transparent Pricing & Instant Receipts',
    desc: 'Zero hidden fees. Compare MRP vs batch fee upfront and pay safely via Razorpay UPI, Cards & NetBanking.',
  },
  {
    icon: Headphones,
    title: 'Dedicated Aspirant Guidance',
    desc: 'Stuck choosing between Regular vs Fast-Track? Reach our academic advisors for tailored subject recommendations.',
  },
];

export default function HomePage() {
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState('');
  const [categories, setCategories] = useState<Category[]>([]);
  const [featuredFaculty, setFeaturedFaculty] = useState<Faculty[]>([]);
  const [popularLectures, setPopularLectures] = useState<Lecture[]>([]);
  const [latestLectures, setLatestLectures] = useState<Lecture[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    async function loadHome() {
      try {
        const [cats, facs, pop, lat] = await Promise.all([
          api.getCategories(),
          api.getFaculty({ featured: 'true' }),
          api.getLectures({ sort: 'popularity' }),
          api.getLectures({ latest: 'true', sort: 'latest' }),
        ]);
        if (!active) return;
        setCategories(cats);
        setFeaturedFaculty(facs.slice(0, 4));
        setPopularLectures(pop.slice(0, 4));
        setLatestLectures(lat.slice(0, 4));
      } finally {
        if (active) setLoading(false);
      }
    }
    loadHome();
    return () => {
      active = false;
    };
  }, []);

  const handleHeroSearch = (e: React.FormEvent) => {
    e.preventDefault();
    router.push(
      searchQuery.trim()
        ? `/courses?search=${encodeURIComponent(searchQuery.trim())}`
        : '/courses',
    );
  };

  return (
    <div>
      {/* HERO SECTION */}
      <section className="relative bg-navy-900 bg-grid-navy text-white overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-navy-950/90 via-navy-900/85 to-royal-800/70 pointer-events-none" />
        <div className="relative w-full px-4 sm:px-8 lg:px-12 py-16 sm:py-22 lg:py-24">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            <div className="lg:col-span-7 space-y-6">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/10 border border-white/15 text-xs font-semibold text-royal-200 backdrop-blur-sm">
                <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                <span>Trusted by 1,80,000+ CA, CS, CMA &amp; CFA Aspirants Across India</span>
              </div>

              <h1 className="text-3xl sm:text-4xl lg:text-[2.75rem] font-bold tracking-tight leading-[1.14]">
                Learn from India&apos;s{' '}
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-sky-300 via-royal-200 to-white">
                  Best Faculty
                </span>
              </h1>

              <p className="text-base sm:text-lg text-slate-300 max-w-2xl leading-relaxed">
                Explore, compare, and purchase verified recorded lecture batches for{' '}
                <strong className="text-white font-semibold">CA, CS, CMA &amp; CFA</strong> examinations. Curated from All-India Ranker mentors with transparent pricing and instant Razorpay order confirmation.
              </p>

              {/* Hero Search Bar */}
              <form
                onSubmit={handleHeroSearch}
                className="bg-white p-2 rounded-2xl shadow-2xl flex flex-col sm:flex-row gap-2 max-w-2xl border border-white/20"
              >
                <div className="flex items-center gap-3 flex-1 px-3 py-1.5">
                  <Search className="w-5 h-5 text-slate-400 shrink-0" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search courses, subjects (e.g. Financial Reporting, GST) or faculty..."
                    className="w-full text-sm sm:text-base text-slate-900 placeholder:text-slate-400 outline-none bg-transparent"
                  />
                </div>
                <button
                  type="submit"
                  className="px-6 py-3 rounded-xl bg-royal-700 hover:bg-royal-800 text-white font-semibold text-sm transition-colors flex items-center justify-center gap-2 shrink-0"
                >
                  Search Lectures
                  <ArrowRight className="w-4 h-4" />
                </button>
              </form>

              {/* Quick Category Pills */}
              <div className="flex flex-wrap items-center gap-2.5 pt-1">
                <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
                  Popular Tracks:
                </span>
                {['CA', 'CS', 'CMA', 'CFA'].map((code) => (
                  <Link
                    key={code}
                    href={`/courses?category=${code}`}
                    className="px-3.5 py-1.5 rounded-lg bg-white/10 hover:bg-royal-600 border border-white/15 text-xs font-semibold text-white transition-colors"
                  >
                    {code} Courses →
                  </Link>
                ))}
              </div>
            </div>

            {/* Hero Showcase Card */}
            <div className="lg:col-span-5">
              <div className="bg-white/10 backdrop-blur-md border border-white/15 rounded-3xl p-6 sm:p-7 shadow-2xl space-y-5">
                <div className="flex items-center justify-between border-b border-white/10 pb-4">
                  <div>
                    <p className="text-xs uppercase tracking-widest text-royal-200 font-semibold">
                      2026 Exam Readiness
                    </p>
                    <h3 className="text-lg font-semibold text-white mt-0.5">
                      Marketplace Highlights
                    </h3>
                  </div>
                  <div className="w-11 h-11 rounded-xl bg-royal-600/30 border border-royal-400/30 flex items-center justify-center">
                    <Award className="w-6 h-6 text-amber-400" />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="bg-navy-950/60 rounded-2xl p-4 border border-white/10">
                    <div className="text-2xl font-bold text-white">24+</div>
                    <div className="text-xs text-slate-300 mt-0.5">Updated Lecture Batches</div>
                  </div>
                  <div className="bg-navy-950/60 rounded-2xl p-4 border border-white/10">
                    <div className="text-2xl font-bold text-sky-300">10+</div>
                    <div className="text-xs text-slate-300 mt-0.5">Renowned National Faculty</div>
                  </div>
                  <div className="bg-navy-950/60 rounded-2xl p-4 border border-white/10">
                    <div className="text-2xl font-bold text-emerald-300">150+</div>
                    <div className="text-xs text-slate-300 mt-0.5">AIR Rankers Mentored</div>
                  </div>
                  <div className="bg-navy-950/60 rounded-2xl p-4 border border-white/10">
                    <div className="text-2xl font-bold text-amber-300">4.9★</div>
                    <div className="text-xs text-slate-300 mt-0.5">Verified Student Rating</div>
                  </div>
                </div>

                <div className="bg-emerald-500/15 border border-emerald-400/25 rounded-2xl p-3.5 flex items-center gap-3 text-xs text-emerald-100">
                  <ShieldCheck className="w-5 h-5 text-emerald-400 shrink-0" />
                  <span>
                    Instant order confirmation &amp; Razorpay payment verification across every course purchase.
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CATEGORIES SECTION (CA, CS, CMA, CFA) */}
      <section className="w-full px-4 sm:px-8 lg:px-12 py-16">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <span className="text-xs font-semibold uppercase tracking-widest text-royal-700">
              Browse By Stream
            </span>
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 mt-1">
              Professional Course Categories
            </h2>
          </div>
          <Link
            href="/courses"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-royal-700 hover:text-royal-800"
          >
            View Complete Catalog <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {(categories.length > 0
            ? categories
            : [
                { id: 'ca', code: 'CA', name: 'Chartered Accountancy (CA)', slug: 'ca', tagline: 'Foundation, Inter & Final', description: '', displayOrder: 1, isActive: true, _count: { lectures: 8 } },
                { id: 'cs', code: 'CS', name: 'Company Secretary (CS)', slug: 'cs', tagline: 'CSEET, Executive & Prof.', description: '', displayOrder: 2, isActive: true, _count: { lectures: 6 } },
                { id: 'cma', code: 'CMA', name: 'Cost & Management Accountancy (CMA)', slug: 'cma', tagline: 'Foundation, Inter & Final', description: '', displayOrder: 3, isActive: true, _count: { lectures: 5 } },
                { id: 'cfa', code: 'CFA', name: 'Chartered Financial Analyst (CFA)', slug: 'cfa', tagline: 'Level I, II & III', description: '', displayOrder: 4, isActive: true, _count: { lectures: 5 } },
              ]
          ).map((cat) => {
            const visual = CATEGORY_VISUALS[cat.code] || CATEGORY_VISUALS.CA;
            const Icon = visual.icon;
            return (
              <Link
                key={cat.id}
                href={`/courses?category=${cat.code}`}
                className="group relative bg-white rounded-2xl border border-slate-200 p-6 shadow-card hover:shadow-card-hover hover:-translate-y-1 transition-all duration-300 flex flex-col"
              >
                <div className="flex items-center justify-between mb-4">
                  <div
                    className={`w-12 h-12 rounded-xl bg-gradient-to-br ${visual.accent} flex items-center justify-center text-white shadow-sm`}
                  >
                    <Icon className="w-6 h-6" />
                  </div>
                  <span className="px-2.5 py-1 rounded-full bg-royal-50 text-royal-700 text-xs font-semibold">
                    {cat._count?.lectures ?? 0} Courses
                  </span>
                </div>
                <h3 className="text-lg font-semibold text-slate-900 group-hover:text-royal-700 transition-colors">
                  {cat.name}
                </h3>
                <p className="text-xs font-medium text-slate-500 mt-1 mb-4">
                  {cat.tagline || visual.badge}
                </p>
                <div className="mt-auto pt-3 border-t border-slate-100 flex items-center justify-between text-xs font-semibold text-royal-700">
                  <span>Explore {cat.code} Batches</span>
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* POPULAR LECTURES */}
      <section className="bg-white border-y border-slate-200/80 py-16">
        <div className="w-full px-4 sm:px-8 lg:px-12">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
            <div>
              <span className="text-xs font-semibold uppercase tracking-widest text-royal-700">
                Student Favorites
              </span>
              <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 mt-1">
                Popular Lectures
              </h2>
            </div>
            <Link
              href="/courses?sort=popularity"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-royal-700 hover:text-royal-800"
            >
              All Popular Courses <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {[1, 2, 3, 4].map((n) => (
                <div key={n} className="h-80 rounded-2xl bg-slate-100 animate-pulse" />
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {popularLectures.map((lecture) => (
                <LectureCard key={lecture.id} lecture={lecture} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* FEATURED FACULTY */}
      <section className="w-full px-4 sm:px-8 lg:px-12 py-16">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <span className="text-xs font-semibold uppercase tracking-widest text-royal-700">
              Learn From Rankers &amp; Practitioners
            </span>
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 mt-1">
              Featured Faculty
            </h2>
          </div>
          <Link
            href="/faculty"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-royal-700 hover:text-royal-800"
          >
            Meet All Faculty <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[1, 2, 3, 4].map((n) => (
              <div key={n} className="h-60 rounded-2xl bg-slate-200/70 animate-pulse" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {featuredFaculty.map((fac) => (
              <FacultyCard key={fac.id} faculty={fac} />
            ))}
          </div>
        )}
      </section>

      {/* LATEST COURSES */}
      <section className="bg-slate-100/80 border-y border-slate-200 py-16">
        <div className="w-full px-4 sm:px-8 lg:px-12">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
            <div>
              <span className="text-xs font-semibold uppercase tracking-widest text-royal-700">
                Fresh 2026 Syllabus Editions
              </span>
              <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 mt-1">
                Latest Courses
              </h2>
            </div>
            <Link
              href="/courses?sort=latest"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-royal-700 hover:text-royal-800"
            >
              Browse New Batches <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {[1, 2, 3, 4].map((n) => (
                <div key={n} className="h-80 rounded-2xl bg-white animate-pulse" />
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {latestLectures.map((lecture) => (
                <LectureCard key={lecture.id} lecture={lecture} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* WHY CHOOSE FACULTYDEKHO */}
      <section className="w-full px-4 sm:px-8 lg:px-12 py-16">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <span className="text-xs font-semibold uppercase tracking-widest text-royal-700">
            The FacultyDekho Advantage
          </span>
          <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 mt-1">
            Why Aspirants Choose FacultyDekho
          </h2>
          <p className="text-sm sm:text-base text-slate-600 mt-3">
            Built for serious CA, CS, CMA &amp; CFA candidates who want verified faculty batches, clean fee comparisons, and dependable checkout.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {WHY_CHOOSE.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.title}
                className="bg-white rounded-2xl border border-slate-200 p-6 shadow-card hover:shadow-card-hover transition-shadow"
              >
                <div className="w-12 h-12 rounded-xl bg-royal-50 text-royal-700 flex items-center justify-center mb-4">
                  <Icon className="w-6 h-6" />
                </div>
                <h3 className="font-semibold text-slate-900 text-base mb-2">{item.title}</h3>
                <p className="text-sm text-slate-600 leading-relaxed">{item.desc}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* TESTIMONIALS */}
      <section className="bg-navy-900 text-white py-16">
        <div className="w-full px-4 sm:px-8 lg:px-12">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <span className="text-xs font-semibold uppercase tracking-widest text-sky-300">
                Success Stories
              </span>
              <h2 className="text-2xl sm:text-3xl font-bold mt-1">
                Student Testimonials
              </h2>
            </div>
            <div className="flex items-center gap-2 text-xs text-slate-300">
              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
              <span>Verified Order &amp; Exam Outcomes</span>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {TESTIMONIALS.map((t) => (
              <div
                key={t.name}
                className="bg-navy-800/70 border border-white/10 rounded-2xl p-6 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center gap-1 mb-4">
                    {[1, 2, 3, 4, 5].map((s) => (
                      <Star key={s} className="w-4 h-4 fill-amber-400 text-amber-400" />
                    ))}
                  </div>
                  <p className="text-sm text-slate-200 leading-relaxed mb-6">
                    &ldquo;{t.quote}&rdquo;
                  </p>
                </div>
                <div className="pt-4 border-t border-white/10">
                  <div className="font-semibold text-white text-sm">{t.name}</div>
                  <div className="text-xs text-sky-300 font-medium mt-0.5">{t.rank}</div>
                  <div className="text-[11px] text-slate-400 mt-0.5">{t.course}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA BANNER */}
      <section className="w-full px-4 sm:px-8 lg:px-12 py-16">
        <div className="bg-gradient-to-r from-navy-900 via-navy-800 to-royal-700 rounded-3xl p-8 sm:p-12 text-white flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6 shadow-xl">
          <div className="max-w-xl">
            <h2 className="text-2xl sm:text-3xl font-bold">
              Ready to Start Your Next Attempt With Top Faculty?
            </h2>
            <p className="text-sm sm:text-base text-royal-100 mt-2">
              Browse all CA, CS, CMA &amp; CFA courses, compare faculty credentials, and complete your order in minutes.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <Link
              href="/courses"
              className="px-6 py-3.5 rounded-xl bg-white text-slate-900 font-semibold text-sm hover:bg-slate-100 transition-colors flex items-center gap-2"
            >
              <BookOpen className="w-4 h-4 text-royal-700" />
              Explore Courses
            </Link>
            <Link
              href="/register"
              className="px-6 py-3.5 rounded-xl bg-royal-600 hover:bg-royal-500 border border-royal-400/40 text-white font-semibold text-sm transition-colors"
            >
              Create Student Account
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
