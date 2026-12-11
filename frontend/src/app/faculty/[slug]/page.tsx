'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { ArrowLeft, Award, BookOpen, GraduationCap, Star, Users } from 'lucide-react';
import { api } from '@/lib/api';
import { Faculty } from '@/lib/types';
import { LectureCard } from '@/components/LectureCard';

export default function FacultyProfilePage() {
  const params = useParams<{ slug: string }>();
  const [faculty, setFaculty] = useState<Faculty | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!params?.slug) return;
    let active = true;
    setLoading(true);
    api
      .getFacultyOne(params.slug)
      .then((data) => {
        if (active) setFaculty(data);
      })
      .catch((err) => {
        if (active) setError(err instanceof Error ? err.message : 'Faculty profile not found');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [params?.slug]);

  if (loading) {
    return (
      <div className="w-full px-4 sm:px-8 lg:px-12 py-12 space-y-6">
        <div className="h-52 rounded-3xl bg-white border border-slate-200 animate-pulse" />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[1, 2, 3].map((n) => (
            <div key={n} className="h-72 rounded-2xl bg-white border border-slate-200 animate-pulse" />
          ))}
        </div>
      </div>
    );
  }

  if (error || !faculty) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 text-center">
        <h1 className="text-2xl font-bold text-slate-900">Faculty Profile Unavailable</h1>
        <p className="text-slate-600 mt-2 mb-6">{error || 'Unable to locate this faculty profile.'}</p>
        <Link
          href="/faculty"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-royal-700 text-white text-sm font-semibold"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Faculty Directory
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Top Profile Header */}
      <section className="bg-navy-900 text-white py-12 border-b border-navy-800">
        <div className="w-full px-4 sm:px-8 lg:px-12">
          <Link
            href="/faculty"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-royal-200 hover:text-white mb-6"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            All Faculty
          </Link>

          <div className="flex flex-col md:flex-row items-start gap-8">
            <img
              src={faculty.photoUrl}
              alt={faculty.name}
              className="w-32 h-32 sm:w-40 sm:h-40 rounded-3xl object-cover border-2 border-white/20 shadow-xl shrink-0"
            />

            <div className="flex-1 space-y-3">
              <div className="flex flex-wrap items-center gap-3">
                <h1 className="text-3xl sm:text-4xl font-bold">{faculty.name}</h1>
                <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-amber-400/20 border border-amber-300/30 text-amber-200 text-xs font-semibold">
                  <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                  {faculty.rating.toFixed(1)} Student Rating
                </span>
              </div>

              <p className="text-base text-sky-300 font-medium">{faculty.designation}</p>
              <p className="text-sm text-slate-300 flex items-center gap-2">
                <GraduationCap className="w-4 h-4 text-royal-300 shrink-0" />
                <span>{faculty.qualifications}</span>
              </p>

              <p className="text-sm text-slate-200 max-w-3xl leading-relaxed pt-1">{faculty.bio}</p>

              <div className="flex flex-wrap gap-3 pt-3">
                <div className="px-4 py-2 rounded-xl bg-white/10 border border-white/10 text-xs flex items-center gap-2">
                  <Award className="w-4 h-4 text-amber-300" />
                  <span>
                    <strong>{faculty.experienceYears}+ Years</strong> Teaching Experience
                  </span>
                </div>
                <div className="px-4 py-2 rounded-xl bg-white/10 border border-white/10 text-xs flex items-center gap-2">
                  <Users className="w-4 h-4 text-sky-300" />
                  <span>
                    <strong>{faculty.studentsTaught.toLocaleString('en-IN')}+</strong> Aspirants Mentored
                  </span>
                </div>
                <div className="px-4 py-2 rounded-xl bg-white/10 border border-white/10 text-xs flex items-center gap-2">
                  <BookOpen className="w-4 h-4 text-emerald-300" />
                  <span>
                    <strong>{faculty.lectures?.length ?? 0}</strong> Available Lecture Batches
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Subjects & Available Lectures */}
      <section className="w-full px-4 sm:px-8 lg:px-12 py-12">
        <div className="bg-white rounded-2xl border border-slate-200 p-5 mb-8 flex flex-wrap items-center gap-2">
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 mr-2">
            Subjects Taught:
          </span>
          {faculty.subjects.split(',').map((subj) => (
            <span
              key={subj.trim()}
              className="px-3 py-1 rounded-lg bg-royal-50 text-royal-800 border border-royal-100 text-xs font-medium"
            >
              {subj.trim()}
            </span>
          ))}
        </div>

        <h2 className="text-2xl font-bold text-slate-900 mb-6">
          Available Lectures by {faculty.name}
        </h2>

        {!faculty.lectures || faculty.lectures.length === 0 ? (
          <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center text-slate-600">
            No active batches listed for this faculty right now.
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {faculty.lectures.map((lec) => (
              <LectureCard
                key={lec.id}
                lecture={{
                  ...lec,
                  faculty: {
                    id: faculty.id,
                    name: faculty.name,
                    slug: faculty.slug,
                    photoUrl: faculty.photoUrl,
                    rating: faculty.rating,
                  },
                }}
              />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
