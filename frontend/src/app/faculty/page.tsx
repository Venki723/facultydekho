'use client';

import React, { useEffect, useState } from 'react';
import { Search } from 'lucide-react';
import { api } from '@/lib/api';
import { Faculty } from '@/lib/types';
import { FacultyCard } from '@/components/FacultyCard';

const CATS = ['ALL', 'CA', 'CS', 'CMA', 'CFA'];

export default function FacultyDirectoryPage() {
  const [faculty, setFaculty] = useState<Faculty[]>([]);
  const [category, setCategory] = useState('ALL');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    setLoading(true);
    api
      .getFaculty({
        category: category === 'ALL' ? undefined : category,
        search: search.trim() || undefined,
      })
      .then((data) => {
        if (active) setFaculty(data);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [category, search]);

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="bg-navy-900 text-white py-10 border-b border-navy-800">
        <div className="w-full px-4 sm:px-8 lg:px-12">
          <span className="text-xs font-semibold uppercase tracking-widest text-sky-300">
            Academic Mentors
          </span>
          <h1 className="text-3xl sm:text-4xl font-bold mt-1">
            India&apos;s Top CA, CS, CMA &amp; CFA Faculty
          </h1>
          <p className="text-sm text-slate-300 mt-2 max-w-2xl">
            Explore qualifications, student ratings, and available lecture batches from our verified faculty partners.
          </p>
        </div>
      </div>

      <div className="w-full px-4 sm:px-8 lg:px-12 py-8">
        <div className="bg-white rounded-2xl border border-slate-200 p-4 mb-8 shadow-sm flex flex-col md:flex-row gap-4 items-stretch md:items-center justify-between">
          <div className="flex flex-wrap gap-2">
            {CATS.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setCategory(c)}
                className={`px-4 py-2 rounded-xl text-xs font-semibold transition-colors ${
                  category === c
                    ? 'bg-navy-900 text-white'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                {c === 'ALL' ? 'All Streams' : c}
              </button>
            ))}
          </div>

          <div className="relative md:w-80">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search faculty or subject..."
              className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 placeholder:text-slate-400 text-sm outline-none focus:border-royal-600 focus:bg-white"
            />
          </div>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3, 4, 5, 6].map((n) => (
              <div key={n} className="h-56 rounded-2xl bg-white border border-slate-200 animate-pulse" />
            ))}
          </div>
        ) : faculty.length === 0 ? (
          <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center">
            <p className="font-semibold text-slate-900 text-lg">No faculty matched your filter</p>
            <button
              type="button"
              onClick={() => {
                setCategory('ALL');
                setSearch('');
              }}
              className="mt-4 px-5 py-2.5 rounded-xl bg-royal-700 text-white text-sm font-semibold"
            >
              Show All Faculty
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {faculty.map((f) => (
              <FacultyCard key={f.id} faculty={f} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
