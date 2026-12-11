'use client';

import React, { Suspense, useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Filter, RotateCcw, Search, SlidersHorizontal, X } from 'lucide-react';
import { api } from '@/lib/api';
import { Faculty, Lecture } from '@/lib/types';
import { LectureCard } from '@/components/LectureCard';

const CATEGORY_TABS = [
  { code: 'ALL', label: 'All Categories' },
  { code: 'CA', label: 'CA' },
  { code: 'CS', label: 'CS' },
  { code: 'CMA', label: 'CMA' },
  { code: 'CFA', label: 'CFA' },
];

const PRICE_RANGES = [
  { label: 'All Prices', min: '', max: '' },
  { label: 'Under ₹7,000', min: '0', max: '6999' },
  { label: '₹7,000 – ₹10,000', min: '7000', max: '10000' },
  { label: 'Above ₹10,000', min: '10001', max: '' },
];

function CoursesCatalogContent() {
  const searchParams = useSearchParams();
  const router = useRouter();

  const [category, setCategory] = useState(searchParams.get('category') || 'ALL');
  const [subject, setSubject] = useState(searchParams.get('subject') || 'ALL');
  const [facultyId, setFacultyId] = useState(searchParams.get('facultyId') || 'ALL');
  const [minPrice, setMinPrice] = useState(searchParams.get('minPrice') || '');
  const [maxPrice, setMaxPrice] = useState(searchParams.get('maxPrice') || '');
  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [sort, setSort] = useState(searchParams.get('sort') || 'popularity');

  const [lectures, setLectures] = useState<Lecture[]>([]);
  const [subjects, setSubjects] = useState<string[]>([]);
  const [facultyList, setFacultyList] = useState<Faculty[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  // Sync URL search params when navigating via navbar links
  useEffect(() => {
    setCategory(searchParams.get('category') || 'ALL');
    setSearch(searchParams.get('search') || '');
    setSort(searchParams.get('sort') || 'popularity');
    setFacultyId(searchParams.get('facultyId') || 'ALL');
  }, [searchParams]);

  // Load faculty list & subjects
  useEffect(() => {
    api.getFaculty().then(setFacultyList).catch(() => {});
  }, []);

  useEffect(() => {
    api.getSubjects(category).then(setSubjects).catch(() => {});
  }, [category]);

  // Fetch filtered lectures
  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');

    api
      .getLectures({
        category,
        subject,
        facultyId,
        minPrice,
        maxPrice,
        search,
        sort,
      })
      .then((data) => {
        if (active) setLectures(data);
      })
      .catch((err) => {
        if (active) setError(err instanceof Error ? err.message : 'Failed to load courses');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [category, subject, facultyId, minPrice, maxPrice, search, sort]);

  const resetFilters = () => {
    setCategory('ALL');
    setSubject('ALL');
    setFacultyId('ALL');
    setMinPrice('');
    setMaxPrice('');
    setSearch('');
    setSort('popularity');
    router.replace('/courses');
  };

  const hasActiveFilters =
    category !== 'ALL' ||
    subject !== 'ALL' ||
    facultyId !== 'ALL' ||
    minPrice !== '' ||
    maxPrice !== '' ||
    search.trim() !== '';

  const FilterPanel = (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h3 className="font-semibold text-slate-900 flex items-center gap-2 text-sm uppercase tracking-wider">
          <Filter className="w-4 h-4 text-royal-700" />
          Filter Courses
        </h3>
        {hasActiveFilters && (
          <button
            type="button"
            onClick={resetFilters}
            className="text-xs font-medium text-royal-700 hover:text-royal-800 flex items-center gap-1"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset
          </button>
        )}
      </div>

      {/* Category Filter */}
      <div>
        <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">
          Course Category
        </label>
        <div className="grid grid-cols-2 gap-2">
          {CATEGORY_TABS.map((t) => (
            <button
              key={t.code}
              type="button"
              onClick={() => {
                setCategory(t.code);
                setSubject('ALL');
              }}
              className={`px-3 py-2 rounded-xl text-xs font-semibold border text-left transition-all ${
                category === t.code
                  ? 'bg-navy-900 text-white border-navy-900 shadow-sm'
                  : 'bg-slate-50 text-slate-700 border-slate-200 hover:border-royal-300'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {/* Subject Filter */}
      <div>
        <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">
          Subject
        </label>
        <select
          value={subject}
          onChange={(e) => setSubject(e.target.value)}
          className="w-full px-3 py-2.5 rounded-xl border border-slate-200 bg-white text-sm text-slate-800 focus:border-royal-600 outline-none"
        >
          <option value="ALL">All Subjects</option>
          {subjects.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
      </div>

      {/* Faculty Filter */}
      <div>
        <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">
          Faculty
        </label>
        <select
          value={facultyId}
          onChange={(e) => setFacultyId(e.target.value)}
          className="w-full px-3 py-2.5 rounded-xl border border-slate-200 bg-white text-sm text-slate-800 focus:border-royal-600 outline-none"
        >
          <option value="ALL">All Faculty</option>
          {facultyList.map((f) => (
            <option key={f.id} value={f.id}>
              {f.name}
            </option>
          ))}
        </select>
      </div>

      {/* Price Filter */}
      <div>
        <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">
          Price Range
        </label>
        <div className="space-y-1.5 mb-3">
          {PRICE_RANGES.map((p) => {
            const active = minPrice === p.min && maxPrice === p.max;
            return (
              <button
                key={p.label}
                type="button"
                onClick={() => {
                  setMinPrice(p.min);
                  setMaxPrice(p.max);
                }}
                className={`w-full text-left px-3 py-2 rounded-xl text-xs font-medium border transition-colors ${
                  active
                    ? 'bg-royal-50 text-royal-800 border-royal-300'
                    : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                }`}
              >
                {p.label}
              </button>
            );
          })}
        </div>
        <div className="grid grid-cols-2 gap-2">
          <input
            type="number"
            min={0}
            value={minPrice}
            onChange={(e) => setMinPrice(e.target.value)}
            placeholder="Min ₹"
            className="w-full px-3 py-2 rounded-xl bg-white border border-slate-200 text-slate-900 placeholder:text-slate-400 text-xs outline-none focus:border-royal-600"
          />
          <input
            type="number"
            min={0}
            value={maxPrice}
            onChange={(e) => setMaxPrice(e.target.value)}
            placeholder="Max ₹"
            className="w-full px-3 py-2 rounded-xl bg-white border border-slate-200 text-slate-900 placeholder:text-slate-400 text-xs outline-none focus:border-royal-600"
          />
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Header Banner */}
      <div className="bg-navy-900 text-white py-10 border-b border-navy-800">
        <div className="w-full px-4 sm:px-8 lg:px-12">
          <span className="text-xs font-semibold uppercase tracking-widest text-sky-300">
            Course Catalog
          </span>
          <h1 className="text-3xl sm:text-4xl font-bold mt-1">
            {category === 'ALL' ? 'All CA, CS, CMA & CFA Lectures' : `${category} Lecture Batches`}
          </h1>
          <p className="text-sm text-slate-300 mt-2 max-w-2xl">
            Filter by subject, faculty, or budget to find the exact exam batch for your upcoming attempt.
          </p>
        </div>
      </div>

      <div className="w-full px-4 sm:px-8 lg:px-12 py-8">
        {/* Top Search & Sort Bar */}
        <div className="bg-white rounded-2xl border border-slate-200 p-4 mb-6 shadow-sm flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by course title, subject, level, or faculty name..."
              className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 placeholder:text-slate-400 text-sm outline-none focus:border-royal-600 focus:bg-white transition-all"
            />
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => setMobileFiltersOpen(true)}
              className="lg:hidden px-4 py-2.5 rounded-xl border border-slate-200 bg-white text-sm font-medium text-slate-800 flex items-center gap-2"
            >
              <SlidersHorizontal className="w-4 h-4 text-royal-700" />
              Filters
            </button>

            <select
              value={sort}
              onChange={(e) => setSort(e.target.value)}
              className="px-4 py-2.5 rounded-xl border border-slate-200 bg-white text-sm font-medium text-slate-800 outline-none focus:border-royal-600"
            >
              <option value="popularity">Sort: Popularity</option>
              <option value="price_asc">Price: Low to High</option>
              <option value="price_desc">Price: High to Low</option>
              <option value="latest">Sort: Latest Batches</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Desktop Sidebar Filters */}
          <aside className="hidden lg:block lg:col-span-3">
            <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-card sticky top-24">
              {FilterPanel}
            </div>
          </aside>

          {/* Main Grid */}
          <div className="lg:col-span-9">
            <div className="flex items-center justify-between mb-4 text-sm text-slate-600">
              <span>
                Showing <strong className="text-slate-900 font-semibold">{lectures.length}</strong> lecture
                {lectures.length === 1 ? '' : 's'}
              </span>
              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={resetFilters}
                  className="text-xs font-semibold text-royal-700 hover:underline"
                >
                  Clear all filters
                </button>
              )}
            </div>

            {error && (
              <div className="rounded-2xl bg-rose-50 border border-rose-200 p-4 text-sm text-rose-800 mb-6">
                {error}
              </div>
            )}

            {loading ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
                {[1, 2, 3, 4, 5, 6].map((n) => (
                  <div key={n} className="h-84 rounded-2xl bg-white border border-slate-200 animate-pulse" />
                ))}
              </div>
            ) : lectures.length === 0 ? (
              <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center">
                <p className="text-lg font-semibold text-slate-900">No matching lectures found</p>
                <p className="text-sm text-slate-500 mt-1 mb-5">
                  Try clearing one or more filters or searching a broader term.
                </p>
                <button
                  type="button"
                  onClick={resetFilters}
                  className="px-5 py-2.5 rounded-xl bg-royal-700 text-white text-sm font-semibold hover:bg-royal-800"
                >
                  Reset All Filters
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
                {lectures.map((lec) => (
                  <LectureCard key={lec.id} lecture={lec} />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Mobile Filter Drawer */}
      {mobileFiltersOpen && (
        <div className="fixed inset-0 z-50 lg:hidden bg-navy-950/60 backdrop-blur-sm flex justify-end">
          <div className="bg-white w-full max-w-xs h-full p-6 overflow-y-auto shadow-2xl">
            <div className="flex items-center justify-between pb-4 mb-5 border-b border-slate-200">
              <span className="font-bold text-slate-900">Filters</span>
              <button
                type="button"
                onClick={() => setMobileFiltersOpen(false)}
                className="p-1.5 rounded-lg hover:bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            {FilterPanel}
            <button
              type="button"
              onClick={() => setMobileFiltersOpen(false)}
              className="mt-6 w-full py-3 rounded-xl bg-navy-900 text-white font-semibold text-sm"
            >
              Show {lectures.length} Results
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default function CoursesPage() {
  return (
    <Suspense fallback={<div className="w-full p-10 text-sm text-slate-500">Loading catalog...</div>}>
      <CoursesCatalogContent />
    </Suspense>
  );
}
