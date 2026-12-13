/**
 * @license
 * Akhanei.Com — 10-in-1 Student, Career & Productivity Smart Tools Suite
 * Matches numbered sidebar + right workspace layout:
 * 1. SSC/HSC GPA Calculator (BD Board with 4th Subject Bonus)
 * 2. University CGPA Calculator
 * 3. Age Calculator (with Govt/BCS Limit Check)
 * 4. Percentage Calculator
 * 5. Salary Calculator (BD Breakdown)
 * 6. Freelance Income Calculator (with 2.5% Remittance Option)
 * 7. Word & Character Counter
 * 8. Bangla-English Typing Helper
 * 9. CV Builder (Instant Preview & Download)
 * 10. PDF Utility Launcher (Links directly to local PDF/Image tools)
 */

import React, { useMemo, useState } from 'react';
import { useApp } from '../../context/AppContext';
import {
  GraduationCap,
  Award,
  Calendar,
  Percent,
  Wallet,
  Globe,
  FileText,
  Keyboard,
  UserCheck,
  FileStack,
  Plus,
  Trash2,
  Copy,
  Check,
  Download,
  ArrowRight,
  Eraser
} from 'lucide-react';

export type SuiteToolId =
  | 'gpa'
  | 'cgpa'
  | 'age'
  | 'percentage'
  | 'salary'
  | 'freelance'
  | 'word_counter'
  | 'typing_helper'
  | 'cv_builder'
  | 'pdf_utility';

const BD_BOARD_GRADES = [
  { label: 'A+ (80-100)', gp: 5.0 },
  { label: 'A (70-79)', gp: 4.0 },
  { label: 'A- (60-69)', gp: 3.5 },
  { label: 'B (50-59)', gp: 3.0 },
  { label: 'C (40-49)', gp: 2.0 },
  { label: 'D (33-39)', gp: 1.0 },
  { label: 'F (0-32)', gp: 0.0 }
];

const UNI_GRADES = [
  { label: 'A+ (4.00)', gp: 4.0 },
  { label: 'A (3.75)', gp: 3.75 },
  { label: 'A- (3.50)', gp: 3.5 },
  { label: 'B+ (3.25)', gp: 3.25 },
  { label: 'B (3.00)', gp: 3.0 },
  { label: 'B- (2.75)', gp: 2.75 },
  { label: 'C+ (2.50)', gp: 2.5 },
  { label: 'C (2.25)', gp: 2.25 },
  { label: 'D (2.00)', gp: 2.0 },
  { label: 'F (0.00)', gp: 0.0 }
];

const BANGLA_QUICK_CHARS = [
  '৳',
  '।',
  'ঁ',
  'ং',
  'ঃ',
  'ৎ',
  'ক্ষ',
  'জ্ঞ',
  'ঞ্জ',
  'ঞ্চ',
  'ত্ত',
  'স্ত',
  'ন্দ',
  'ম্প',
  'হ্ন',
  '—',
  '‘',
  '’'
];

