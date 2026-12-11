import React from 'react';
import Link from 'next/link';
import { Award, BookOpen, Star, Users } from 'lucide-react';
import { Faculty } from '@/lib/types';

export function FacultyCard({ faculty }: { faculty: Faculty }) {
  return (
    <Link
      href={`/faculty/${faculty.slug}`}
      className="group bg-white rounded-2xl border border-slate-200/90 shadow-card hover:shadow-card-hover hover:-translate-y-1 transition-all duration-300 p-5 flex flex-col"
    >
      <div className="flex items-start gap-3.5 mb-4">
        <img
          src={faculty.photoUrl}
          alt={faculty.name}
          className="w-14 h-14 rounded-2xl object-cover border border-slate-200 shrink-0 shadow-sm"
        />
        <div className="min-w-0 flex-1">
          <div className="flex items-center justify-between gap-2">
            <h3 className="font-semibold text-slate-900 text-base leading-snug group-hover:text-royal-700 transition-colors">
              {faculty.name}
            </h3>
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-50 text-amber-700 border border-amber-200/70 text-xs font-medium shrink-0 whitespace-nowrap">
              <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
              {faculty.rating.toFixed(1)}
            </span>
          </div>
          <p className="text-xs font-medium text-royal-700 line-clamp-1 mt-0.5">
            {faculty.qualifications}
          </p>
          <p className="text-xs text-slate-500 line-clamp-1 mt-0.5">{faculty.designation}</p>
        </div>
      </div>

      <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed mb-4">
        {faculty.bio}
      </p>

      <div className="flex flex-wrap gap-1.5 mb-4">
        {faculty.subjects
          .split(',')
          .slice(0, 3)
          .map((subj) => (
            <span
              key={subj.trim()}
              className="px-2.5 py-0.5 rounded-md bg-slate-100 text-slate-700 text-[11px] font-normal"
            >
              {subj.trim()}
            </span>
          ))}
      </div>

      <div className="mt-auto pt-3 border-t border-slate-100 flex items-center justify-between gap-2 text-[11px] text-slate-500">
        <span className="flex items-center gap-1 whitespace-nowrap">
          <Award className="w-3.5 h-3.5 text-royal-600 shrink-0" />
          {faculty.experienceYears}+ yrs exp
        </span>
        <span className="flex items-center gap-1 whitespace-nowrap">
          <Users className="w-3.5 h-3.5 text-royal-600 shrink-0" />
          {(faculty.studentsTaught / 1000).toFixed(1)}k+ students
        </span>
        <span className="flex items-center gap-1 font-medium text-slate-800 whitespace-nowrap">
          <BookOpen className="w-3.5 h-3.5 text-royal-600 shrink-0" />
          {faculty._count?.lectures ?? faculty.lectures?.length ?? 0} batches
        </span>
      </div>
    </Link>
  );
}
