import { PrismaClient, Role, OrderStatus, PaymentStatus } from '@prisma/client';
import * as bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding FacultyDekho database...');

  // Clean existing records in reverse dependency order
  await prisma.payment.deleteMany();
  await prisma.orderItem.deleteMany();
  await prisma.order.deleteMany();
  await prisma.lecture.deleteMany();
  await prisma.faculty.deleteMany();
  await prisma.category.deleteMany();
  await prisma.studentProfile.deleteMany();
  await prisma.user.deleteMany();

  // 1. Categories: CA, CS, CMA, CFA
  const categoriesData = [
    {
      name: 'Chartered Accountancy (CA)',
      code: 'CA',
      slug: 'ca',
      tagline: 'ICAI Foundation, Intermediate & Final Exam-Focused Video Courses',
      description:
        'Comprehensive recorded lectures from India’s top ICAI rank-holder faculty covering Financial Reporting, Direct Tax, Audit, Law, SFM/AFM, and Costing.',
      displayOrder: 1,
    },
    {
      name: 'Company Secretary (CS)',
      code: 'CS',
      slug: 'cs',
      tagline: 'ICSI CSEET, Executive & Professional Modules',
      description:
        'Structured conceptual and case-law lectures for Company Law, Jurisprudence, Securities Laws, Drafting, and Corporate Governance.',
      displayOrder: 2,
    },
    {
      name: 'Cost & Management Accountancy (CMA)',
      code: 'CMA',
      slug: 'cma',
      tagline: 'ICMAI Foundation, Intermediate & Final Batches',
      description:
        'Exam-oriented batches on Cost Accounting, Operations Management, Corporate Financial Reporting, and Strategic Cost Management.',
      displayOrder: 3,
    },
    {
      name: 'Chartered Financial Analyst (CFA)',
      code: 'CFA',
      slug: 'cfa',
      tagline: 'CFA Level I, Level II & Level III Global Prep',
      description:
        'In-depth quantitative, equity valuation, fixed income, derivatives, and ethics lectures tailored for global finance candidates.',
      displayOrder: 4,
    },
  ];

  const categories: Record<string, { id: string; code: string }> = {};
  for (const cat of categoriesData) {
    const created = await prisma.category.create({ data: cat });
    categories[cat.code] = { id: created.id, code: created.code };
  }

  // 2. Faculty (10 profiles)
  const facultyData = [
    {
      name: 'CA Arvind Mehta',
      slug: 'ca-arvind-mehta',
      photoUrl: '/images/faculty/faculty-1.svg',
      designation: 'Senior Faculty — Financial Reporting & Accounting',
      qualifications: 'FCA, B.Com (Hons), AIR 4 (CA Final)',
      subjects: 'Financial Reporting, Accounting, Ind AS',
      bio: 'With over 16 years of teaching experience across Delhi and Mumbai, CA Arvind Mehta has mentored more than 45,000 CA aspirants including 68 All-India Rankers. Known for simplifying complex Ind AS standards with visual balance-sheet mapping.',
      experienceYears: 16,
      rating: 4.9,
      studentsTaught: 45200,
      featured: true,
    },
    {
      name: 'CA Priya Deshmukh',
      slug: 'ca-priya-deshmukh',
      photoUrl: '/images/faculty/faculty-2.svg',
      designation: 'Direct Tax & International Taxation Mentor',
      qualifications: 'FCA, LL.B., Diploma in International Tax',
      subjects: 'Direct Tax, International Tax, Income Tax',
      bio: 'CA Priya Deshmukh brings practical corporate advisory experience from Big 4 tax practice into the classroom. Her structured amendment charts and section-by-section memory techniques help students score 70+ in DT.',
      experienceYears: 12,
      rating: 4.9,
      studentsTaught: 32800,
      featured: true,
    },
    {
      name: 'CA Vikramaditya Rao',
      slug: 'ca-vikramaditya-rao',
      photoUrl: '/images/faculty/faculty-3.svg',
      designation: 'Audit & Corporate Law Specialist',
      qualifications: 'FCA, DISA (ICAI), M.Com',
      subjects: 'Auditing & Assurance, Corporate Law, Ethics',
      bio: 'Renowned for turning theory papers into high-scoring assets, CA Vikramaditya Rao uses real corporate audit case studies and ICAI keyword frameworks across Intermediate and Final batches.',
      experienceYears: 14,
      rating: 4.8,
      studentsTaught: 38400,
      featured: true,
    },
    {
      name: 'CS Nandini Iyer',
      slug: 'cs-nandini-iyer',
      photoUrl: '/images/faculty/faculty-4.svg',
      designation: 'Lead Corporate & Securities Law Faculty',
      qualifications: 'FCS, LL.M., AIR 2 (CS Professional)',
      subjects: 'Company Law, Securities Laws, Drafting & Appearances',
      bio: 'A practicing Company Secretary and educator for 11 years, CS Nandini Iyer specializes in SEBI regulations, Companies Act 2013, and high-precision answer drafting for ICSI examinations.',
      experienceYears: 11,
      rating: 4.9,
      studentsTaught: 24500,
      featured: true,
    },
    {
      name: 'CS Siddharth Kulkarni',
      slug: 'cs-siddharth-kulkarni',
      photoUrl: '/images/faculty/faculty-5.svg',
      designation: 'JIGL, Tax Laws & Corporate Restructuring Faculty',
      qualifications: 'ACS, CA (Inter), LL.B.',
      subjects: 'JIGL, Corporate Restructuring, Tax Laws',
      bio: 'Known for crisp bare-act decoding and flowcharts, CS Siddharth Kulkarni helps CS Executive and Professional students master legal interpretation without rote memorization.',
      experienceYears: 9,
      rating: 4.7,
      studentsTaught: 18600,
      featured: false,
    },
    {
      name: 'CMA Rajeshwar Nair',
      slug: 'cma-rajeshwar-nair',
      photoUrl: '/images/faculty/faculty-6.svg',
      designation: 'Cost & Strategic Management Accounting Guru',
      qualifications: 'FCMA, MBA (Finance), AIR 7 (ICMAI Final)',
      subjects: 'Cost Accounting, SCM, Operations Management',
      bio: 'CMA Rajeshwar Nair has 15 years of industrial costing and teaching leadership. His problem-solving bootcamps make Marginal Costing, Standard Costing, and Decision Theory effortless.',
      experienceYears: 15,
      rating: 4.8,
      studentsTaught: 29100,
      featured: true,
    },
    {
      name: 'CMA Anjali Kapoor',
      slug: 'cma-anjali-kapoor',
      photoUrl: '/images/faculty/faculty-7.svg',
      designation: 'Indirect Tax (GST) & Corporate Reporting Faculty',
      qualifications: 'ACMA, M.Com, Certified GST Practitioner',
      subjects: 'Indirect Tax (GST), Corporate Financial Reporting',
      bio: 'Specializing in GST compliance and ICMAI reporting standards, CMA Anjali Kapoor equips students with practical return-filing context alongside rigorous exam problem sets.',
      experienceYears: 10,
      rating: 4.8,
      studentsTaught: 16400,
      featured: false,
    },
    {
      name: 'Rohan Malhotra, CFA',
      slug: 'rohan-malhotra-cfa',
      photoUrl: '/images/faculty/faculty-8.svg',
      designation: 'CFA Charterholder — Equity, Fixed Income & Derivatives',
      qualifications: 'CFA, FRM, IIM Calcutta Alumnus',
      subjects: 'Equity Valuation, Fixed Income, Derivatives, Portfolio Management',
      bio: 'Former institutional fixed-income strategist with 13 years in Mumbai capital markets. Rohan delivers razor-sharp intuition for CFA Level I–III quantitative and valuation models.',
      experienceYears: 13,
      rating: 4.9,
      studentsTaught: 21700,
      featured: true,
    },
    {
      name: 'Dr. Kavita Subramanian, CFA',
      slug: 'dr-kavita-subramanian-cfa',
      photoUrl: '/images/faculty/faculty-9.svg',
      designation: 'Quantitative Methods, FSA & Economics Faculty',
      qualifications: 'Ph.D. (Finance), CFA, M.Sc. Statistics',
      subjects: 'Quantitative Methods, Financial Statement Analysis, Economics',
      bio: 'Dr. Kavita bridges academic rigor with CFA Institute curriculum precision, helping working professionals clear Level I and II in the top 10th percentile.',
      experienceYears: 11,
      rating: 4.8,
      studentsTaught: 14900,
      featured: false,
    },
    {
      name: 'CA Harshvardhan Joshi',
      slug: 'ca-harshvardhan-joshi',
      photoUrl: '/images/faculty/faculty-10.svg',
      designation: 'Advanced Financial Management & Costing Faculty',
      qualifications: 'ACA, CFA Level II Cleared, AIR 11 (CA Final)',
      subjects: 'AFM / SFM, Cost & Management Accounting, Financial Management',
      bio: 'Trusted by thousands of CA Final & Inter students for zero-formula-cramming conceptual mastery in Forex, Derivatives, Portfolio Theory, and Capital Budgeting.',
      experienceYears: 8,
      rating: 4.9,
      studentsTaught: 27300,
      featured: true,
    },
  ];

  const facultyMap: Record<string, string> = {};
  for (const fac of facultyData) {
    const created = await prisma.faculty.create({ data: fac });
    facultyMap[fac.slug] = created.id;
  }

  // 3. Lectures (24 realistic courses across CA, CS, CMA, CFA)
  const lecturesData = [
    // CA Lectures (8)
    {
      title: 'CA Final Financial Reporting (FR) Comprehensive Regular Batch',
      slug: 'ca-final-financial-reporting-regular',
      description:
        'Complete 100% syllabus coverage of CA Final Paper 1 (Financial Reporting) under the New Scheme. Includes Ind AS conceptual derivations, consolidation masterclasses, 650+ solved ICAI questions, and digital color summary charts.',
      subject: 'Financial Reporting',
      level: 'CA Final',
      durationHours: 210,
      validityMonths: 12,
      viewsAllowed: '1.8x Views',
      language: 'Hindi + English (Hinglish)',
      deliveryMode: 'Google Drive + Hardcopy Books',
      price: 11999,
      mrp: 15999,
      thumbnailUrl: '/images/lectures/ca-fr.svg',
      popularityScore: 98,
      isFeatured: true,
      isLatest: false,
      categoryCode: 'CA',
      facultySlug: 'ca-arvind-mehta',
    },
    {
      title: 'CA Final Direct Tax Laws & International Taxation Fast-Track',
      slug: 'ca-final-direct-tax-fast-track',
      description:
        'High-impact revision + problem-solving batch updated for Finance Act 2026. Covers PGBP, Capital Gains, MAT, Transfer Pricing, DTAA, and BEPS in concise exam-ready modules.',
      subject: 'Direct Tax',
      level: 'CA Final',
      durationHours: 115,
      validityMonths: 9,
      viewsAllowed: '1.5x Views',
      language: 'Hindi + English (Hinglish)',
      deliveryMode: 'Google Drive / Pen Drive',
      price: 7499,
      mrp: 9999,
      thumbnailUrl: '/images/lectures/ca-dt.svg',
      popularityScore: 95,
      isFeatured: true,
      isLatest: true,
      categoryCode: 'CA',
      facultySlug: 'ca-priya-deshmukh',
    },
    {
      title: 'CA Final Advanced Financial Management (AFM) Full Course',
      slug: 'ca-final-afm-full-course',
      description:
        'Build deep intuition for Risk Management, Forex, Derivatives, Mutual Funds, Mergers & Acquisitions, and International Financial Management with live Excel financial modeling walkthroughs.',
      subject: 'Advanced Financial Management',
      level: 'CA Final',
      durationHours: 165,
      validityMonths: 12,
      viewsAllowed: '1.8x Views',
      language: 'English + Hindi',
      deliveryMode: 'Google Drive + Printed Workbook',
      price: 9999,
      mrp: 13500,
      thumbnailUrl: '/images/lectures/ca-afm.svg',
      popularityScore: 94,
      isFeatured: true,
      isLatest: true,
      categoryCode: 'CA',
      facultySlug: 'ca-harshvardhan-joshi',
    },
    {
      title: 'CA Final Advanced Auditing, Assurance & Professional Ethics',
      slug: 'ca-final-advanced-auditing',
      description:
        'Master Standards on Auditing (SAs), CARO 2020, Bank & NBFC Audit, ESG Assurance, and Professional Ethics with ICAI examiner-approved presentation templates.',
      subject: 'Auditing & Assurance',
      level: 'CA Final',
      durationHours: 130,
      validityMonths: 9,
      viewsAllowed: '1.5x Views',
      language: 'Hindi + English (Hinglish)',
      deliveryMode: 'Google Drive / Pen Drive',
      price: 7999,
      mrp: 10999,
      thumbnailUrl: '/images/lectures/ca-audit.svg',
      popularityScore: 91,
      isFeatured: false,
      isLatest: false,
      categoryCode: 'CA',
      facultySlug: 'ca-vikramaditya-rao',
    },
    {
      title: 'CA Intermediate Advanced Accounting Regular Batch',
      slug: 'ca-inter-advanced-accounting',
      description:
        'Complete ICAI New Syllabus Paper 1 coverage featuring AS Standards, Amalgamation, Internal Reconstruction, Consolidated Financial Statements, and Branch Accounting.',
      subject: 'Advanced Accounting',
      level: 'CA Intermediate',
      durationHours: 175,
      validityMonths: 12,
      viewsAllowed: '2x Views',
      language: 'Hindi + English (Hinglish)',
      deliveryMode: 'Google Drive + 3 Colored Books',
      price: 8999,
      mrp: 11999,
      thumbnailUrl: '/images/lectures/ca-acc.svg',
      popularityScore: 93,
      isFeatured: true,
      isLatest: false,
      categoryCode: 'CA',
      facultySlug: 'ca-arvind-mehta',
    },
    {
      title: 'CA Intermediate Income Tax & GST Combined Mastery',
      slug: 'ca-inter-taxation-combined',
      description:
        'Full Paper 3 Taxation batch combining Direct Tax (50 Marks) and GST (50 Marks) with MCQ test bank and RTP/MTP solved series.',
      subject: 'Taxation',
      level: 'CA Intermediate',
      durationHours: 155,
      validityMonths: 9,
      viewsAllowed: '1.5x Views',
      language: 'Hindi + English (Hinglish)',
      deliveryMode: 'Google Drive',
      price: 8499,
      mrp: 11499,
      thumbnailUrl: '/images/lectures/ca-tax.svg',
      popularityScore: 89,
      isFeatured: false,
      isLatest: true,
      categoryCode: 'CA',
      facultySlug: 'ca-priya-deshmukh',
    },
    {
      title: 'CA Intermediate Cost & Management Accounting (CMA) Regular',
      slug: 'ca-inter-cost-management-accounting',
      description:
        'Concept-first approach to Material, Labour, Overheads, ABC, Standard Costing, Marginal Costing, and Budgets with 500+ exam questions.',
      subject: 'Cost & Management Accounting',
      level: 'CA Intermediate',
      durationHours: 145,
      validityMonths: 9,
      viewsAllowed: '1.8x Views',
      language: 'Hindi + English (Hinglish)',
      deliveryMode: 'Google Drive + Question Bank',
      price: 7499,
      mrp: 9999,
      thumbnailUrl: '/images/lectures/ca-cost.svg',
      popularityScore: 87,
      isFeatured: false,
      isLatest: false,
      categoryCode: 'CA',
      facultySlug: 'ca-harshvardhan-joshi',
    },
    {
      title: 'CA Foundation Accounting & Business Laws Combo',
      slug: 'ca-foundation-accounting-law-combo',
      description:
        'Designed for Class 12 graduates stepping into CA Foundation. Covers Accounting Principles, Partnership, Company Accounts, Contract Act, and Sale of Goods Act.',
      subject: 'Foundation Accounting & Law',
      level: 'CA Foundation',
      durationHours: 140,
      validityMonths: 9,
      viewsAllowed: '2x Views',
      language: 'Hindi + English (Hinglish)',
      deliveryMode: 'Google Drive',
      price: 5999,
      mrp: 8499,
      thumbnailUrl: '/images/lectures/ca-found.svg',
      popularityScore: 85,
      isFeatured: false,
      isLatest: true,
      categoryCode: 'CA',
      facultySlug: 'ca-vikramaditya-rao',
    },

    // CS Lectures (6)
    {
      title: 'CS Executive Company Law & Practice Complete Batch',
      slug: 'cs-executive-company-law',
      description:
        'In-depth section-wise decoding of Companies Act 2013, Board Procedures, General Meetings, Secretarial Standards, and Case Law digest for ICSI CS Executive.',
      subject: 'Company Law',
      level: 'CS Executive',
      durationHours: 150,
      validityMonths: 12,
      viewsAllowed: '1.8x Views',
      language: 'Hindi + English (Hinglish)',
      deliveryMode: 'Google Drive + Bare Act Notes',
      price: 7999,
      mrp: 10999,
      thumbnailUrl: '/images/lectures/cs-law.svg',
      popularityScore: 92,
      isFeatured: true,
      isLatest: false,
      categoryCode: 'CS',
      facultySlug: 'cs-nandini-iyer',
    },
    {
      title: 'CS Executive Capital Markets & Securities Laws (CMSL)',
      slug: 'cs-executive-securities-laws',
      description:
        'Master SEBI ICDR, LODR, Takeover Code, Insider Trading regulations, and practical capital market compliance scenarios.',
      subject: 'Securities Laws',
      level: 'CS Executive',
      durationHours: 110,
      validityMonths: 9,
      viewsAllowed: '1.5x Views',
      language: 'English + Hindi',
      deliveryMode: 'Google Drive',
      price: 6499,
      mrp: 8999,
      thumbnailUrl: '/images/lectures/cs-cmsl.svg',
      popularityScore: 86,
      isFeatured: false,
      isLatest: true,
      categoryCode: 'CS',
      facultySlug: 'cs-nandini-iyer',
    },
    {
      title: 'CS Executive Jurisprudence, Interpretation & General Laws (JIGL)',
      slug: 'cs-executive-jigl-regular',
      description:
        'Complete coverage of Constitution, CPC, CrPC, Limitation Act, Arbitration, and Interpretation of Statutes with landmark Supreme Court judgements.',
      subject: 'Jurisprudence & General Laws',
      level: 'CS Executive',
      durationHours: 125,
      validityMonths: 9,
      viewsAllowed: '1.8x Views',
      language: 'Hindi + English (Hinglish)',
      deliveryMode: 'Google Drive + Chart Book',
      price: 6299,
      mrp: 8500,
      thumbnailUrl: '/images/lectures/cs-jigl.svg',
      popularityScore: 84,
      isFeatured: false,
      isLatest: false,
      categoryCode: 'CS',
      facultySlug: 'cs-siddharth-kulkarni',
    },
    {
      title: 'CS Professional Drafting, Pleadings & Appearances',
      slug: 'cs-professional-drafting-pleadings',
      description:
        'Practical drafting templates for Shareholder Agreements, Deeds, NCLT Petitions, Appeals, and Legal Opinions tailored for CS Professional candidates.',
      subject: 'Drafting & Appearances',
      level: 'CS Professional',
      durationHours: 95,
      validityMonths: 9,
      viewsAllowed: '1.5x Views',
      language: 'English',
      deliveryMode: 'Google Drive + Draft Compendium',
      price: 6999,
      mrp: 9499,
      thumbnailUrl: '/images/lectures/cs-draft.svg',
      popularityScore: 83,
      isFeatured: false,
      isLatest: true,
      categoryCode: 'CS',
      facultySlug: 'cs-nandini-iyer',
    },
    {
      title: 'CS Professional Corporate Restructuring, Insolvency & Valuation',
      slug: 'cs-professional-corporate-restructuring',
      description:
        'Detailed lectures on M&A, Demergers, IBC 2016 CIRP timelines, Cross-Border Insolvency, and Business Valuation techniques.',
      subject: 'Corporate Restructuring',
      level: 'CS Professional',
      durationHours: 120,
      validityMonths: 12,
      viewsAllowed: '1.8x Views',
      language: 'Hindi + English (Hinglish)',
      deliveryMode: 'Google Drive',
      price: 7499,
      mrp: 9999,
      thumbnailUrl: '/images/lectures/cs-cr.svg',
      popularityScore: 81,
      isFeatured: false,
      isLatest: false,
      categoryCode: 'CS',
      facultySlug: 'cs-siddharth-kulkarni',
    },
    {
      title: 'CSEET Complete Foundation Power Pack',
      slug: 'cseet-complete-foundation-pack',
      description:
        'All-in-one CSEET preparation covering Business Communication, Legal Aptitude, Economic & Business Environment, and Current Affairs.',
      subject: 'CSEET All Subjects',
      level: 'CSEET',
      durationHours: 80,
      validityMonths: 6,
      viewsAllowed: '2x Views',
      language: 'Hindi + English (Hinglish)',
      deliveryMode: 'Google Drive',
      price: 3499,
      mrp: 4999,
      thumbnailUrl: '/images/lectures/cs-cseet.svg',
      popularityScore: 88,
      isFeatured: false,
      isLatest: true,
      categoryCode: 'CS',
      facultySlug: 'cs-siddharth-kulkarni',
    },

    // CMA Lectures (5)
    {
      title: 'CMA Final Strategic Cost Management (SCM) Regular Batch',
      slug: 'cma-final-strategic-cost-management',
      description:
        'Comprehensive ICMAI Final Paper 16 coverage: Target Costing, Life Cycle Costing, Transfer Pricing, Learning Curve, Linear Programming, and Simulation.',
      subject: 'Strategic Cost Management',
      level: 'CMA Final',
      durationHours: 140,
      validityMonths: 12,
      viewsAllowed: '1.8x Views',
      language: 'Hindi + English (Hinglish)',
      deliveryMode: 'Google Drive + Practice Manual',
      price: 8499,
      mrp: 11499,
      thumbnailUrl: '/images/lectures/cma-scm.svg',
      popularityScore: 90,
      isFeatured: true,
      isLatest: false,
      categoryCode: 'CMA',
      facultySlug: 'cma-rajeshwar-nair',
    },
    {
      title: 'CMA Final Corporate Financial Reporting (CFR)',
      slug: 'cma-final-corporate-financial-reporting',
      description:
        'Ind AS, Business Combinations, Government Accounting, XBRL, and Sustainability Reporting designed specifically for ICMAI Final.',
      subject: 'Corporate Financial Reporting',
      level: 'CMA Final',
      durationHours: 135,
      validityMonths: 9,
      viewsAllowed: '1.5x Views',
      language: 'Hindi + English (Hinglish)',
      deliveryMode: 'Google Drive',
      price: 7999,
      mrp: 10500,
      thumbnailUrl: '/images/lectures/cma-cfr.svg',
      popularityScore: 82,
      isFeatured: false,
      isLatest: true,
      categoryCode: 'CMA',
      facultySlug: 'cma-anjali-kapoor',
    },
    {
      title: 'CMA Intermediate Cost Accounting Comprehensive Course',
      slug: 'cma-inter-cost-accounting',
      description:
        'Master Cost Sheet, Process Costing, Contract Costing, Operating Costing, and Variance Analysis with step-by-step ICMAI workbook solutions.',
      subject: 'Cost Accounting',
      level: 'CMA Intermediate',
      durationHours: 130,
      validityMonths: 9,
      viewsAllowed: '1.8x Views',
      language: 'Hindi + English (Hinglish)',
      deliveryMode: 'Google Drive + Pen Drive Option',
      price: 6999,
      mrp: 9499,
      thumbnailUrl: '/images/lectures/cma-cost.svg',
      popularityScore: 89,
      isFeatured: false,
      isLatest: false,
      categoryCode: 'CMA',
      facultySlug: 'cma-rajeshwar-nair',
    },
    {
      title: 'CMA Intermediate Operations Management & Strategic Management',
      slug: 'cma-inter-omsm-batch',
      description:
        'Full OMSM coverage combining quantitative scheduling/forecasting models with crisp strategic management frameworks.',
      subject: 'Operations Management',
      level: 'CMA Intermediate',
      durationHours: 105,
      validityMonths: 9,
      viewsAllowed: '1.5x Views',
      language: 'Hindi + English (Hinglish)',
      deliveryMode: 'Google Drive',
      price: 5499,
      mrp: 7999,
      thumbnailUrl: '/images/lectures/cma-omsm.svg',
      popularityScore: 80,
      isFeatured: false,
      isLatest: false,
      categoryCode: 'CMA',
      facultySlug: 'cma-rajeshwar-nair',
    },
    {
      title: 'CMA Intermediate & Final Indirect Tax Laws (GST & Customs)',
      slug: 'cma-indirect-tax-gst-customs',
      description:
        'Updated GST Supply, Time/Place/Value of Supply, Input Tax Credit, Customs Valuation, and FTP procedures with practical case illustrations.',
      subject: 'Indirect Tax (GST)',
      level: 'CMA Intermediate',
      durationHours: 120,
      validityMonths: 9,
      viewsAllowed: '1.8x Views',
      language: 'Hindi + English (Hinglish)',
      deliveryMode: 'Google Drive + Summary Charts',
      price: 6499,
      mrp: 8999,
      thumbnailUrl: '/images/lectures/cma-gst.svg',
      popularityScore: 84,
      isFeatured: false,
      isLatest: true,
      categoryCode: 'CMA',
      facultySlug: 'cma-anjali-kapoor',
    },

    // CFA Lectures (5)
    {
      title: 'CFA Level I Complete Program — All 10 Topics Intensive',
      slug: 'cfa-level-1-complete-program',
      description:
        'End-to-end CFA Level I preparation covering Quantitative Methods, Economics, FSA, Corporate Issuers, Equity, Fixed Income, Derivatives, Alternatives, Portfolio Management, and Ethics.',
      subject: 'CFA Level I All Topics',
      level: 'CFA Level I',
      durationHours: 220,
      validityMonths: 12,
      viewsAllowed: '2x Views',
      language: 'English',
      deliveryMode: 'Google Drive + Formula Sheet',
      price: 18999,
      mrp: 24999,
      thumbnailUrl: '/images/lectures/cfa-l1.svg',
      popularityScore: 96,
      isFeatured: true,
      isLatest: true,
      categoryCode: 'CFA',
      facultySlug: 'rohan-malhotra-cfa',
    },
    {
      title: 'CFA Level II Equity Valuation & Corporate Finance Mastery',
      slug: 'cfa-level-2-equity-valuation',
      description:
        'Vignette-style problem solving for DCF, Residual Income, Market Multiples, Private Company Valuation, and Dividend Policy.',
      subject: 'Equity Valuation',
      level: 'CFA Level II',
      durationHours: 95,
      validityMonths: 12,
      viewsAllowed: '1.8x Views',
      language: 'English',
      deliveryMode: 'Google Drive + Item-Set Workbook',
      price: 10999,
      mrp: 14999,
      thumbnailUrl: '/images/lectures/cfa-eq.svg',
      popularityScore: 91,
      isFeatured: true,
      isLatest: false,
      categoryCode: 'CFA',
      facultySlug: 'rohan-malhotra-cfa',
    },
    {
      title: 'CFA Level II Fixed Income & Derivatives Deep Dive',
      slug: 'cfa-level-2-fixed-income-derivatives',
      description:
        'Term structure dynamics, binomial interest rate trees, credit analysis models, forward commitments, and contingent claims pricing.',
      subject: 'Fixed Income & Derivatives',
      level: 'CFA Level II',
      durationHours: 85,
      validityMonths: 12,
      viewsAllowed: '1.8x Views',
      language: 'English',
      deliveryMode: 'Google Drive',
      price: 10499,
      mrp: 13999,
      thumbnailUrl: '/images/lectures/cfa-fi.svg',
      popularityScore: 87,
      isFeatured: false,
      isLatest: true,
      categoryCode: 'CFA',
      facultySlug: 'rohan-malhotra-cfa',
    },
    {
      title: 'CFA Level I & II Financial Statement Analysis (FSA) & Quants',
      slug: 'cfa-fsa-quantitative-methods',
      description:
        'Hypothesis testing, multiple regression, machine learning foundations, multinational operations, and intercorporate investments explained clearly.',
      subject: 'Financial Statement Analysis',
      level: 'CFA Level I',
      durationHours: 90,
      validityMonths: 9,
      viewsAllowed: '1.8x Views',
      language: 'English',
      deliveryMode: 'Google Drive',
      price: 8999,
      mrp: 11999,
      thumbnailUrl: '/images/lectures/cfa-fsa.svg',
      popularityScore: 85,
      isFeatured: false,
      isLatest: false,
      categoryCode: 'CFA',
      facultySlug: 'dr-kavita-subramanian-cfa',
    },
    {
      title: 'CFA Level III Portfolio Management & Wealth Planning',
      slug: 'cfa-level-3-portfolio-management',
      description:
        'Constructed-response (essay) workshop covering Behavioral Finance, Private Wealth Management, Institutional IPS, and Asset Allocation.',
      subject: 'Portfolio Management',
      level: 'CFA Level III',
      durationHours: 140,
      validityMonths: 12,
      viewsAllowed: '1.8x Views',
      language: 'English',
      deliveryMode: 'Google Drive + Essay Guide',
      price: 21999,
      mrp: 27999,
      thumbnailUrl: '/images/lectures/cfa-l3.svg',
      popularityScore: 88,
      isFeatured: false,
      isLatest: true,
      categoryCode: 'CFA',
      facultySlug: 'dr-kavita-subramanian-cfa',
    },
  ];

  const lectureMap: Record<string, { id: string; title: string; price: number; facultyName: string; categoryCode: string }> = {};
  for (const lec of lecturesData) {
    const { categoryCode, facultySlug, ...rest } = lec;
    const fac = facultyData.find((f) => f.slug === facultySlug)!;
    const created = await prisma.lecture.create({
      data: {
        ...rest,
        categoryId: categories[categoryCode].id,
        facultyId: facultyMap[facultySlug],
      },
    });
    lectureMap[lec.slug] = {
      id: created.id,
      title: created.title,
      price: created.price,
      facultyName: fac.name,
      categoryCode,
    };
  }

  // 4. Users (1 Admin + 3 Students)
  const adminPasswordHash = await bcrypt.hash('Admin@123', 10);
  const studentPasswordHash = await bcrypt.hash('Student@123', 10);

  await prisma.user.create({
    data: {
      email: 'admin@facultydekho.com',
      passwordHash: adminPasswordHash,
      name: 'FacultyDekho Admin',
      role: Role.ADMIN,
    },
  });

  const student1 = await prisma.user.create({
    data: {
      email: 'student@facultydekho.com',
      passwordHash: studentPasswordHash,
      name: 'Aarav Sharma',
      role: Role.STUDENT,
      studentProfile: {
        create: {
          phone: '+91 9876543210',
          city: 'Mumbai',
          state: 'Maharashtra',
          targetCourse: 'CA',
          attemptYear: 'Nov 2026',
        },
      },
    },
  });

  const student2 = await prisma.user.create({
    data: {
      email: 'ananya.verma@example.com',
      passwordHash: studentPasswordHash,
      name: 'Ananya Verma',
      role: Role.STUDENT,
      studentProfile: {
        create: {
          phone: '+91 9811223344',
          city: 'New Delhi',
          state: 'Delhi',
          targetCourse: 'CS',
          attemptYear: 'Dec 2026',
        },
      },
    },
  });

  const student3 = await prisma.user.create({
    data: {
      email: 'rohan.nair@example.com',
      passwordHash: studentPasswordHash,
      name: 'Rohan Nair',
      role: Role.STUDENT,
      studentProfile: {
        create: {
          phone: '+91 9900112233',
          city: 'Bengaluru',
          state: 'Karnataka',
          targetCourse: 'CFA',
          attemptYear: 'Aug 2026',
        },
      },
    },
  });

  // 5. Sample Orders & Payments
  const frLec = lectureMap['ca-final-financial-reporting-regular'];
  const dtLec = lectureMap['ca-final-direct-tax-fast-track'];
  const afmLec = lectureMap['ca-final-afm-full-course'];
  const csLawLec = lectureMap['cs-executive-company-law'];
  const cfaL1Lec = lectureMap['cfa-level-1-complete-program'];

  // Paid order 1 for student@facultydekho.com
  await prisma.order.create({
    data: {
      orderNumber: 'FD-2026-1001',
      userId: student1.id,
      totalAmount: frLec.price + dtLec.price,
      status: OrderStatus.PAID,
      razorpayOrderId: 'order_demo_FD1001',
      billingName: student1.name,
      billingEmail: student1.email,
      billingPhone: '+91 9876543210',
      items: {
        create: [
          {
            lectureId: frLec.id,
            priceAtPurchase: frLec.price,
            lectureTitle: frLec.title,
            facultyName: frLec.facultyName,
            categoryCode: frLec.categoryCode,
          },
          {
            lectureId: dtLec.id,
            priceAtPurchase: dtLec.price,
            lectureTitle: dtLec.title,
            facultyName: dtLec.facultyName,
            categoryCode: dtLec.categoryCode,
          },
        ],
      },
      payments: {
        create: {
          razorpayOrderId: 'order_demo_FD1001',
          razorpayPaymentId: 'pay_demo_FD1001_verified',
          razorpaySignature: 'sig_demo_verified_1001',
          amount: frLec.price + dtLec.price,
          status: PaymentStatus.VERIFIED,
          method: 'UPI',
          verifiedAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000),
        },
      },
    },
  });

  // Pending order 2 for student@facultydekho.com
  await prisma.order.create({
    data: {
      orderNumber: 'FD-2026-1002',
      userId: student1.id,
      totalAmount: afmLec.price,
      status: OrderStatus.PENDING,
      razorpayOrderId: 'order_demo_FD1002',
      billingName: student1.name,
      billingEmail: student1.email,
      billingPhone: '+91 9876543210',
      items: {
        create: [
          {
            lectureId: afmLec.id,
            priceAtPurchase: afmLec.price,
            lectureTitle: afmLec.title,
            facultyName: afmLec.facultyName,
            categoryCode: afmLec.categoryCode,
          },
        ],
      },
      payments: {
        create: {
          razorpayOrderId: 'order_demo_FD1002',
          amount: afmLec.price,
          status: PaymentStatus.CREATED,
          method: 'Pending Checkout',
        },
      },
    },
  });

  // Paid order 3 for Ananya (CS)
  await prisma.order.create({
    data: {
      orderNumber: 'FD-2026-1003',
      userId: student2.id,
      totalAmount: csLawLec.price,
      status: OrderStatus.PAID,
      razorpayOrderId: 'order_demo_FD1003',
      billingName: student2.name,
      billingEmail: student2.email,
      billingPhone: '+91 9811223344',
      items: {
        create: [
          {
            lectureId: csLawLec.id,
            priceAtPurchase: csLawLec.price,
            lectureTitle: csLawLec.title,
            facultyName: csLawLec.facultyName,
            categoryCode: csLawLec.categoryCode,
          },
        ],
      },
      payments: {
        create: {
          razorpayOrderId: 'order_demo_FD1003',
          razorpayPaymentId: 'pay_demo_FD1003_verified',
          razorpaySignature: 'sig_demo_verified_1003',
          amount: csLawLec.price,
          status: PaymentStatus.VERIFIED,
          method: 'Card',
          verifiedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
        },
      },
    },
  });

  // Paid order 4 for Rohan (CFA)
  await prisma.order.create({
    data: {
      orderNumber: 'FD-2026-1004',
      userId: student3.id,
      totalAmount: cfaL1Lec.price,
      status: OrderStatus.PAID,
      razorpayOrderId: 'order_demo_FD1004',
      billingName: student3.name,
      billingEmail: student3.email,
      billingPhone: '+91 9900112233',
      items: {
        create: [
          {
            lectureId: cfaL1Lec.id,
            priceAtPurchase: cfaL1Lec.price,
            lectureTitle: cfaL1Lec.title,
            facultyName: cfaL1Lec.facultyName,
            categoryCode: cfaL1Lec.categoryCode,
          },
        ],
      },
      payments: {
        create: {
          razorpayOrderId: 'order_demo_FD1004',
          razorpayPaymentId: 'pay_demo_FD1004_verified',
          razorpaySignature: 'sig_demo_verified_1004',
          amount: cfaL1Lec.price,
          status: PaymentStatus.VERIFIED,
          method: 'NetBanking',
          verifiedAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000),
        },
      },
    },
  });

  console.log('Seed completed successfully:');
  console.log('- Categories: 4 (CA, CS, CMA, CFA)');
  console.log('- Faculty: 10');
  console.log('- Lectures: 24');
  console.log('- Demo Student: student@facultydekho.com / Student@123');
  console.log('- Demo Admin: admin@facultydekho.com / Admin@123');
}

main()
  .catch((e) => {
    console.error('Seed error:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
