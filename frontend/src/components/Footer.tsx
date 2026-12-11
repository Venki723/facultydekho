import React from 'react';
import Link from 'next/link';
import { GraduationCap, Mail, MapPin, Phone, ShieldCheck } from 'lucide-react';

export function Footer() {
  return (
    <footer className="bg-navy-950 text-slate-300 border-t border-navy-800 print:hidden">
      <div className="w-full px-4 sm:px-8 lg:px-12 py-14">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
          {/* Brand Column */}
          <div>
            <Link href="/" className="flex items-center gap-2.5 mb-4">
              <div className="w-9 h-9 rounded-xl bg-royal-700 flex items-center justify-center">
                <GraduationCap className="w-5 h-5 text-white" />
              </div>
              <span className="text-xl font-extrabold text-white tracking-tight">
                Faculty<span className="text-royal-400">Dekho</span>
              </span>
            </Link>
            <p className="text-sm text-slate-400 leading-relaxed mb-5">
              India&apos;s trusted marketplace for CA, CS, CMA &amp; CFA recorded lecture batches. Compare faculty, verify syllabus updates, and order genuine courses with instant confirmation.
            </p>
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-navy-900 border border-navy-700 text-xs text-slate-300">
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
              <span>Razorpay Secured Checkout</span>
            </div>
          </div>

          {/* Categories */}
          <div>
            <h4 className="text-white font-bold text-sm uppercase tracking-wider mb-4">
              Exam Categories
            </h4>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link href="/courses?category=CA" className="hover:text-white transition-colors">
                  CA Foundation, Inter &amp; Final
                </Link>
              </li>
              <li>
                <Link href="/courses?category=CS" className="hover:text-white transition-colors">
                  CS CSEET, Executive &amp; Prof.
                </Link>
              </li>
              <li>
                <Link href="/courses?category=CMA" className="hover:text-white transition-colors">
                  CMA Foundation, Inter &amp; Final
                </Link>
              </li>
              <li>
                <Link href="/courses?category=CFA" className="hover:text-white transition-colors">
                  CFA Level I, II &amp; III
                </Link>
              </li>
              <li>
                <Link href="/faculty" className="hover:text-white transition-colors">
                  Browse All Faculty
                </Link>
              </li>
            </ul>
          </div>

          {/* Portals & Quick Links */}
          <div>
            <h4 className="text-white font-bold text-sm uppercase tracking-wider mb-4">
              Student &amp; Admin Portals
            </h4>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link href="/student/dashboard" className="hover:text-white transition-colors">
                  Student Dashboard
                </Link>
              </li>
              <li>
                <Link href="/student/orders" className="hover:text-white transition-colors">
                  Order History &amp; Receipts
                </Link>
              </li>
              <li>
                <Link href="/student/lectures" className="hover:text-white transition-colors">
                  Purchased Lectures
                </Link>
              </li>
              <li>
                <Link href="/cart" className="hover:text-white transition-colors">
                  Shopping Cart
                </Link>
              </li>
              <li>
                <Link href="/admin" className="hover:text-white transition-colors">
                  Admin Dashboard
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact Info */}
          <div>
            <h4 className="text-white font-bold text-sm uppercase tracking-wider mb-4">
              Contact &amp; Support
            </h4>
            <ul className="space-y-3 text-sm text-slate-400">
              <li className="flex items-start gap-2.5">
                <Mail className="w-4 h-4 text-royal-400 shrink-0 mt-0.5" />
                <a href="mailto:facultydekho@gmail.com" className="hover:text-white transition-colors">
                  facultydekho@gmail.com
                </a>
              </li>
              <li className="flex items-start gap-2.5">
                <Phone className="w-4 h-4 text-royal-400 shrink-0 mt-0.5" />
                <span>+91 98200 45120 (Mon–Sat, 10 AM – 7 PM)</span>
              </li>
              <li className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-royal-400 shrink-0 mt-0.5" />
                <span>402, Trade Arcade, Laxmi Nagar &amp; Andheri East, India</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 pt-8 border-t border-navy-800 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <p>© {new Date().getFullYear()} FacultyDekho EdTech Marketplace. All rights reserved.</p>
          <p>Demo Marketplace MVP — Test Mode Payments Only (No Real Transactions)</p>
        </div>
      </div>
    </footer>
  );
}