export const SmartProductivitySuite: React.FC = () => {
  const { language, setCurrentView, showNotification, currentUser, setAuthModalMode, setIsAuthModalOpen } = useApp();
  const isEn = language === 'en';
  const [activeId, setActiveId] = useState<SuiteToolId>('gpa');

  // 1. SSC/HSC GPA State (7 Compulsory + 1 Optional 4th Subject)
  const [compulsoryGps, setCompulsoryGps] = useState<number[]>([5.0, 5.0, 4.0, 5.0, 4.0, 5.0, 5.0]);
  const [optionalGp, setOptionalGp] = useState<number>(5.0);

  const gpaResult = useMemo(() => {
    const hasFail = compulsoryGps.some(gp => gp === 0);
    if (hasFail) {
      return { gpa: 0, bonus: 0, failed: true };
    }
    const compSum = compulsoryGps.reduce((s, v) => s + v, 0);
    const bonus = Math.max(0, optionalGp - 2.0);
    const finalGpa = Math.min(5.0, (compSum + bonus) / 7);
    return { gpa: finalGpa, bonus, failed: false };
  }, [compulsoryGps, optionalGp]);

  // 2. University CGPA State
  const [courses, setCourses] = useState<{ id: string; name: string; credit: number; gp: number }[]>([
    { id: 'c1', name: 'Course 1 (Core)', credit: 3, gp: 4.0 },
    { id: 'c2', name: 'Course 2 (Core)', credit: 3, gp: 3.75 },
    { id: 'c3', name: 'Course 3 (Lab)', credit: 1.5, gp: 4.0 },
    { id: 'c4', name: 'Course 4 (Major)', credit: 3, gp: 3.5 }
  ]);

  const cgpaResult = useMemo(() => {
    const totalCredits = courses.reduce((s, c) => s + Math.max(0, Number(c.credit) || 0), 0);
    const weightedPoints = courses.reduce(
      (s, c) => s + Math.max(0, Number(c.credit) || 0) * Math.max(0, Number(c.gp) || 0),
      0
    );
    const cgpa = totalCredits > 0 ? weightedPoints / totalCredits : 0;
    return { totalCredits, cgpa };
  }, [courses]);

  // 3. Age Calculator State
  const todayIso = new Date().toISOString().slice(0, 10);
  const [birthDate, setBirthDate] = useState('1999-05-15');
  const [targetDate, setTargetDate] = useState(todayIso);

  const ageResult = useMemo(() => {
    const start = new Date(birthDate);
    const end = new Date(targetDate);
    if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime()) || end < start) {
      return null;
    }
    let years = end.getFullYear() - start.getFullYear();
    let months = end.getMonth() - start.getMonth();
    let days = end.getDate() - start.getDate();

    if (days < 0) {
      const prevMonthLastDay = new Date(end.getFullYear(), end.getMonth(), 0).getDate();
      days += prevMonthLastDay;
      months -= 1;
    }
    if (months < 0) {
      months += 12;
      years -= 1;
    }
    const totalDays = Math.floor((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24));
    return { years, months, days, totalDays };
  }, [birthDate, targetDate]);

  // 4. Percentage Calculator State
  const [pctX, setPctX] = useState('15');
  const [pctY, setPctY] = useState('2500');
  const [partVal, setPartVal] = useState('420');
  const [wholeVal, setWholeVal] = useState('600');
  const [fromVal, setFromVal] = useState('1000');
  const [toVal, setToVal] = useState('1250');

  // 5. Salary Calculator State
  const [grossSalary, setGrossSalary] = useState('45000');
  const [basicPct, setBasicPct] = useState('55');
  const [pfPct, setPfPct] = useState('5');
  const [monthlyTax, setMonthlyTax] = useState('500');

  const salaryBreakdown = useMemo(() => {
    const gross = Math.max(0, Number(grossSalary) || 0);
    const basicRate = Math.min(100, Math.max(0, Number(basicPct) || 55));
    const basic = Math.round((gross * basicRate) / 100);
    const remaining = Math.max(0, gross - basic);
    const houseRent = Math.round(remaining * 0.65);
    const medical = Math.round(remaining * 0.22);
    const conveyance = Math.max(0, gross - basic - houseRent - medical);
    const pf = Math.round((basic * Math.max(0, Number(pfPct) || 0)) / 100);
    const tax = Math.max(0, Number(monthlyTax) || 0);
    const netMonthly = Math.max(0, gross - pf - tax);
    return { gross, basic, houseRent, medical, conveyance, pf, tax, netMonthly };
  }, [grossSalary, basicPct, pfPct, monthlyTax]);

  // 6. Freelance Income Calculator State
  const [fxAmount, setFxAmount] = useState('1000');
  const [fxRate, setFxRate] = useState('120');
  const [platformFeePct, setPlatformFeePct] = useState('10');
  const [remittanceBonus, setRemittanceBonus] = useState(true);

  const freelanceResult = useMemo(() => {
    const amount = Math.max(0, Number(fxAmount) || 0);
    const rate = Math.max(0, Number(fxRate) || 0);
    const feePct = Math.min(99, Math.max(0, Number(platformFeePct) || 0));
    const afterFeeUsd = amount * (1 - feePct / 100);
    const baseBdt = afterFeeUsd * rate;
    const bonusBdt = remittanceBonus ? baseBdt * 0.025 : 0;
    const netBdt = baseBdt + bonusBdt;
    return { afterFeeUsd, baseBdt, bonusBdt, netBdt };
  }, [fxAmount, fxRate, platformFeePct, remittanceBonus]);

  // 7. Word Counter State
  const [wcText, setWcText] = useState(
    'Akhanei.Com বাংলাদেশের শিক্ষার্থী ও ফ্রিল্যান্সারদের জন্য ১০০% ফ্রি স্মার্ট টুলস প্ল্যাটফর্ম।'
  );

  const wcStats = useMemo(() => {
    const trimmed = wcText.trim();
    const words = trimmed ? trimmed.split(/\s+/).length : 0;
    const charsWithSpaces = wcText.length;
    const charsNoSpaces = wcText.replace(/\s/g, '').length;
    const sentences = trimmed ? trimmed.split(/[.!?।]+/).filter(s => s.trim().length > 0).length : 0;
    const paragraphs = trimmed ? trimmed.split(/\n+/).filter(p => p.trim().length > 0).length : 0;
    const readingMins = Math.max(1, Math.ceil(words / 180));
    return { words, charsWithSpaces, charsNoSpaces, sentences, paragraphs, readingMins };
  }, [wcText]);

  // 8. Bangla-English Typing Helper State
  const [helperText, setHelperText] = useState('');
  const [copiedHelper, setCopiedHelper] = useState(false);

  const copyTextSafe = async (value: string, successMessage: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedHelper(true);
      showNotification(successMessage);
      setTimeout(() => setCopiedHelper(false), 1800);
    } catch {
      showNotification(isEn ? 'Copy failed in this browser context.' : 'কপি করা যায়নি।');
    }
  };

  // 9. CV Builder State
  const [cvName, setCvName] = useState('মোঃ রাফি আহমেদ');
  const [cvTitle, setCvTitle] = useState('অফিস এক্সিকিউটিভ / ওয়েব ডেভেলপার');
  const [cvPhone, setCvPhone] = useState('01700-000000');
  const [cvEmail, setCvEmail] = useState('rafi.ahmed@example.com');
  const [cvAddress, setCvAddress] = useState('মিরপুর, ঢাকা-১২১৬');
  const [cvObjective, setCvObjective] = useState(
    'দক্ষতা, সততা ও আধুনিক প্রযুক্তির সমন্বয়ে প্রতিষ্ঠানের প্রবৃদ্ধিতে কার্যকর ভূমিকা রাখা।'
  );
  const [cvEducation, setCvEducation] = useState(
    '• B.Sc / Honours (CGPA 3.75/4.00)\n• HSC (GPA 5.00/5.00)\n• SSC (GPA 5.00/5.00)'
  );
  const [cvSkills, setCvSkills] = useState('MS Office, বাংলা ও ইংরেজি টাইপিং, React, Excel, Communication');
  const [cvExperience, setCvExperience] = useState(
    'জুনিয়র কোঅর্ডিনেটর — ১ বছর (ডকুমেন্টেশন, কাস্টমার সাপোর্ট ও রিপোর্ট তৈরি)'
  );

  const downloadCvHtml = () => {
    const escapeHtml = (str: string) =>
      str
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;');
    const html = `<!DOCTYPE html><html lang="${isEn ? 'en' : 'bn'}"><head><meta charset="utf-8"><title>${escapeHtml(
      cvName
    )} - CV</title><style>body{font-family:system-ui,-apple-system,sans-serif;max-width:780px;margin:32px auto;padding:28px;color:#0f172a;line-height:1.6}h1{margin:0;color:#0b2545}h2{border-bottom:2px solid #0284c7;padding-bottom:4px;margin-top:22px;font-size:15px;color:#0b2545}pre{white-space:pre-wrap;font-family:inherit;margin:0}</style></head><body><h1>${escapeHtml(
      cvName
    )}</h1><p><strong>${escapeHtml(cvTitle)}</strong><br>${escapeHtml(cvPhone)} · ${escapeHtml(
      cvEmail
    )} · ${escapeHtml(cvAddress)}</p><h2>${isEn ? 'Career Objective' : 'ক্যারিয়ার উদ্দেশ্য'}</h2><p>${escapeHtml(
      cvObjective
    )}</p><h2>${isEn ? 'Education' : 'শিক্ষাগত যোগ্যতা'}</h2><pre>${escapeHtml(cvEducation)}</pre><h2>${
      isEn ? 'Skills' : 'দক্ষতাসমূহ'
    }</h2><p>${escapeHtml(cvSkills)}</p><h2>${isEn ? 'Experience' : 'কাজের অভিজ্ঞতা'}</h2><pre>${escapeHtml(
      cvExperience
    )}</pre></body></html>`;
    const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${(cvName || 'resume').replace(/[^\w\u0980-\u09FF-]+/g, '-')}-CV.html`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    showNotification(isEn ? 'CV downloaded successfully!' : 'আপনার সিভি (HTML/Printable) ডাউনলোড হয়েছে!');
  };

  const NAV_ITEMS: { id: SuiteToolId; numBn: string; labelBn: string; labelEn: string; icon: React.ElementType }[] = [
    { id: 'gpa', numBn: '১.', labelBn: 'SSC/HSC GPA ক্যালকুলেটর', labelEn: '1. SSC/HSC GPA Calculator', icon: GraduationCap },
    { id: 'cgpa', numBn: '২.', labelBn: 'বিশ্ববিদ্যালয় CGPA ক্যালকুলেটর', labelEn: '2. University CGPA Calculator', icon: Award },
    { id: 'age', numBn: '৩.', labelBn: 'বয়স ক্যালকুলেটর', labelEn: '3. Age Calculator', icon: Calendar },
    { id: 'percentage', numBn: '৪.', labelBn: 'শতকরা (Percentage)', labelEn: '4. Percentage Calculator', icon: Percent },
    { id: 'salary', numBn: '৫.', labelBn: 'বেতন (Salary) ক্যালকুলেটর', labelEn: '5. Salary Calculator', icon: Wallet },
    { id: 'freelance', numBn: '৬.', labelBn: 'ফ্রিল্যান্স ইনকাম ক্যালকুলেটর', labelEn: '6. Freelance Income Calculator', icon: Globe },
    { id: 'word_counter', numBn: '৭.', labelBn: 'ওয়ার্ড কাউন্টার', labelEn: '7. Word Counter', icon: FileText },
    { id: 'typing_helper', numBn: '৮.', labelBn: 'বাংলা-ইংরেজি টাইপিং হেল্পার', labelEn: '8. Bangla-English Typing Helper', icon: Keyboard },
    { id: 'cv_builder', numBn: '৯.', labelBn: 'সিভি বিল্ডার (CV Builder)', labelEn: '9. CV Builder', icon: UserCheck },
    { id: 'pdf_utility', numBn: '১০.', labelBn: 'PDF ইউটিলিটি টুল', labelEn: '10. PDF Utility Tools', icon: FileStack }
  ];

  return (
    <section
      aria-label={isEn ? 'Smart Student & Career Tools Suite' : 'স্মার্ট স্টুডেন্ট ও প্রোডাক্টিভিটি টুলস স্যুইট'}
      className="rounded-2xl border border-slate-800 bg-[#050A14] p-4 sm:p-6 shadow-xl text-slate-100"
    >
      <div className="mb-5 flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-4">
        <div>
          <span className="inline-block rounded bg-[#F97316]/15 px-2.5 py-0.5 text-[11px] font-extrabold text-[#F97316] border border-[#F97316]/30">
            {isEn ? '10-in-1 Interactive Suite · 100% Free' : '১০-ইন-১ ইন্টারেক্টিভ স্মার্ট টুলস · ১০০% ফ্রি'}
          </span>
          <h2 className="mt-1.5 text-lg sm:text-xl font-extrabold text-white">
            {isEn
              ? 'Education, Salary, Typing, CV & PDF Tools Workspace'
              : 'শিক্ষা, বয়স, বেতন, টাইপিং, সিভি ও পিডিএফ স্মার্ট টুলস'}
          </h2>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[290px_1fr] gap-5 items-start">
        {/* Left Numbered Vertical Selector */}
        <aside className="flex flex-col gap-2">
          {NAV_ITEMS.map(item => {
            const isSelected = activeId === item.id;
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveId(item.id)}
                className={`flex items-center gap-2.5 w-full rounded-xl px-4 py-3 text-left text-xs sm:text-sm font-extrabold transition-all cursor-pointer border ${
                  isSelected
                    ? 'bg-[#F97316] text-white border-[#F97316] shadow-lg shadow-orange-950/40'
                    : 'bg-[#0B1221] text-slate-200 border-slate-800 hover:border-slate-700 hover:bg-[#111A2E]'
                }`}
              >
                <Icon className={`h-4 w-4 shrink-0 ${isSelected ? 'text-white' : 'text-[#F97316]'}`} />
                <span className="truncate">
                  {isEn ? item.labelEn : `${item.numBn} ${item.labelBn}`}
                </span>
              </button>
            );
          })}
        </aside>

        {/* Right Interactive Tool Workspace */}
        <div className="rounded-2xl border border-slate-800 bg-[#0B1221] p-5 sm:p-6 space-y-5 min-h-[440px]">
          {/* 1. SSC/HSC GPA CALCULATOR */}
          {activeId === 'gpa' && (
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-lg sm:text-xl font-extrabold text-white">
                  {isEn ? 'SSC / HSC GPA Calculator (Bangladesh Board)' : 'SSC / HSC GPA ক্যালকুলেটর (বাংলাদেশ বোর্ড)'}
                </h3>
                <button
                  type="button"
                  onClick={() => {
                    setCompulsoryGps([5, 5, 5, 5, 5, 5, 5]);
                    setOptionalGp(5);
                  }}
                  className="rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs font-bold text-slate-300 hover:border-[#F97316] hover:text-white"
                >
                  {isEn ? 'Reset All A+' : 'সব A+ রিসেট'}
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {compulsoryGps.map((gp, idx) => (
                  <div key={idx} className="space-y-1.5">
                    <label className="block text-xs font-bold text-slate-400">
                      {isEn ? `Compulsory Subject ${idx + 1}` : `আবশ্যিক বিষয় ${idx + 1}`}
                    </label>
                    <select
                      value={gp}
                      onChange={e => {
                        const next = [...compulsoryGps];
                        next[idx] = Number(e.target.value);
                        setCompulsoryGps(next);
                      }}
                      className="w-full rounded-xl border border-slate-700 bg-[#070C17] px-3.5 py-2.5 text-sm font-bold text-white focus:border-[#F97316] focus:outline-none"
                    >
                      {BD_BOARD_GRADES.map(g => (
                        <option key={g.label} value={g.gp}>
                          {g.label}
                        </option>
                      ))}
                    </select>
                  </div>
                ))}

                <div className="space-y-1.5">
                  <label className="block text-xs font-bold text-slate-400">
                    {isEn ? 'Optional / 4th Subject' : 'চতুর্থ বিষয় (Optional / 4th Subject)'}
                  </label>
                  <select
                    value={optionalGp}
                    onChange={e => setOptionalGp(Number(e.target.value))}
                    className="w-full rounded-xl border border-slate-700 bg-[#070C17] px-3.5 py-2.5 text-sm font-bold text-white focus:border-[#F97316] focus:outline-none"
                  >
                    {BD_BOARD_GRADES.map(g => (
                      <option key={g.label} value={g.gp}>
                        {g.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="rounded-xl border border-[#F97316]/50 bg-[#1B120C] p-5 space-y-1">
                <p className="text-xs font-bold text-slate-300">
                  {isEn
                    ? 'Final GPA Result (Including 4th Subject Bonus)'
                    : 'চূড়ান্ত GPA ফলাফল (চতুর্থ বিষয় বোনাসসহ)'}
                </p>
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <p className="text-3xl sm:text-4xl font-extrabold font-mono text-[#F97316] tabular-nums">
                    {gpaResult.failed ? '0.00 (Fail)' : `${gpaResult.gpa.toFixed(2)} / 5.00`}
                  </p>
                  <span className="text-xs font-semibold text-slate-300 tabular-nums">
                    {isEn ? `4th Subject Bonus: +${gpaResult.bonus.toFixed(2)} pts` : `৪র্থ বিষয় বোনাস পয়েন্ট: +${gpaResult.bonus.toFixed(2)}`}
                  </span>
                </div>
              </div>
            </div>
          )}

          {/* 2. UNIVERSITY CGPA CALCULATOR */}
          {activeId === 'cgpa' && (
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-lg sm:text-xl font-extrabold text-white">
                  {isEn ? 'University CGPA Calculator (4.00 Scale)' : 'বিশ্ববিদ্যালয় CGPA ক্যালকুলেটর (৪.০০ স্কেল)'}
                </h3>
                <button
                  type="button"
                  onClick={() =>
                    setCourses(prev => [
                      ...prev,
                      { id: `c_${Date.now()}`, name: `Course ${prev.length + 1}`, credit: 3, gp: 3.75 }
                    ])
                  }
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#F97316] px-3.5 py-2 text-xs font-extrabold text-white hover:bg-orange-600"
                >
                  <Plus className="h-3.5 w-3.5" /> {isEn ? 'Add Course' : 'কোর্স যোগ করুন'}
                </button>
              </div>

              <div className="space-y-2.5">
                {courses.map((course, idx) => (
                  <div
                    key={course.id}
                    className="grid grid-cols-1 sm:grid-cols-[1fr_110px_150px_42px] gap-2.5 items-center rounded-xl border border-slate-800 bg-[#070C17] p-3"
                  >
                    <input
                      type="text"
                      value={course.name}
                      onChange={e =>
                        setCourses(prev => prev.map((c, i) => (i === idx ? { ...c, name: e.target.value } : c)))
                      }
                      placeholder={isEn ? 'Course name' : 'কোর্সের নাম'}
                      className="rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-xs font-bold text-white"
                    />
                    <input
                      type="number"
                      step="0.5"
                      min="0.5"
                      max="10"
                      value={course.credit}
                      onChange={e =>
                        setCourses(prev =>
                          prev.map((c, i) => (i === idx ? { ...c, credit: Number(e.target.value) } : c))
                        )
                      }
                      aria-label="Credit Hours"
                      className="rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 font-mono text-xs font-bold text-white"
                    />
                    <select
                      value={course.gp}
                      onChange={e =>
                        setCourses(prev => prev.map((c, i) => (i === idx ? { ...c, gp: Number(e.target.value) } : c)))
                      }
                      className="rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-2 text-xs font-bold text-white"
                    >
                      {UNI_GRADES.map(g => (
                        <option key={g.label} value={g.gp}>
                          {g.label}
                        </option>
                      ))}
                    </select>
                    <button
                      type="button"
                      disabled={courses.length <= 1}
                      onClick={() => setCourses(prev => prev.filter((_, i) => i !== idx))}
                      className="flex h-9 w-9 items-center justify-center rounded-lg border border-red-900/60 bg-red-950/40 text-red-400 hover:bg-red-900/50 disabled:opacity-40"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                ))}
              </div>

              <div className="rounded-xl border border-[#F97316]/50 bg-[#1B120C] p-5 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="text-xs font-bold text-slate-300">
                    {isEn ? 'Calculated Cumulative GPA' : 'মোট প্রাপ্ত CGPA ফলাফল'}
                  </p>
                  <p className="text-3xl sm:text-4xl font-extrabold font-mono text-[#F97316] tabular-nums">
                    {cgpaResult.cgpa.toFixed(2)} / 4.00
                  </p>
                </div>
                <p className="text-xs font-bold text-slate-300 tabular-nums">
                  {isEn ? 'Total Credits:' : 'মোট ক্রেডিট:'} <strong className="text-white">{cgpaResult.totalCredits}</strong>
                </p>
              </div>
            </div>
          )}

          {/* 3. AGE CALCULATOR */}
          {activeId === 'age' && (
            <div className="space-y-5">
              <h3 className="text-lg sm:text-xl font-extrabold text-white">
                {isEn ? 'Exact Age Calculator (BCS & Govt Job Ready)' : 'সঠিক বয়স ক্যালকুলেটর (চাকরি ও বিসিএস বয়স হিসাব)'}
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="block text-xs font-bold text-slate-400">
                    {isEn ? 'Date of Birth' : 'জন্ম তারিখ'}
                  </label>
                  <input
                    type="date"
                    value={birthDate}
                    onChange={e => setBirthDate(e.target.value)}
                    className="w-full rounded-xl border border-slate-700 bg-[#070C17] px-3.5 py-2.5 font-mono text-sm text-white"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="block text-xs font-bold text-slate-400">
                    {isEn ? 'Calculate Age On Date' : 'যে তারিখে বয়স হিসাব করবেন'}
                  </label>
                  <input
                    type="date"
                    value={targetDate}
                    onChange={e => setTargetDate(e.target.value)}
                    className="w-full rounded-xl border border-slate-700 bg-[#070C17] px-3.5 py-2.5 font-mono text-sm text-white"
                  />
                </div>
              </div>

              {ageResult ? (
                <div className="rounded-xl border border-[#F97316]/50 bg-[#1B120C] p-5 space-y-2">
                  <p className="text-xs font-bold text-slate-300">{isEn ? 'Exact Age' : 'আপনার বর্তমান বয়স'}</p>
                  <p className="text-2xl sm:text-3xl font-extrabold font-mono text-[#F97316] tabular-nums">
                    {ageResult.years} {isEn ? 'Years' : 'বছর'} · {ageResult.months} {isEn ? 'Months' : 'মাস'} ·{' '}
                    {ageResult.days} {isEn ? 'Days' : 'দিন'}
                  </p>
                  <p className="text-xs text-slate-300">
                    {isEn ? 'Total days:' : 'মোট দিন:'}{' '}
                    <strong className="text-white tabular-nums">{ageResult.totalDays.toLocaleString()}</strong>{' '}
                    {isEn ? 'days' : 'দিন'} · {isEn ? 'Govt job 32-yr limit:' : 'সরকারি চাকরির ৩২ বছর সীমা:'}{' '}
                    <strong className={ageResult.years < 32 ? 'text-emerald-400' : 'text-red-400'}>
                      {ageResult.years < 32
                        ? isEn ? 'Eligible (Under 32 yrs) ✓' : 'যোগ্য (৩২ বছরের নিচে) ✓'
                        : isEn ? 'Over 32 yrs' : '৩২ বছর অতিক্রান্ত'}
                    </strong>
                  </p>
                </div>
              ) : (
                <p className="text-xs font-bold text-red-400">
                  {isEn ? 'Please select a valid birth date and target date.' : 'সঠিক জন্মতারিখ ও লক্ষ্য তারিখ নির্বাচন করুন।'}
                </p>
              )}
            </div>
          )}

          {/* 4. PERCENTAGE CALCULATOR */}
          {activeId === 'percentage' && (
            <div className="space-y-5">
              <h3 className="text-lg sm:text-xl font-extrabold text-white">
                {isEn ? 'All-in-One Percentage Calculator' : 'শতকরা (Percentage) ক্যালকুলেটর'}
              </h3>

              <div className="space-y-4">
                <div className="rounded-xl border border-slate-800 bg-[#070C17] p-4 flex flex-wrap items-center justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-2 text-xs font-bold">
                    <input
                      type="number"
                      value={pctX}
                      onChange={e => setPctX(e.target.value)}
                      className="w-24 rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 font-mono text-white"
                    />
                    <span>{isEn ? '% of' : '% এর'}</span>
                    <input
                      type="number"
                      value={pctY}
                      onChange={e => setPctY(e.target.value)}
                      className="w-28 rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 font-mono text-white"
                    />
                    <span>{isEn ? 'equals' : 'কত হয়?'}</span>
                  </div>
                  <p className="text-xl font-extrabold font-mono text-[#F97316] tabular-nums">
                    {(((Number(pctX) || 0) / 100) * (Number(pctY) || 0)).toFixed(2)}
                  </p>
                </div>

                <div className="rounded-xl border border-slate-800 bg-[#070C17] p-4 flex flex-wrap items-center justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-2 text-xs font-bold">
                    <input
                      type="number"
                      value={partVal}
                      onChange={e => setPartVal(e.target.value)}
                      className="w-24 rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 font-mono text-white"
                    />
                    <span>{isEn ? 'is what % of' : 'সংখ্যাটি'}</span>
                    <input
                      type="number"
                      value={wholeVal}
                      onChange={e => setWholeVal(e.target.value)}
                      className="w-28 rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 font-mono text-white"
                    />
                    <span>{isEn ? '?' : 'এর কত %?'}</span>
                  </div>
                  <p className="text-xl font-extrabold font-mono text-[#F97316] tabular-nums">
                    {(Number(wholeVal) || 0) > 0
                      ? `${(((Number(partVal) || 0) / (Number(wholeVal) || 1)) * 100).toFixed(2)}%`
                      : '0.00%'}
                  </p>
                </div>

                <div className="rounded-xl border border-slate-800 bg-[#070C17] p-4 flex flex-wrap items-center justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-2 text-xs font-bold">
                    <input
                      type="number"
                      value={fromVal}
                      onChange={e => setFromVal(e.target.value)}
                      className="w-24 rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 font-mono text-white"
                    />
                    <span>{isEn ? 'to' : 'থেকে'}</span>
                    <input
                      type="number"
                      value={toVal}
                      onChange={e => setToVal(e.target.value)}
                      className="w-28 rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 font-mono text-white"
                    />
                    <span>{isEn ? '% change' : 'শতকরা পরিবর্তন'}</span>
                  </div>
                  <p className="text-xl font-extrabold font-mono text-[#F97316] tabular-nums">
                    {(Number(fromVal) || 0) > 0
                      ? `${((((Number(toVal) || 0) - (Number(fromVal) || 0)) / (Number(fromVal) || 1)) * 100).toFixed(2)}%`
                      : '0.00%'}
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* 5. SALARY CALCULATOR */}
          {activeId === 'salary' && (
            <div className="space-y-5">
              <h3 className="text-lg sm:text-xl font-extrabold text-white">
                {isEn ? 'Bangladesh Salary Breakdown Calculator' : 'বেতন (Salary) ও ভাতা বিশ্লেষণ ক্যালকুলেটর'}
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-400">
                    {isEn ? 'Monthly Gross Salary (৳)' : 'মাসিক গ্রস বেতন (৳)'}
                  </label>
                  <input
                    type="number"
                    value={grossSalary}
                    onChange={e => setGrossSalary(e.target.value)}
                    className="w-full rounded-xl border border-slate-700 bg-[#070C17] px-3.5 py-2.5 font-mono text-sm text-white"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-400">
                    {isEn ? 'Basic Salary (%)' : 'মূল বেতন / Basic (%)'}
                  </label>
                  <input
                    type="number"
                    value={basicPct}
                    onChange={e => setBasicPct(e.target.value)}
                    className="w-full rounded-xl border border-slate-700 bg-[#070C17] px-3.5 py-2.5 font-mono text-sm text-white"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-400">
                    {isEn ? 'Provident Fund / PF (%)' : 'প্রভিডেন্ট ফান্ড / PF (%)'}
                  </label>
                  <input
                    type="number"
                    value={pfPct}
                    onChange={e => setPfPct(e.target.value)}
                    className="w-full rounded-xl border border-slate-700 bg-[#070C17] px-3.5 py-2.5 font-mono text-sm text-white"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-400">
                    {isEn ? 'Monthly Income Tax Deduction (৳)' : 'মাসিক আয়কর / Tax কর্তন (৳)'}
                  </label>
                  <input
                    type="number"
                    value={monthlyTax}
                    onChange={e => setMonthlyTax(e.target.value)}
                    className="w-full rounded-xl border border-slate-700 bg-[#070C17] px-3.5 py-2.5 font-mono text-sm text-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-xs">
                <div className="rounded-xl border border-slate-800 bg-[#070C17] p-3">
                  <span className="text-slate-400">{isEn ? 'Basic Salary' : 'মূল বেতন (Basic)'}</span>
                  <p className="font-mono text-sm font-extrabold text-white mt-0.5">৳{salaryBreakdown.basic.toLocaleString()}</p>
                </div>
                <div className="rounded-xl border border-slate-800 bg-[#070C17] p-3">
                  <span className="text-slate-400">{isEn ? 'House Rent' : 'বাড়ি ভাড়া'}</span>
                  <p className="font-mono text-sm font-extrabold text-white mt-0.5">৳{salaryBreakdown.houseRent.toLocaleString()}</p>
                </div>
                <div className="rounded-xl border border-slate-800 bg-[#070C17] p-3">
                  <span className="text-slate-400">{isEn ? 'Medical & Conveyance' : 'চিকিৎসা ও যাতায়াত'}</span>
                  <p className="font-mono text-sm font-extrabold text-white mt-0.5">
                    ৳{(salaryBreakdown.medical + salaryBreakdown.conveyance).toLocaleString()}
                  </p>
                </div>
                <div className="rounded-xl border border-slate-800 bg-[#070C17] p-3">
                  <span className="text-slate-400">{isEn ? 'Total Deductions (PF+Tax)' : 'মোট কর্তন (PF+Tax)'}</span>
                  <p className="font-mono text-sm font-extrabold text-red-400 mt-0.5">
                    -৳{(salaryBreakdown.pf + salaryBreakdown.tax).toLocaleString()}
                  </p>
                </div>
              </div>

              <div className="rounded-xl border border-[#F97316]/50 bg-[#1B120C] p-5 flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="text-xs font-bold text-slate-300">
                    {isEn ? 'Net Monthly Take-Home Salary' : 'হাতে পাওয়া নিট মাসিক বেতন (Take-Home)'}
                  </p>
                  <p className="text-3xl font-extrabold font-mono text-[#F97316] tabular-nums">
                    ৳{salaryBreakdown.netMonthly.toLocaleString()}
                  </p>
                </div>
                <p className="text-xs font-bold text-slate-300 tabular-nums">
                  {isEn ? 'Annual Net:' : 'বার্ষিক নিট:'}{' '}
                  <strong className="text-white">৳{(salaryBreakdown.netMonthly * 12).toLocaleString()}</strong>
                </p>
              </div>
            </div>
          )}

          {/* 6. FREELANCE INCOME CALCULATOR */}
          {activeId === 'freelance' && (
            <div className="space-y-5">
              <h3 className="text-lg sm:text-xl font-extrabold text-white">
                {isEn ? 'Freelance Net Earnings & 2.5% Remittance Calculator' : 'ফ্রিল্যান্স ইনকাম ও ২.৫% রেমিট্যান্স প্রণোদনা ক্যালকুলেটর'}
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-400">{isEn ? 'Earnings (USD)' : 'আয় (USD)'}</label>
                  <input
                    type="number"
                    value={fxAmount}
                    onChange={e => setFxAmount(e.target.value)}
                    className="w-full rounded-xl border border-slate-700 bg-[#070C17] px-3.5 py-2.5 font-mono text-sm text-white"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-400">
                    {isEn ? 'Marketplace Fee (%)' : 'মার্কেটপ্লেস ফি (%)'}
                  </label>
                  <input
                    type="number"
                    value={platformFeePct}
                    onChange={e => setPlatformFeePct(e.target.value)}
                    className="w-full rounded-xl border border-slate-700 bg-[#070C17] px-3.5 py-2.5 font-mono text-sm text-white"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-400">
                    {isEn ? 'USD Exchange Rate (BDT/USD)' : 'ডলার রেট (BDT/USD)'}
                  </label>
                  <input
                    type="number"
                    value={fxRate}
                    onChange={e => setFxRate(e.target.value)}
                    className="w-full rounded-xl border border-slate-700 bg-[#070C17] px-3.5 py-2.5 font-mono text-sm text-white"
                  />
                </div>
              </div>

              <label className="inline-flex items-center gap-2 text-xs font-bold text-slate-200 cursor-pointer">
                <input
                  type="checkbox"
                  checked={remittanceBonus}
                  onChange={e => setRemittanceBonus(e.target.checked)}
                  className="h-4 w-4 accent-[#F97316]"
                />
                <span>
                  {isEn
                    ? 'Include 2.5% Govt Remittance Incentive via Legal Banking Channels'
                    : 'বৈধ ব্যাংকিং চ্যানেলে ২.৫% সরকারি প্রণোদনা যোগ করুন'}
                </span>
              </label>

              <div className="rounded-xl border border-[#F97316]/50 bg-[#1B120C] p-5 space-y-1">
                <p className="text-xs font-bold text-slate-300">
                  {isEn
                    ? `Net Received ($${freelanceResult.afterFeeUsd.toFixed(2)} after fee + ৳${Math.round(freelanceResult.bonusBdt).toLocaleString()} incentive)`
                    : `নিট প্রাপ্তি (ফি বাদে $${freelanceResult.afterFeeUsd.toFixed(2)} + প্রণোদনা ৳${Math.round(freelanceResult.bonusBdt).toLocaleString()})`}
                </p>
                <p className="text-3xl font-extrabold font-mono text-[#F97316] tabular-nums">
                  ৳{Math.round(freelanceResult.netBdt).toLocaleString()}
                </p>
              </div>
            </div>
          )}

          {/* 7. WORD COUNTER */}
          {activeId === 'word_counter' && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-lg sm:text-xl font-extrabold text-white">
                  {isEn ? 'Bangla & English Word Counter' : 'বাংলা-ইংরেজি ওয়ার্ড ও ক্যারেক্টার কাউন্টার'}
                </h3>
                <button
                  type="button"
                  onClick={() => setWcText('')}
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs font-bold text-slate-300 hover:text-white"
                >
                  <Eraser className="h-3.5 w-3.5" /> {isEn ? 'Clear' : 'ক্লিয়ার'}
                </button>
              </div>

              <textarea
                rows={6}
                value={wcText}
                onChange={e => setWcText(e.target.value)}
                placeholder={isEn ? 'Paste or type your Bangla or English text here...' : 'এখানে আপনার বাংলা বা ইংরেজি লেখা পেস্ট করুন...'}
                className="w-full rounded-xl border border-slate-700 bg-[#070C17] p-4 text-sm text-white focus:border-[#F97316] focus:outline-none"
              />

              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5 text-center">
                {[
                  { label: isEn ? 'Words' : 'শব্দ (Words)', value: wcStats.words },
                  { label: isEn ? 'Chars (w/ Spaces)' : 'অক্ষর (স্পেসসহ)', value: wcStats.charsWithSpaces },
                  { label: isEn ? 'Chars (No Spaces)' : 'অক্ষর (স্পেস ছাড়া)', value: wcStats.charsNoSpaces },
                  { label: isEn ? 'Sentences' : 'বাক্য (Sentence)', value: wcStats.sentences },
                  { label: isEn ? 'Paragraphs' : 'অনুচ্ছেদ', value: wcStats.paragraphs },
                  { label: isEn ? 'Read Time (min)' : 'পড়ার সময় (মিনিট)', value: wcStats.readingMins }
                ].map(stat => (
                  <div key={stat.label} className="rounded-xl border border-[#F97316]/30 bg-[#15110E] p-3">
                    <p className="text-xl font-extrabold font-mono text-[#F97316] tabular-nums">{stat.value}</p>
                    <p className="text-[11px] font-bold text-slate-300 mt-0.5">{stat.label}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 8. BANGLA-ENGLISH TYPING HELPER */}
          {activeId === 'typing_helper' && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-lg sm:text-xl font-extrabold text-white">
                  {isEn ? 'Bangla-English Typing Helper & Cleaner' : 'বাংলা-ইংরেজি টাইপিং ও যুক্তাক্ষর হেল্পার'}
                </h3>
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      copyTextSafe(
                        helperText,
                        isEn ? 'Text copied to clipboard!' : 'টেক্সট ক্লিপবোর্ডে কপি হয়েছে!'
                      )
                    }
                    className="inline-flex items-center gap-1.5 rounded-lg bg-[#F97316] px-3 py-1.5 text-xs font-extrabold text-white hover:bg-orange-600"
                  >
                    {copiedHelper ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                    <span>
                      {copiedHelper
                        ? isEn ? 'Copied!' : 'কপি হয়েছে'
                        : isEn ? 'Copy All' : 'সব কপি করুন'}
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setHelperText('')}
                    className="rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs font-bold text-slate-300"
                  >
                    {isEn ? 'Clear' : 'মুছুন'}
                  </button>
                </div>
              </div>

              <div className="flex flex-wrap gap-1.5">
                {BANGLA_QUICK_CHARS.map(ch => (
                  <button
                    key={ch}
                    type="button"
                    onClick={() => setHelperText(prev => prev + ch)}
                    className="rounded-lg border border-slate-700 bg-[#070C17] px-3 py-1.5 text-sm font-bold text-white hover:border-[#F97316] hover:text-[#F97316]"
                  >
                    {ch}
                  </button>
                ))}
              </div>

              <textarea
                rows={5}
                value={helperText}
                onChange={e => setHelperText(e.target.value)}
                placeholder={
                  isEn
                    ? 'Click the Bangla conjuncts & symbols above to insert, or type English text to format...'
                    : 'উপরের যুক্তাক্ষর ও চিহ্ন ক্লিক করে যোগ করুন অথবা ইংরেজি টেক্সট লিখুন...'
                }
                className="w-full rounded-xl border border-slate-700 bg-[#070C17] p-4 text-sm text-white focus:border-[#F97316] focus:outline-none"
              />

              <div className="flex flex-wrap gap-2 text-xs font-bold">
                <button
                  type="button"
                  onClick={() => setHelperText(prev => prev.toUpperCase())}
                  className="rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-slate-200 hover:border-[#F97316]"
                >
                  UPPERCASE
                </button>
                <button
                  type="button"
                  onClick={() => setHelperText(prev => prev.toLowerCase())}
                  className="rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-slate-200 hover:border-[#F97316]"
                >
                  lowercase
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setHelperText(prev => prev.replace(/[ \t]+/g, ' ').replace(/\n{3,}/g, '\n\n').trim())
                  }
                  className="rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-slate-200 hover:border-[#F97316]"
                >
                  {isEn ? 'Clean Extra Spaces' : 'অতিরিক্ত স্পেস পরিষ্কার করুন'}
                </button>
              </div>
            </div>
          )}

          {/* 9. CV BUILDER */}
          {activeId === 'cv_builder' && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-lg sm:text-xl font-extrabold text-white">
                  {isEn ? 'Instant Printable CV Builder' : 'তাৎক্ষণিক সিভি বিল্ডার (CV Builder)'}
                </h3>
                <button
                  type="button"
                  onClick={downloadCvHtml}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#F97316] px-4 py-2 text-xs font-extrabold text-white hover:bg-orange-600"
                >
                  <Download className="h-4 w-4" />{' '}
                  {isEn ? 'Download CV (.HTML / Print Ready)' : 'সিভি ডাউনলোড করুন (.HTML / Print Ready)'}
                </button>
              </div>

              <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
                <div className="space-y-2.5 text-xs">
                  <input
                    type="text"
                    value={cvName}
                    onChange={e => setCvName(e.target.value)}
                    placeholder={isEn ? 'Your Full Name' : 'আপনার পূর্ণ নাম'}
                    className="w-full rounded-xl border border-slate-700 bg-[#070C17] px-3.5 py-2 font-bold text-white"
                  />
                  <input
                    type="text"
                    value={cvTitle}
                    onChange={e => setCvTitle(e.target.value)}
                    placeholder={isEn ? 'Job Title / Profession' : 'পদবি / পেশা'}
                    className="w-full rounded-xl border border-slate-700 bg-[#070C17] px-3.5 py-2 text-white"
                  />
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="tel"
                      value={cvPhone}
                      onChange={e => setCvPhone(e.target.value)}
                      placeholder={isEn ? 'Mobile Number' : 'মোবাইল নম্বর'}
                      className="rounded-xl border border-slate-700 bg-[#070C17] px-3.5 py-2 font-mono text-white"
                    />
                    <input
                      type="email"
                      value={cvEmail}
                      onChange={e => setCvEmail(e.target.value)}
                      placeholder={isEn ? 'Email Address' : 'ইমেইল'}
                      className="rounded-xl border border-slate-700 bg-[#070C17] px-3.5 py-2 text-white"
                    />
                  </div>
                  <input
                    type="text"
                    value={cvAddress}
                    onChange={e => setCvAddress(e.target.value)}
                    placeholder={isEn ? 'Address' : 'ঠিকানা'}
                    className="w-full rounded-xl border border-slate-700 bg-[#070C17] px-3.5 py-2 text-white"
                  />
                  <textarea
                    rows={2}
                    value={cvObjective}
                    onChange={e => setCvObjective(e.target.value)}
                    placeholder={isEn ? 'Career Objective' : 'ক্যারিয়ার উদ্দেশ্য'}
                    className="w-full rounded-xl border border-slate-700 bg-[#070C17] px-3.5 py-2 text-white"
                  />
                  <textarea
                    rows={3}
                    value={cvEducation}
                    onChange={e => setCvEducation(e.target.value)}
                    placeholder={isEn ? 'Education Qualifications' : 'শিক্ষাগত যোগ্যতা'}
                    className="w-full rounded-xl border border-slate-700 bg-[#070C17] px-3.5 py-2 text-white"
                  />
                  <input
                    type="text"
                    value={cvSkills}
                    onChange={e => setCvSkills(e.target.value)}
                    placeholder={isEn ? 'Skills (comma separated)' : 'দক্ষতাসমূহ'}
                    className="w-full rounded-xl border border-slate-700 bg-[#070C17] px-3.5 py-2 text-white"
                  />
                  <textarea
                    rows={2}
                    value={cvExperience}
                    onChange={e => setCvExperience(e.target.value)}
                    placeholder={isEn ? 'Work Experience' : 'কাজের অভিজ্ঞতা'}
                    className="w-full rounded-xl border border-slate-700 bg-[#070C17] px-3.5 py-2 text-white"
                  />
                </div>

                {/* Live Resume Preview */}
                <div className="rounded-xl border border-slate-700 bg-white p-5 text-slate-900 space-y-3 text-xs">
                  <div className="border-b-2 border-[#0B2545] pb-2">
                    <h4 className="text-lg font-extrabold text-[#0B2545]">{cvName || (isEn ? 'Your Name' : 'নাম')}</h4>
                    <p className="font-bold text-[#0284C7]">{cvTitle}</p>
                    <p className="text-[11px] text-slate-600 mt-0.5">
                      {cvPhone} · {cvEmail} · {cvAddress}
                    </p>
                  </div>
                  <div>
                    <p className="font-extrabold text-[#0B2545] uppercase text-[11px]">
                      {isEn ? 'Career Objective' : 'ক্যারিয়ার উদ্দেশ্য'}
                    </p>
                    <p className="text-slate-700 mt-0.5">{cvObjective}</p>
                  </div>
                  <div>
                    <p className="font-extrabold text-[#0B2545] uppercase text-[11px]">
                      {isEn ? 'Education' : 'শিক্ষাগত যোগ্যতা'}
                    </p>
                    <p className="text-slate-700 whitespace-pre-line mt-0.5">{cvEducation}</p>
                  </div>
                  <div>
                    <p className="font-extrabold text-[#0B2545] uppercase text-[11px]">
                      {isEn ? 'Skills' : 'দক্ষতাসমূহ'}
                    </p>
                    <p className="text-slate-700 mt-0.5">{cvSkills}</p>
                  </div>
                  <div>
                    <p className="font-extrabold text-[#0B2545] uppercase text-[11px]">
                      {isEn ? 'Experience' : 'অভিজ্ঞতা'}
                    </p>
                    <p className="text-slate-700 whitespace-pre-line mt-0.5">{cvExperience}</p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* 10. PDF UTILITY LAUNCHER */}
          {activeId === 'pdf_utility' && (
            <div className="space-y-4">
              <h3 className="text-lg sm:text-xl font-extrabold text-white">
                {isEn ? 'PDF & Document Utility Suite (100% Private Browser Processing)' : 'PDF ও ডকুমেন্ট ইউটিলিটি টুলস (১০০% প্রাইভেট)'}
              </h3>
              <p className="text-xs text-slate-300">
                {isEn
                  ? 'Launch any PDF or Image utility below directly in your browser without uploading files to any server:'
                  : 'কোনো সার্ভারে ফাইল আপলোড না করেই সরাসরি ব্রাউজারে নিচের যেকোনো PDF ও ইমেজ টুল ব্যবহার করুন:'}
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {[
                  {
                    slug: 'pdf-merge',
                    titleBn: 'পিডিএফ মার্জ (PDF Merge)',
                    titleEn: 'PDF Merge',
                    descBn: 'একাধিক PDF ফাইল সাজিয়ে একটি PDF বানান',
                    descEn: 'Combine & reorder multiple PDF files into one document'
                  },
                  {
                    slug: 'pdf-split',
                    titleBn: 'পিডিএফ স্প্লিট (PDF Split)',
                    titleEn: 'PDF Split',
                    descBn: 'PDF থেকে নির্দিষ্ট পেজ আলাদা করুন বা ZIP পান',
                    descEn: 'Extract specific pages or download as a ZIP archive'
                  },
                  {
                    slug: 'image-to-pdf',
                    titleBn: 'ইমেজ টু পিডিএফ (Image to PDF)',
                    titleEn: 'Image to PDF',
                    descBn: 'সার্টিফিকেট/ছবি সাজিয়ে A4 PDF তৈরি করুন',
                    descEn: 'Arrange certificates or photos into an A4 PDF'
                  },
                  {
                    slug: 'pdf-to-image',
                    titleBn: 'পিডিএফ টু ইমেজ (PDF to PNG/JPG)',
                    titleEn: 'PDF to Image (PNG/JPG)',
                    descBn: 'PDF পেজকে HD ছবি হিসেবে ডাউনলোড করুন',
                    descEn: 'Convert PDF pages into high-resolution PNG or JPG images'
                  },
                  {
                    slug: 'image-compressor',
                    titleBn: 'ইমেজ কম্প্রেসর (Image Compressor)',
                    titleEn: 'Image Compressor',
                    descBn: 'চাকরি ও ফর্মের জন্য ছবির ফাইল সাইজ কমান',
                    descEn: 'Reduce photo file size for job portals & application forms'
                  },
                  {
                    slug: 'image-resizer',
                    titleBn: 'ইমেজ রিসাইজার (300×300 / পাসপোর্ট)',
                    titleEn: 'Image Resizer (300×300 / Passport)',
                    descBn: 'সরকারি আবেদন ও সিভির মাপ অনুযায়ী রিসাইজ',
                    descEn: 'Resize photos to official govt job & passport dimensions'
                  }
                ].map(item => (
                  <button
                    key={item.slug}
                    type="button"
                    onClick={() => setCurrentView('tools', { slug: item.slug })}
                    className="flex items-center justify-between gap-3 rounded-xl border border-slate-800 bg-[#070C17] p-4 text-left hover:border-[#F97316] transition-colors cursor-pointer group"
                  >
                    <div>
                      <p className="text-xs sm:text-sm font-extrabold text-white group-hover:text-[#F97316]">
                        {isEn ? item.titleEn : item.titleBn}
                      </p>
                      <p className="text-[11px] text-slate-400 mt-0.5">{isEn ? item.descEn : item.descBn}</p>
                    </div>
                    <ArrowRight className="h-4 w-4 text-[#F97316] shrink-0" />
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Non-intrusive Post-Tool Growth & Community Funnel Strip */}
      <div className="mt-5 rounded-xl border border-slate-800 bg-[#0B1221] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="text-xs text-slate-300 space-y-0.5">
          <p className="font-extrabold text-white">
            {currentUser
              ? isEn
                ? 'Ready for the next step? Browse weekly jobs, tutors, or manage your dashboard.'
                : 'পরবর্তী ধাপ: সাপ্তাহিক চাকরি ও পরীক্ষা, টিউটরকানেক্ট বা আপনার ড্যাশবোর্ডে যান।'
              : isEn
              ? 'Preparing for exams, jobs, or freelancing? Save listings & post ads free with an Akhanei account.'
              : 'পরীক্ষা, চাকরি বা ফ্রিল্যান্সিংয়ের প্রস্তুতি নিচ্ছেন? ফ্রি অ্যাকাউন্টে আপনার বিজ্ঞাপন ও তালিকা সংরক্ষণ করুন।'}
          </p>
          <p className="text-[11px] text-slate-400">
            {isEn
              ? 'All 10 suite tools remain 100% free with zero login requirement.'
              : 'এই ১০টি স্মার্ট টুলস কোনো লগইন ছাড়াই সবসময় ১০০% ফ্রি ব্যবহার করা যাবে।'}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setCurrentView('education_jobs')}
            className="rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs font-bold text-slate-100 hover:border-sky-400 transition-colors"
          >
            {isEn ? 'Education & Jobs' : 'শিক্ষা ও চাকরি'}
          </button>
          <button
            type="button"
            onClick={() => setCurrentView('tutorconnect')}
            className="rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs font-bold text-slate-100 hover:border-sky-400 transition-colors"
          >
            {isEn ? 'TutorConnect' : 'টিউটরকানেক্ট'}
          </button>
          {currentUser ? (
            <button
              type="button"
              onClick={() => setCurrentView('user_dashboard')}
              className="rounded-lg bg-[#0284C7] px-3.5 py-1.5 text-xs font-bold text-white hover:bg-sky-500 transition-colors"
            >
              {isEn ? 'My Dashboard →' : 'আমার ড্যাশবোর্ড →'}
            </button>
          ) : (
            <button
              type="button"
              onClick={() => {
                setAuthModalMode('register');
                setIsAuthModalOpen(true);
              }}
              className="rounded-lg bg-[#F97316] px-3.5 py-1.5 text-xs font-bold text-white hover:bg-orange-500 transition-colors"
            >
              {isEn ? 'Join Free →' : 'ফ্রি অ্যাকাউন্ট খুলুন →'}
            </button>
          )}
        </div>
      </div>
    </section>
  );
};
