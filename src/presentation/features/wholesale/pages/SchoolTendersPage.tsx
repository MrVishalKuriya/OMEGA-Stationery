import React, { useState, useMemo } from 'react';
import {
  FileText,
  ShieldCheck,
  Package,
  Truck,
  ArrowRight,
  MessageCircle,
  Download,
} from 'lucide-react';
import { useStore } from '@/context/StoreContext';
import { SEOHead } from '@/components/SEOHead';
import { formatPrice } from '@/types/store';
import {
  AppStepper,
  AppSegmentedTabs,
  AppSpotlightCard,
} from '@/components/ui/ReactBitsAppUI';

export const SchoolTendersPage: React.FC = () => {
  const { storeConfig, language } = useStore();
  const currency = storeConfig.currencySymbol || 'TSh';

  // Calculator inputs
  const [studentCount, setStudentCount] = useState<number>(250);
  const [levelTier, setLevelTier] = useState<'primary' | 'secondary' | 'highschool'>('secondary');
  const [schoolName, setSchoolName] = useState<string>('');
  const [schoolRegion, setSchoolRegion] = useState<string>('Mwanza');

  // Multiplier defaults based on level
  const booksPerStudent = levelTier === 'primary' ? 8 : levelTier === 'secondary' ? 10 : 12;
  const totalExerciseBooks = studentCount * booksPerStudent;
  const cartonsExercise = Math.ceil(totalExerciseBooks / 120);

  // Counter books for teachers and administration
  const counterBooksNeeded = levelTier === 'primary' ? 36 : levelTier === 'secondary' ? 72 : 96;
  const cartonsCounter = Math.ceil(counterBooksNeeded / 36);

  // Examination reams
  const examReamsNeeded = Math.ceil(studentCount / 50);

  // Price estimations
  const exerciseCartonRate = 48000;
  const counterCartonRate = 57000;
  const examReamRate = 18000;

  const totalGross =
    cartonsExercise * exerciseCartonRate +
    cartonsCounter * counterCartonRate +
    examReamsNeeded * examReamRate;

  // 15% - 20% institutional tender discount
  const discountRate = studentCount >= 500 ? 0.2 : 0.15;
  const savings = Math.round(totalGross * discountRate);
  const netEstimatedTotal = totalGross - savings;

  const rfqStepIndex = useMemo(() => {
    if (schoolName.trim().length >= 3 && studentCount >= 50) return 3;
    if (schoolName.trim().length >= 2) return 2;
    return 1;
  }, [schoolName, studentCount]);

  const rfqSteps = useMemo(
    () => [
      {
        id: 'school',
        label: 'School Info',
        description: 'Institution & region',
      },
      {
        id: 'level',
        label: 'Education Level',
        description: 'Primary / O-Level / A-Level',
      },
      {
        id: 'enrollment',
        label: 'Student Count',
        description: 'Cartons & reams estimate',
      },
      {
        id: 'proforma',
        label: 'Proforma RFQ',
        description: 'Submit to Tender Desk',
      },
    ],
    []
  );

  const tenderWhatsappUrl = `https://wa.me/255624265480?text=${encodeURIComponent(
    `*OMEGA OFFICIAL SCHOOL TENDER INQUIRY*\n` +
    `----------------------------------------\n` +
    `School: ${schoolName.trim() || 'School Procurement Board'}\n` +
    `Region: ${schoolRegion}\n` +
    `Student Enrollment: ${studentCount} Students (${levelTier.toUpperCase()})\n` +
    `Required Exercise Books: ${totalExerciseBooks} Books (~${cartonsExercise} Cartons)\n` +
    `Required Q3 Counter Books: ${counterBooksNeeded} Books (~${cartonsCounter} Cartons)\n` +
    `Exam Ruled Paper Reams: ${examReamsNeeded} Reams\n` +
    `Estimated Net Total: ${currency} ${netEstimatedTotal.toLocaleString()} (incl. ${Math.round(discountRate * 100)}% Tender Discount)\n` +
    `----------------------------------------\n` +
    `Please issue an official stamped Proforma Invoice for our School Board.`
  )}`;

  return (
    <div data-cms-section="school-tenders" className="bg-[var(--bg)] min-h-screen text-[var(--text)] transition-colors duration-200">
      <SEOHead
        title="School Booklist Tenders & Bulk Educational Procurement | OMEGA Tanzania"
        description="Official school tender portal for Tanzanian primary and secondary schools. Calculate exercise books, counter books, and exam pads with up to 20% tender discounts."
      />

      {/* ==================== 1. HERO HEADER ==================== */}
      <section className="relative overflow-hidden w-full bg-[var(--surface-1)] text-[var(--text)] py-14 lg:py-20 border-b border-[var(--border)]">
        <div className="absolute -top-32 -right-32 w-[600px] h-[600px] bg-[var(--red)]/15 rounded-full blur-[150px] pointer-events-none" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="max-w-3xl space-y-4">
            <div className="inline-flex items-center px-3.5 py-1.5 rounded-lg text-xs font-semibold text-[var(--gold)] bg-[var(--surface-2)] border border-[var(--border)] font-mono shadow-xs">
              <span>Official School Procurement &amp; Syllabi Booklists</span>
            </div>

            <h1 className="font-heading text-3xl sm:text-5xl font-light text-[var(--text)] leading-tight">
              {language === 'sw' ? 'Zabuni za Shule na' : 'Institutional School Tenders &'} <br />
              <span className="font-bold text-[var(--red)]">
                {language === 'sw' ? 'Manunuzi ya Madaftari ya Shule.' : 'Direct Factory Booklists.'}
              </span>
            </h1>

            <p className="text-sm sm:text-base text-[var(--text-muted)] leading-relaxed font-normal">
              {language === 'sw'
                ? 'Portal rasmi ya wakuu wa shule, wahasibu na bodi za manunuzi Tanzania. Hesabu idadi ya madaftari ya wanafunzi, pata punguzo la hadi 20% la zabuni, na uletewe mizigo moja kwa moja shuleni kupitia mabasi ya mikoani.'
                : 'Dedicated procurement portal for school headmasters, bursars, and academic committees. Estimate termly exercise and counter book allocations with direct factory tender discounts up to 20%.'}
            </p>
          </div>
        </div>
      </section>

      {/* ==================== 2. INTERACTIVE TENDER CALCULATOR ==================== */}
      <section className="py-12 lg:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-7">
          <AppStepper steps={rfqSteps} activeStep={rfqStepIndex} />

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Left: Input Form Studio */}
            <AppSpotlightCard
              spotlightColor="rgba(184, 134, 43, 0.12)"
              className="lg:col-span-7 bg-[var(--surface-1)]/92 backdrop-blur-xl rounded-2xl border border-[var(--border)] shadow-sm"
            >
              <div className="p-6 sm:p-8 space-y-6">
                <div className="space-y-1">
                  <span className="text-xs font-bold uppercase tracking-[0.2em] text-[var(--red)] font-heading block">
                    STEP 1: ENROLLMENT &amp; DETAILS
                  </span>
                  <h2 className="font-heading text-xl sm:text-2xl font-bold text-[var(--text)]">
                    School Specification Calculator
                  </h2>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-[var(--text)] uppercase">School Name</label>
                    <input
                      type="text"
                      value={schoolName}
                      onChange={(e) => setSchoolName(e.target.value)}
                      placeholder="e.g. Alliance Boys High School"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--border)] bg-[var(--surface-2)] text-[var(--text)] text-xs focus:ring-1 focus:ring-[var(--gold)] focus:outline-none"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-[var(--text)] uppercase">Delivery Region</label>
                    <select
                      value={schoolRegion}
                      onChange={(e) => setSchoolRegion(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--border)] bg-[var(--surface-2)] text-[var(--text)] text-xs focus:ring-1 focus:ring-[var(--gold)] focus:outline-none"
                    >
                      {[
                        'Dar es Salaam', 'Arusha', 'Mwanza', 'Dodoma', 'Mbeya', 'Kilimanjaro (Moshi)',
                        'Tanga', 'Morogoro', 'Tabora', 'Kigoma', 'Iringa', 'Ruvuma (Songea)', 'Kagera (Bukoba)',
                        'Shinyanga', 'Mara (Musoma)', 'Manyara', 'Singida', 'Zanzibar (Unguja)',
                      ].map((reg) => (
                        <option key={reg} value={reg}>{reg}</option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Education Level Selector */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <label className="text-xs font-bold text-[var(--text)] uppercase">Educational Level</label>
                    <span className="text-[11px] font-mono text-[var(--gold)] font-bold tabular-nums">
                      {booksPerStudent} books/student
                    </span>
                  </div>
                  <AppSegmentedTabs
                    layoutId="school-tender-level-tier"
                    fullWidth
                    variant="crimson"
                    value={levelTier}
                    onChange={(next) => setLevelTier(next)}
                    items={[
                      { id: 'primary', label: 'Primary (Std 1–7)' },
                      { id: 'secondary', label: 'O-Level (Form 1–4)' },
                      { id: 'highschool', label: 'A-Level (Form 5–6)' },
                    ]}
                  />
                </div>

                {/* Student Population Slider */}
                <div className="space-y-3 pt-2">
                  <div className="flex justify-between items-center text-xs">
                    <label className="font-bold text-[var(--text)] uppercase">Student Population:</label>
                    <span className="font-mono tabular-nums font-extrabold text-sm text-[var(--red)]">
                      {studentCount} Students
                    </span>
                  </div>
                  <input
                    type="range"
                    min="50"
                    max="1500"
                    step="25"
                    value={studentCount}
                    onChange={(e) => setStudentCount(Number(e.target.value))}
                    className="w-full accent-[var(--red)] cursor-pointer"
                  />
                  <div className="flex justify-between text-[10px] text-[var(--text-muted)] font-mono tabular-nums">
                    <span>50 Students</span>
                    <span>500 Students (20% Discount)</span>
                    <span>1,500+ Students</span>
                  </div>
                </div>
              </div>
            </AppSpotlightCard>

            {/* Right: Calculated Summary & Proforma Generator */}
            <AppSpotlightCard
              spotlightColor="rgba(214, 58, 58, 0.14)"
              className="lg:col-span-5 bg-[var(--surface-1)]/95 backdrop-blur-xl text-[var(--text)] rounded-2xl shadow-xl border border-[var(--border)]"
            >
              <div className="p-6 sm:p-8 space-y-5">
                <div className="flex items-center justify-between pb-3 border-b border-[var(--border)]">
                  <span className="text-xs font-bold uppercase tracking-wider text-[var(--red)]">
                    Tender Proforma Estimate
                  </span>
                  <span className="text-[10px] font-mono tabular-nums px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-500 border border-emerald-500/30">
                    {Math.round(discountRate * 100)}% Institutional Saving
                  </span>
                </div>

                {/* Estimated Book Breakdown */}
                <div className="space-y-2.5 text-xs text-[var(--text-muted)]">
                  <div className="flex justify-between">
                    <span>Student Exercise Books:</span>
                    <span className="font-mono tabular-nums font-bold text-[var(--text)]">
                      {totalExerciseBooks.toLocaleString()} pcs ({cartonsExercise} Boxes)
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span>Teachers &amp; Ledger Counter Books:</span>
                    <span className="font-mono tabular-nums font-bold text-[var(--text)]">
                      {counterBooksNeeded} pcs ({cartonsCounter} Boxes)
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span>Examination Ruled Paper:</span>
                    <span className="font-mono tabular-nums font-bold text-[var(--text)]">
                      {examReamsNeeded} Reams
                    </span>
                  </div>
                </div>

                {/* Cost Calculation */}
                <div className="p-4 rounded-xl bg-[var(--surface-2)]/85 border border-[var(--border)] space-y-1.5 font-mono tabular-nums text-xs">
                  <div className="flex justify-between text-[var(--text-muted)]">
                    <span>Standard Retail Total:</span>
                    <span className="line-through">{formatPrice(totalGross, currency)}</span>
                  </div>
                  <div className="flex justify-between text-emerald-500 font-bold">
                    <span>Tender Volume Savings:</span>
                    <span>- {formatPrice(savings, currency)}</span>
                  </div>
                  <div className="flex justify-between text-sm font-extrabold text-[var(--text)] pt-2 border-t border-[var(--border)]">
                    <span>Estimated Net Proforma:</span>
                    <span className="text-[var(--red)] text-base font-black">
                      {formatPrice(netEstimatedTotal, currency)}
                    </span>
                  </div>
                </div>

                <div className="space-y-2 pt-1">
                  <a
                    href={tenderWhatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full py-3.5 px-4 rounded-xl bg-[var(--red)] hover:bg-[var(--red-hover)] text-white text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-2 shadow-lg transition-all active:scale-95 group cursor-pointer"
                  >
                    <MessageCircle className="w-4 h-4 text-white" />
                    <span className="text-white">Submit to Tender Desk (WhatsApp)</span>
                    <ArrowRight className="w-4 h-4 text-white group-hover:translate-x-1 transition-transform" />
                  </a>

                  <button
                    type="button"
                    onClick={() => window.print()}
                    className="w-full py-2.5 px-4 rounded-xl bg-[var(--surface-2)] hover:bg-[var(--surface-1)] border border-[var(--border)] text-[var(--text)] text-xs font-semibold uppercase tracking-wider transition-colors flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Print / Save Quotation</span>
                  </button>
                </div>

                <p className="text-[11px] text-[var(--text-muted)] text-center">
                  Dedicated Desks: Kanti Bhai K. Halai: +255 715 268 391 · Vijesh K. Halai: +255 624 265 480 · Mbeya: +255 746 268 391 · Mwanza: +255 699 032 777 · EFD Stamped Invoices Issued
                </p>
              </div>
            </AppSpotlightCard>
          </div>
        </div>
      </section>

      {/* ==================== 3. FOUR INSTITUTIONAL GUARANTEES ==================== */}
      <section className="py-14 bg-[var(--surface-1)] border-t border-[var(--border)] transition-colors duration-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <AppSpotlightCard
              spotlightColor="rgba(184, 134, 43, 0.14)"
              className="rounded-2xl bg-[var(--surface-2)]/85 border border-[var(--border)]"
            >
              <div className="p-5 space-y-2">
                <ShieldCheck className="w-6 h-6 text-[var(--gold)]" />
                <h4 className="text-xs font-bold uppercase tracking-wider text-[var(--text)]">NECTA Syllabus Standard</h4>
                <p className="text-[11px] text-[var(--text-muted)]">Approved 8mm ruling and margin guides compliant with Tanzanian primary and secondary exams.</p>
              </div>
            </AppSpotlightCard>

            <AppSpotlightCard
              spotlightColor="rgba(184, 134, 43, 0.14)"
              className="rounded-2xl bg-[var(--surface-2)]/85 border border-[var(--border)]"
            >
              <div className="p-5 space-y-2">
                <Package className="w-6 h-6 text-[var(--gold)]" />
                <h4 className="text-xs font-bold uppercase tracking-wider text-[var(--text)]">Reinforced Carton Packs</h4>
                <p className="text-[11px] text-[var(--text-muted)]">Packed in heavy-duty OMEGA 5-ply cartons with water-resistant strapping to prevent transit losses.</p>
              </div>
            </AppSpotlightCard>

            <AppSpotlightCard
              spotlightColor="rgba(184, 134, 43, 0.14)"
              className="rounded-2xl bg-[var(--surface-2)]/85 border border-[var(--border)]"
            >
              <div className="p-5 space-y-2">
                <Truck className="w-6 h-6 text-[var(--gold)]" />
                <h4 className="text-xs font-bold uppercase tracking-wider text-[var(--text)]">Direct Bus Parcel Drop-off</h4>
                <p className="text-[11px] text-[var(--text-muted)]">Waybill receipts sent via WhatsApp with same-day drop-off at your region's bus terminal.</p>
              </div>
            </AppSpotlightCard>

            <AppSpotlightCard
              spotlightColor="rgba(184, 134, 43, 0.14)"
              className="rounded-2xl bg-[var(--surface-2)]/85 border border-[var(--border)]"
            >
              <div className="p-5 space-y-2">
                <FileText className="w-6 h-6 text-[var(--gold)]" />
                <h4 className="text-xs font-bold uppercase tracking-wider text-[var(--text)]">TRA EFD Invoicing</h4>
                <p className="text-[11px] text-[var(--text-muted)]">Official fiscal receipts with school TIN/VRN compliance for government audit satisfaction.</p>
              </div>
            </AppSpotlightCard>
          </div>
        </div>
      </section>
    </div>
  );
};
