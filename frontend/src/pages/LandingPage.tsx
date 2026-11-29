import { useState } from 'react'
import { Link } from 'react-router-dom'

/**
 * LandingPage — Milestone 4
 *
 * Faithfully re-creates the Google Stitch design from:
 * stitch_breathewise_gamified_learning_platform/breathewise_immersive_3d_landing_page/code.html
 *
 * Implements:
 * - Floating glassmorphism navigation header with live demo telemetry pill
 * - Immersive 3D hero scene with animated ambient mesh & floating glass cards
 * - 4-step "Why BreatheWise" process section
 * - 3 editorial feature showcases with 3D diorama renders & interactive tags
 * - Final conversion CTA card with 3D botanical Earth globe
 * - Comprehensive environmental intelligence footer
 */
export default function LandingPage() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  return (
    <div className="bg-[#FAFAF9] text-[#0F172A] antialiased selection:bg-brand-100 selection:text-brand-900 relative min-h-screen overflow-x-hidden font-sans">
      {/* ─── Ambient Background Mesh ────────────────────────────────────── */}
      <div
        aria-hidden="true"
        className="fixed inset-0 pointer-events-none z-0 opacity-90"
        style={{
          backgroundImage: `
            radial-gradient(at 15% 12%, rgba(16, 185, 129, 0.12) 0px, transparent 48%),
            radial-gradient(at 85% 18%, rgba(56, 189, 248, 0.14) 0px, transparent 52%),
            radial-gradient(at 50% 55%, rgba(113, 149, 30, 0.08) 0px, transparent 60%)
          `,
        }}
      />

      {/* ─── Global Navigation Bar ──────────────────────────────────────── */}
      <header className="fixed top-0 left-0 right-0 z-50 pt-5 px-4 sm:px-8 transition-all duration-300">
        <div className="max-w-7xl mx-auto flex items-center justify-between bg-white/80 backdrop-blur-xl rounded-full px-5 py-3 shadow-floating border border-white/85">
          {/* Logo Branding */}
          <Link to="/" className="flex items-center gap-2.5 group">
            <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-brand-600 to-brand-400 flex items-center justify-center shadow-md shadow-brand-500/25 group-hover:scale-105 transition-transform duration-200">
              <span className="material-symbols-outlined text-white text-xl icon-filled">spa</span>
            </div>
            <div className="flex flex-col">
              <span className="text-lg font-extrabold tracking-tight text-[#0F172A] leading-tight">
                Breathe<span className="text-brand-600">Wise</span>
              </span>
              <span className="text-[10px] tracking-wider uppercase font-semibold text-slate-400">
                Atmosphere OS
              </span>
            </div>
          </Link>

          {/* Desktop Navigation Links */}
          <nav aria-label="Main Menu" className="hidden md:flex items-center space-x-1 lg:space-x-2">
            <a
              href="#explore-air"
              className="text-xs uppercase tracking-wider font-semibold text-charcoal-800 hover:text-brand-600 px-3.5 py-1.5 rounded-full hover:bg-brand-50 transition-colors"
            >
              Explore Air
            </a>
            <a
              href="#learning"
              className="text-xs uppercase tracking-wider font-semibold text-charcoal-800 hover:text-brand-600 px-3.5 py-1.5 rounded-full hover:bg-brand-50 transition-colors"
            >
              Interactive Learning
            </a>
            <Link
              to="/ai-companion"
              className="text-xs uppercase tracking-wider font-semibold text-charcoal-800 hover:text-brand-600 px-3.5 py-1.5 rounded-full hover:bg-brand-50 transition-colors"
            >
              AI Assistant
            </Link>
            <a
              href="#impact"
              className="text-xs uppercase tracking-wider font-semibold text-charcoal-800 hover:text-brand-600 px-3.5 py-1.5 rounded-full hover:bg-brand-50 transition-colors"
            >
              Impact & Quests
            </a>
            <a
              href="#why-us"
              className="text-xs uppercase tracking-wider font-semibold text-charcoal-800 hover:text-brand-600 px-3.5 py-1.5 rounded-full hover:bg-brand-50 transition-colors"
            >
              Why Us
            </a>
          </nav>

          {/* Right Utility Actions */}
          <div className="flex items-center space-x-3">
            {/* Live AQI Telemetry Pill */}
            <div className="hidden sm:flex items-center space-x-2 px-3.5 py-1.5 rounded-full bg-emerald-50/90 border border-emerald-200/80 shadow-sm">
              <span className="relative flex h-2.5 w-2.5">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500" />
              </span>
              <span className="text-xs font-bold text-emerald-800">
                Live AQI: <span className="font-extrabold text-brand-700">42</span> (Good)
              </span>
            </div>

            {/* Get Started Button */}
            <Link
              to="/home"
              className="inline-flex items-center gap-1.5 bg-[#0F172A] hover:bg-[#1E293B] text-white text-xs font-bold uppercase tracking-wider px-5 py-2.5 rounded-full shadow-md transition-all duration-200 hover:shadow-lg hover:shadow-charcoal-900/20 active:scale-95"
            >
              <span>Get Started</span>
              <span className="material-symbols-outlined text-sm leading-none">arrow_forward</span>
            </Link>

            {/* Mobile Menu Button */}
            <button
              onClick={() => setMobileMenuOpen((p) => !p)}
              className="md:hidden p-1.5 rounded-full text-slate-700 hover:bg-slate-100"
              aria-label="Toggle menu"
            >
              <span className="material-symbols-outlined text-xl">
                {mobileMenuOpen ? 'close' : 'menu'}
              </span>
            </button>
          </div>
        </div>

        {/* Mobile Dropdown Menu */}
        {mobileMenuOpen && (
          <div className="md:hidden mt-2 mx-auto max-w-sm bg-white/95 backdrop-blur-xl rounded-2xl p-4 shadow-xl border border-white flex flex-col gap-2 animate-in fade-in zoom-in-95">
            <a
              href="#explore-air"
              onClick={() => setMobileMenuOpen(false)}
              className="px-4 py-2 rounded-xl text-sm font-semibold text-slate-700 hover:bg-slate-50"
            >
              Explore Air
            </a>
            <a
              href="#learning"
              onClick={() => setMobileMenuOpen(false)}
              className="px-4 py-2 rounded-xl text-sm font-semibold text-slate-700 hover:bg-slate-50"
            >
              Interactive Learning
            </a>
            <Link
              to="/ai-companion"
              onClick={() => setMobileMenuOpen(false)}
              className="px-4 py-2 rounded-xl text-sm font-semibold text-slate-700 hover:bg-slate-50"
            >
              AI Assistant Aero
            </Link>
            <a
              href="#impact"
              onClick={() => setMobileMenuOpen(false)}
              className="px-4 py-2 rounded-xl text-sm font-semibold text-slate-700 hover:bg-slate-50"
            >
              Impact & Quests
            </a>
            <Link
              to="/home"
              onClick={() => setMobileMenuOpen(false)}
              className="mt-2 text-center py-2.5 rounded-full bg-brand-600 text-white font-bold text-sm"
            >
              Enter Dashboard
            </Link>
          </div>
        )}
      </header>

      {/* ─── Main Content ──────────────────────────────────────────────── */}
      <main className="relative z-10 pt-28">
        {/* ─── Hero Section with 3D Scene ────────────────────────────── */}
        <section className="relative min-h-[900px] lg:min-h-[960px] flex flex-col justify-between items-center px-4 sm:px-6 lg:px-8 overflow-visible">
          {/* Hero Typography */}
          <div className="max-w-4xl mx-auto text-center pt-8 pb-4 relative z-20">
            {/* Pill Tagline */}
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/80 backdrop-blur-md border border-emerald-300/60 shadow-sm mb-5 animate-pulse-subtle">
              <span className="w-2 h-2 rounded-full bg-brand-500" />
              <span className="text-[11px] font-bold tracking-widest text-emerald-900 uppercase">
                Atmospheric Intelligence &amp; Climate Resilience
              </span>
            </div>

            {/* Primary Headline */}
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-[#020617] tracking-tight leading-[1.12] mb-5">
              Breathe Better.
              <br />
              <span className="bg-gradient-to-r from-emerald-600 via-teal-600 to-sky-600 bg-clip-text text-transparent">
                Live in a Cleaner World.
              </span>
            </h1>

            {/* Subtitle */}
            <p className="max-w-2xl mx-auto text-base sm:text-lg text-slate-600 font-normal leading-relaxed mb-7">
              Understand the air around you, discover environmental knowledge, and turn everyday actions into a healthier future.
            </p>

            {/* CTA Buttons */}
            <div className="flex flex-wrap items-center justify-center gap-4">
              <Link
                to="/home"
                className="inline-flex items-center gap-2.5 px-7 py-3.5 rounded-full bg-gradient-to-r from-brand-600 to-brand-500 hover:from-brand-500 hover:to-brand-600 text-white font-bold text-sm tracking-wide shadow-glow-emerald transition-all duration-300 hover:scale-[1.02] active:scale-[0.98]"
              >
                <span>Explore BreatheWise</span>
                <span className="material-symbols-outlined text-base">arrow_forward</span>
              </Link>
              <a
                href="#why-us"
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full bg-white/85 backdrop-blur-md hover:bg-white text-charcoal-800 font-bold text-sm tracking-wide border border-slate-200/80 shadow-sm transition-all duration-200 hover:shadow-md"
              >
                <span>Discover How It Works</span>
                <span className="material-symbols-outlined text-base text-slate-400">arrow_downward</span>
              </a>
            </div>
          </div>

          {/* Centerpiece 3D Diorama & Surrounding Glass Telemetry Layer */}
          <div className="w-full max-w-6xl mx-auto relative mt-2 mb-12 flex items-center justify-center">
            {/* Ambient Radial Halo */}
            <div
              aria-hidden="true"
              className="absolute inset-0 max-w-3xl mx-auto h-[550px] blur-3xl pointer-events-none -z-10"
              style={{
                background:
                  'radial-gradient(circle at center, rgba(16, 185, 129, 0.16) 0%, rgba(224, 242, 254, 0.18) 45%, transparent 75%)',
              }}
            />

            {/* Central Floating 3D Eco-City Landscape */}
            <div className="relative w-full max-w-3xl rounded-3xl overflow-hidden shadow-2xl shadow-sky-950/15 border border-white/70 animate-float-slow group transition-all duration-500 hover:shadow-glow-sky">
              <img
                src="https://lh3.googleusercontent.com/aida-public/AB6AXuBnqJEzing-6fJ90eafU1wwsGiybgTa8saxRxJ2kkPN0kyG1rWXHwHytojUgkF6Gm_IHRBIfa2lg9F3IdY8F-uLTRyD_lobu-oIkrGm4CjP7UtW1A2fZalg10qdvQd5vZ7t5spJAid9E2xuFPXdejXW944uOkXKb98QVqXcTmIM5A_YddmulEdHBxLA_cUOC22AB_i7Qa5p41QXBtapdDBtcG9Glhb8nH-3graovNc6"
                alt="3D isometric eco-city diorama integrated into lush green mountains with solar glass architecture"
                className="w-full h-auto object-cover transform transition-transform duration-700 group-hover:scale-105"
                width={1376}
                height={768}
                loading="eager"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-900/20 via-transparent to-transparent pointer-events-none" />

              {/* Tag badge inside image frame */}
              <div className="absolute bottom-4 left-5 bg-white/80 backdrop-blur-md px-3.5 py-1.5 rounded-full text-[11px] font-semibold text-charcoal-800 flex items-center gap-2 border border-white/80 shadow-xs">
                <span className="w-2 h-2 rounded-full bg-emerald-500" />
                <span>Cascade Micro-Climate Node #448 • Realtime Synthetic Twin</span>
              </div>
            </div>

            {/* FLOATING CARD 1: Top Left - Live AQI Telemetry */}
            <aside className="absolute -top-6 -left-4 lg:left-0 hidden md:block w-72 bg-white/85 backdrop-blur-md rounded-2xl p-4 shadow-floating animate-float-alt transition-transform hover:scale-105 z-30 border border-white/95">
              <div className="flex items-center justify-between mb-2">
                <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400">
                  Live Telemetry
                </span>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-emerald-100 text-emerald-800">
                  AQI 42 • Good
                </span>
              </div>
              <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden mb-2.5">
                <div className="h-full bg-gradient-to-r from-emerald-400 to-teal-500 w-[42%] rounded-full" />
              </div>
              <p className="text-xs font-bold text-charcoal-900">Seattle Metro Grid #09</p>
              <div className="flex items-center justify-between text-[11px] text-slate-500 mt-1">
                <span>PM2.5: 6.2 µg/m³</span>
                <span className="text-emerald-600 font-semibold">WHO Compliant</span>
              </div>
            </aside>

            {/* FLOATING CARD 2: Top Right - Air Quality Intelligence */}
            <aside className="absolute -top-4 -right-4 lg:right-0 hidden md:block w-68 bg-white/85 backdrop-blur-md rounded-2xl p-4 shadow-floating animate-float-medium transition-transform hover:scale-105 z-30 border border-white/95">
              <div className="flex items-center gap-3 mb-2">
                <div className="w-8 h-8 rounded-xl bg-sky-100 text-sky-600 flex items-center justify-center font-bold">
                  <span className="material-symbols-outlined text-lg">bolt</span>
                </div>
                <div>
                  <p className="text-xs font-bold text-charcoal-900">Predictive Modeling</p>
                  <p className="text-[10px] text-sky-600 font-semibold">72-Hour Horizon Forecast</p>
                </div>
              </div>
              <p className="text-[11px] text-slate-600 leading-snug">
                Hyperlocal dispersion vectors simulated across altitude strata.
              </p>
            </aside>

            {/* FLOATING CARD 3: Bottom Left - Interactive Learning */}
            <Link
              to="/explore"
              className="absolute -bottom-8 left-2 lg:left-6 hidden md:block w-64 bg-white/85 backdrop-blur-md rounded-2xl p-3.5 shadow-floating animate-float-slow transition-transform hover:scale-105 z-30 border border-white/95 text-left"
            >
              <div className="flex items-center gap-2.5 mb-1.5">
                <div className="w-7 h-7 rounded-lg bg-amber-100 text-amber-700 flex items-center justify-center font-bold text-xs">
                  ✦
                </div>
                <span className="text-xs font-bold text-charcoal-900">Interactive Learning</span>
              </div>
              <p className="text-[11px] text-slate-600">
                Gamified micro-modules on atmospheric inversion &amp; particulate physics.
              </p>
              <div className="mt-2 text-[10px] font-bold text-brand-600 flex items-center gap-1">
                <span>Module 04 in progress</span>
                <span>→</span>
              </div>
            </Link>

            {/* FLOATING CARD 4: Bottom Right - AI Assistant Aero */}
            <Link
              to="/ai-companion"
              className="absolute -bottom-6 right-2 lg:right-6 hidden md:block w-64 bg-white/85 backdrop-blur-md rounded-2xl p-3.5 shadow-floating animate-float-alt transition-transform hover:scale-105 z-30 border border-white/95 text-left"
            >
              <div className="flex items-center gap-2.5 mb-1.5">
                <div className="w-7 h-7 rounded-lg bg-indigo-100 text-indigo-600 flex items-center justify-center font-bold text-xs">
                  AI
                </div>
                <span className="text-xs font-bold text-charcoal-900">Aero Companion</span>
              </div>
              <p className="text-[11px] text-slate-600 leading-snug">
                "Optimal window for your outdoor jog is 7:15 AM today."
              </p>
              <div className="mt-2 flex items-center gap-1.5">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                <span className="text-[10px] font-semibold text-slate-400">Context Active</span>
              </div>
            </Link>

            {/* FLOATING CARD 5: Bottom Center Pill - Sustainable Habits */}
            <div className="absolute -bottom-12 hidden lg:flex items-center gap-3.5 px-5 py-2.5 rounded-full shadow-floating-lg z-30 border border-emerald-300/80 bg-gradient-to-r from-emerald-50/90 to-white/90 backdrop-blur-xl">
              <div className="w-6 h-6 rounded-full bg-brand-500 text-white flex items-center justify-center text-xs font-bold">
                ✓
              </div>
              <div className="text-xs">
                <span className="font-extrabold text-charcoal-900">Sustainable Habit Loop:</span>
                <span className="text-slate-600 ml-1">
                  HEPA night ventilation routine active • +15 Clean Score
                </span>
              </div>
            </div>
          </div>
        </section>

        {/* ─── Why BreatheWise Process Section ───────────────────────── */}
        <section className="py-24 px-6 sm:px-8 max-w-7xl mx-auto relative z-10" id="why-us">
          {/* Section Header */}
          <div className="text-center max-w-3xl mx-auto mb-16">
            <span className="text-xs font-extrabold uppercase tracking-widest text-brand-600 bg-brand-50 border border-brand-200/80 px-3.5 py-1 rounded-full">
              WHY BREATHEWISE
            </span>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-charcoal-950 tracking-tight mt-4 mb-4">
              Your journey towards cleaner living starts here.
            </h2>
            <p className="text-base text-slate-600 font-normal leading-relaxed">
              A proven, science-backed framework designed to transform complex atmospheric data into empowering everyday climate stewardship.
            </p>
          </div>

          {/* 4 Process Cards Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {/* Step 01 */}
            <Link
              to="/air-quality"
              className="group bg-white/85 backdrop-blur-md rounded-3xl p-6 shadow-floating hover:shadow-floating-lg transition-all duration-300 hover:-translate-y-1.5 border border-slate-200/80 relative flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between mb-6">
                  <span className="text-3xl font-black text-brand-600/30 group-hover:text-brand-600 transition-colors">
                    01
                  </span>
                  <div className="w-10 h-10 rounded-2xl bg-emerald-50 text-brand-600 flex items-center justify-center font-bold">
                    <span className="material-symbols-outlined text-xl">radar</span>
                  </div>
                </div>
                <h3 className="text-lg font-bold text-charcoal-900 mb-2">Discover your air.</h3>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Real-time sensor telemetry, hyper-localized pollen stratigraphy, and particulate dispersion maps for your immediate neighborhood.
                </p>
              </div>
              <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between text-[11px] font-bold text-brand-600">
                <span>Sensors &amp; Telemetry</span>
                <span className="group-hover:translate-x-1 transition-transform">→</span>
              </div>
            </Link>

            {/* Step 02 */}
            <Link
              to="/lesson/lesson-1-2"
              className="group bg-white/85 backdrop-blur-md rounded-3xl p-6 shadow-floating hover:shadow-floating-lg transition-all duration-300 hover:-translate-y-1.5 border border-slate-200/80 relative flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between mb-6">
                  <span className="text-3xl font-black text-sky-600/30 group-hover:text-sky-600 transition-colors">
                    02
                  </span>
                  <div className="w-10 h-10 rounded-2xl bg-sky-50 text-sky-600 flex items-center justify-center font-bold">
                    <span className="material-symbols-outlined text-xl">biotech</span>
                  </div>
                </div>
                <h3 className="text-lg font-bold text-charcoal-900 mb-2">Understand pollution.</h3>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Deconstruct PM2.5, ground ozone, NOx emissions, and aerosol dynamics into accessible, digestible scientific benchmarks.
                </p>
              </div>
              <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between text-[11px] font-bold text-sky-600">
                <span>Atmospheric Physics</span>
                <span className="group-hover:translate-x-1 transition-transform">→</span>
              </div>
            </Link>

            {/* Step 03 */}
            <Link
              to="/explore"
              className="group bg-white/85 backdrop-blur-md rounded-3xl p-6 shadow-floating hover:shadow-floating-lg transition-all duration-300 hover:-translate-y-1.5 border border-slate-200/80 relative flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between mb-6">
                  <span className="text-3xl font-black text-amber-500/30 group-hover:text-amber-500 transition-colors">
                    03
                  </span>
                  <div className="w-10 h-10 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center font-bold">
                    <span className="material-symbols-outlined text-xl">auto_stories</span>
                  </div>
                </div>
                <h3 className="text-lg font-bold text-charcoal-900 mb-2">Learn through exploration.</h3>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Engage with interactive 3D simulations, scenario trees, streak rewards, and climate education micro-credentials.
                </p>
              </div>
              <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between text-[11px] font-bold text-amber-600">
                <span>Gamified Science</span>
                <span className="group-hover:translate-x-1 transition-transform">→</span>
              </div>
            </Link>

            {/* Step 04 */}
            <Link
              to="/quests"
              className="group bg-white/85 backdrop-blur-md rounded-3xl p-6 shadow-floating hover:shadow-floating-lg transition-all duration-300 hover:-translate-y-1.5 border border-slate-200/80 relative flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between mb-6">
                  <span className="text-3xl font-black text-brand-olive/30 group-hover:text-brand-olive transition-colors">
                    04
                  </span>
                  <div className="w-10 h-10 rounded-2xl bg-emerald-50 text-brand-olive flex items-center justify-center font-bold">
                    <span className="material-symbols-outlined text-xl">eco</span>
                  </div>
                </div>
                <h3 className="text-lg font-bold text-charcoal-900 mb-2">Make sustainable choices.</h3>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Translate scientific clarity into tangible habits: clean commute routing, dynamic indoor ventilation, and community tree canopies.
                </p>
              </div>
              <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between text-[11px] font-bold text-brand-olive">
                <span>Climate Impact</span>
                <span className="group-hover:translate-x-1 transition-transform">→</span>
              </div>
            </Link>
          </div>
        </section>

        {/* ─── Editorial Feature Showcase ────────────────────────────── */}
        <section className="py-20 px-6 sm:px-8 max-w-7xl mx-auto space-y-28 relative z-10" id="explore-air">
          {/* Section Title Intro */}
          <div className="text-center max-w-2xl mx-auto">
            <span className="text-xs font-extrabold uppercase tracking-widest text-sky-600 bg-sky-50 border border-sky-200/80 px-3.5 py-1 rounded-full">
              EXPLORE THE EXPERIENCE
            </span>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-charcoal-950 tracking-tight mt-4">
              Immersive technology meeting everyday climate action.
            </h2>
          </div>

          {/* FEATURE 01: Air Forensics */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
            <div className="lg:col-span-7 relative group">
              <div className="relative rounded-3xl overflow-hidden shadow-2xl border border-white/80 bg-white">
                <img
                  src="https://lh3.googleusercontent.com/aida-public/AB6AXuCyMsl4kNRZv1nUdZV542pB4DkQYfxaFEStDTUZYp10cZnArI2EsluDsrMmFsJLeA1XhYqm7ZzQ3eXcyz_YjjYPkrbNn9pbvdDSvZi6e4fDKaiFzhFuqeJ2yfjU6bgzDN0BFqVDzpNeuTL3TRghXfT6NizOkvHlJDY8P2AHCFDoYUyWKjxOoPk4532qNbAXcQ_5oW5-V6kWp_q9WNZlRaBtAJFtOqphxC8TZWvczoP4"
                  alt="3D scientific visualization of clean air molecules, oxygen particles and floating aerosols"
                  className="w-full h-[380px] sm:h-[460px] object-cover transform transition-transform duration-700 group-hover:scale-105"
                  width={1200}
                  height={896}
                  loading="lazy"
                />
                <div className="absolute inset-0 bg-gradient-to-tr from-charcoal-950/30 via-transparent to-transparent" />
              </div>
              <div className="absolute -bottom-5 right-6 bg-white/90 backdrop-blur-md px-4 py-2.5 rounded-2xl shadow-floating text-xs font-bold text-charcoal-900 border border-white/90">
                <span className="text-brand-600 mr-1.5">●</span> Molecular Resolution: 0.1 Micron Precision
              </div>
            </div>

            <div className="lg:col-span-5 space-y-6">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-50 text-emerald-800 text-xs font-bold uppercase tracking-wider">
                Feature 01 — Air Forensics
              </div>
              <h3 className="text-3xl font-extrabold text-charcoal-950 tracking-tight leading-tight">
                Explore Air: Microscopic &amp; Atmospheric Forensics
              </h3>
              <p className="text-sm text-slate-600 leading-relaxed font-normal">
                Peer beneath the surface of the air you breathe. Our multi-spectral sensing platform integrates EPA ground monitors, satellite aerosol spectrometers, and IoT micro-nodes to render real-time particulate simulations.
              </p>
              <div className="flex flex-wrap gap-2 pt-2">
                <span className="px-3 py-1.5 rounded-xl bg-slate-100 text-charcoal-800 text-xs font-semibold">
                  Ozone vs PM2.5
                </span>
                <span className="px-3 py-1.5 rounded-xl bg-slate-100 text-charcoal-800 text-xs font-semibold">
                  Atmospheric Inversion
                </span>
                <span className="px-3 py-1.5 rounded-xl bg-brand-50 text-brand-700 border border-brand-200 text-xs font-semibold">
                  Real-time Telemetry
                </span>
              </div>
              <div className="pt-4">
                <Link
                  to="/air-quality"
                  className="inline-flex items-center gap-2 text-sm font-extrabold text-brand-600 hover:text-brand-700 group"
                >
                  <span>Inspect Live Air Map</span>
                  <span className="transform group-hover:translate-x-1.5 transition-transform duration-200">
                    →
                  </span>
                </Link>
              </div>
            </div>
          </div>

          {/* FEATURE 02: Gamified Environmental Science (Reversed Layout) */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center" id="learning">
            <div className="lg:col-span-5 space-y-6 order-2 lg:order-1">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-50 text-amber-800 text-xs font-bold uppercase tracking-wider">
                Feature 02 — Education
              </div>
              <h3 className="text-3xl font-extrabold text-charcoal-950 tracking-tight leading-tight">
                Learn &amp; Grow: Gamified Environmental Science
              </h3>
              <p className="text-sm text-slate-600 leading-relaxed font-normal">
                Climate education redesigned for the curious mind. Engage with tactile scenario challenges, unlock verified atmospheric badges, and master the intricate feedback loops connecting human activity with clean air currents.
              </p>
              <div className="flex flex-wrap gap-2 pt-2">
                <span className="px-3 py-1.5 rounded-xl bg-slate-100 text-charcoal-800 text-xs font-semibold">
                  Interactive Roadmaps
                </span>
                <span className="px-3 py-1.5 rounded-xl bg-slate-100 text-charcoal-800 text-xs font-semibold">
                  Science Quizzes
                </span>
                <span className="px-3 py-1.5 rounded-xl bg-amber-50 text-amber-800 border border-amber-200 text-xs font-semibold">
                  Aero AI Guidance
                </span>
              </div>
              <div className="pt-4">
                <Link
                  to="/explore"
                  className="inline-flex items-center gap-2 text-sm font-extrabold text-amber-700 hover:text-amber-800 group"
                >
                  <span>Explore Curriculum</span>
                  <span className="transform group-hover:translate-x-1.5 transition-transform duration-200">
                    →
                  </span>
                </Link>
              </div>
            </div>

            <div className="lg:col-span-7 order-1 lg:order-2 relative group">
              <div className="relative rounded-3xl overflow-hidden shadow-2xl border border-white/80 bg-white">
                <img
                  src="https://lh3.googleusercontent.com/aida-public/AB6AXuCDq7CE5rJ5vF9OmRHytXYzCgQH5Q6aO9Zjfmmkuo299bPnittyLUw0GuCnMVQ5qFyvzBya_J4fpD0HpgnWNl6sAwHlX88NaDK1x5vOT9ih7NphtwSzPBcCAZPyrjd3Q9JGgmlwRDVr7324r-I-DuPU7ptPf-gLhzimadXTcHL3AoJeL7PmylX_3s1OnMcqLT-PU7306u9kiW6085LFkTzDgvRV1g_xx2kg3yf6ycl-"
                  alt="3D modern miniature educational objects: floating colorful isometric 3D book and glowing data prism"
                  className="w-full h-[380px] sm:h-[460px] object-cover transform transition-transform duration-700 group-hover:scale-105"
                  width={1200}
                  height={896}
                  loading="lazy"
                />
                <div className="absolute inset-0 bg-gradient-to-tr from-amber-950/20 via-transparent to-transparent" />
              </div>
              <div className="absolute -bottom-5 left-6 bg-white/90 backdrop-blur-md px-4 py-2.5 rounded-2xl shadow-floating text-xs font-bold text-charcoal-900 border border-white/90">
                <span className="text-amber-500 mr-1.5">✦</span> Over 48 Interactive Science Quests
              </div>
            </div>
          </div>

          {/* FEATURE 03: Collective Impact */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center" id="impact">
            <div className="lg:col-span-7 relative group">
              <div className="relative rounded-3xl overflow-hidden shadow-2xl border border-white/80 bg-white">
                <img
                  src="https://lh3.googleusercontent.com/aida-public/AB6AXuBnqJEzing-6fJ90eafU1wwsGiybgTa8saxRxJ2kkPN0kyG1rWXHwHytojUgkF6Gm_IHRBIfa2lg9F3IdY8F-uLTRyD_lobu-oIkrGm4CjP7UtW1A2fZalg10qdvQd5vZ7t5spJAid9E2xuFPXdejXW944uOkXKb98QVqXcTmIM5A_YddmulEdHBxLA_cUOC22AB_i7Qa5p41QXBtapdDBtcG9Glhb8nH-3graovNc6"
                  alt="3D diorama of lush green sustainable eco-city"
                  className="w-full h-[380px] sm:h-[460px] object-cover transform transition-transform duration-700 group-hover:scale-105"
                  width={1376}
                  height={768}
                  loading="lazy"
                />
                <div className="absolute inset-0 bg-gradient-to-tr from-brand-950/20 via-transparent to-transparent" />
              </div>
              <div className="absolute -bottom-5 right-6 bg-white/90 backdrop-blur-md px-4 py-2.5 rounded-2xl shadow-floating text-xs font-bold text-charcoal-900 border border-white/90">
                <span className="text-emerald-500 mr-1.5">🌱</span> Community Action: 142k Tons CO₂e Mitigated
              </div>
            </div>

            <div className="lg:col-span-5 space-y-6">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-50 text-emerald-800 text-xs font-bold uppercase tracking-wider">
                Feature 03 — Collective Impact
              </div>
              <h3 className="text-3xl font-extrabold text-charcoal-950 tracking-tight leading-tight">
                Take Action: Living in Harmony with Nature
              </h3>
              <p className="text-sm text-slate-600 leading-relaxed font-normal">
                Turn personal knowledge into collective resilience. Form neighborhood clean air cooperatives, coordinate tree-planting corridors, and track verified emission reductions with immutable impact records.
              </p>
              <div className="flex flex-wrap gap-2 pt-2">
                <span className="px-3 py-1.5 rounded-xl bg-slate-100 text-charcoal-800 text-xs font-semibold">
                  Eco-Habits
                </span>
                <span className="px-3 py-1.5 rounded-xl bg-slate-100 text-charcoal-800 text-xs font-semibold">
                  Expedition Quests
                </span>
                <span className="px-3 py-1.5 rounded-xl bg-emerald-50 text-brand-700 border border-emerald-200 text-xs font-semibold">
                  Community Impact
                </span>
              </div>
              <div className="pt-4">
                <Link
                  to="/quests"
                  className="inline-flex items-center gap-2 text-sm font-extrabold text-brand-600 hover:text-brand-700 group"
                >
                  <span>Join the Vanguard</span>
                  <span className="transform group-hover:translate-x-1.5 transition-transform duration-200">
                    →
                  </span>
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* ─── Final Call to Action Section ──────────────────────────── */}
        <section className="py-24 px-4 sm:px-8 max-w-6xl mx-auto relative z-10" id="get-started">
          <div className="relative rounded-[2.5rem] p-8 sm:p-14 lg:p-16 shadow-2xl border border-white/80 overflow-hidden text-center bg-gradient-to-br from-emerald-50/90 via-white/85 to-teal-50/90 backdrop-blur-2xl">
            {/* Ambient Backlight */}
            <div
              aria-hidden="true"
              className="absolute -top-32 left-1/2 -translate-x-1/2 w-96 h-96 bg-brand-400/20 blur-3xl pointer-events-none rounded-full"
            />

            {/* 3D Botanical Earth Globe Visual */}
            <div className="relative w-44 h-44 sm:w-56 sm:h-56 mx-auto mb-8 rounded-full overflow-hidden shadow-2xl border-4 border-white/90 animate-float-slow">
              <img
                src="https://lh3.googleusercontent.com/aida-public/AB6AXuBYGUL_5GUG0n_-WRCBxeE-6Eo3-GVN6182fy_n_V8j9AELX7MHaaVvVfJ6CIL5fKKAtVaFTDVH2dlfwn8wZSaPTQpwA_iRDXpTh0Glek_WkW6ltY7rpR8sP7mZLFNIsoPBF4vASUUvUXle9pjvcG7VH_rZ9ACRlLnJrQ2jCbg2yuEqpBnIpTJKgJjvTAuoBzozRWBgKWhAF2l10Sm5-bcPpJFog4DL1Yrh40ujzqyg"
                alt="3D render miniature sphere globe of Earth surrounded by floating botanical leaves and clean air"
                className="w-full h-full object-cover"
                width={1200}
                height={896}
                loading="lazy"
              />
            </div>

            {/* Headline & Subtext */}
            <h2 className="text-3xl sm:text-5xl font-extrabold text-charcoal-950 tracking-tight max-w-2xl mx-auto leading-tight mb-4">
              Every breath tells a story.
              <br />
              <span className="bg-gradient-to-r from-brand-600 to-sky-600 bg-clip-text text-transparent">
                Start yours today.
              </span>
            </h2>
            <p className="max-w-xl mx-auto text-base text-slate-600 leading-relaxed mb-8">
              Join thousands of eco-guardians, schools, and neighborhoods building cleaner atmospheres, one mindful day at a time.
            </p>

            {/* Big CTA Button */}
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link
                to="/home"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-3 px-9 py-4 rounded-full bg-brand-600 hover:bg-brand-500 text-white font-extrabold text-base tracking-wide shadow-glow-emerald transition-all duration-300 hover:scale-105 active:scale-95"
              >
                <span>Start Your Journey</span>
                <span className="material-symbols-outlined text-lg leading-none">arrow_forward</span>
              </Link>
            </div>
            <p className="text-xs text-slate-500 mt-5 font-medium">
              No credit card required • Instant access to public air telemetry • Open-source scientific standards
            </p>
          </div>
        </section>
      </main>

      {/* ─── Premium Editorial Footer ───────────────────────────────── */}
      <footer className="bg-white border-t border-slate-200/80 pt-16 pb-12 px-6 sm:px-8 relative z-10">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10 lg:gap-8 pb-14 border-b border-slate-100">
            {/* Column 1: Brand & Mission */}
            <div className="lg:col-span-4 space-y-4">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-brand-600 to-brand-400 flex items-center justify-center text-white font-bold text-sm shadow-sm">
                  BW
                </div>
                <span className="text-lg font-black tracking-tight text-charcoal-900">
                  Breathe<span className="text-brand-600">Wise</span>
                </span>
              </div>
              <p className="text-xs text-slate-600 leading-relaxed pr-4">
                Empowering individuals and communities with clear atmospheric science, real-time hyper-local sensing, and hopeful, everyday climate action.
              </p>
              <div className="flex items-center space-x-3 pt-2">
                <span className="w-2 h-2 rounded-full bg-emerald-500" />
                <span className="text-xs font-semibold text-slate-500">
                  Atmospheric Data Feeds: 100% Operational
                </span>
              </div>
            </div>

            {/* Column 2: Navigation */}
            <div className="lg:col-span-3 space-y-3">
              <p className="text-xs font-extrabold uppercase tracking-wider text-charcoal-900">
                Platform
              </p>
              <ul className="space-y-2 text-xs text-slate-600 font-medium">
                <li>
                  <Link to="/home" className="hover:text-brand-600 transition-colors">
                    Home Telemetry
                  </Link>
                </li>
                <li>
                  <Link to="/air-quality" className="hover:text-brand-600 transition-colors">
                    Explore Air Maps
                  </Link>
                </li>
                <li>
                  <Link to="/explore" className="hover:text-brand-600 transition-colors">
                    Learning Roadmap
                  </Link>
                </li>
                <li>
                  <Link to="/ai-companion" className="hover:text-brand-600 transition-colors">
                    Aero AI Companion
                  </Link>
                </li>
                <li>
                  <Link to="/quests" className="hover:text-brand-600 transition-colors">
                    Community Quests
                  </Link>
                </li>
                <li>
                  <Link to="/progress" className="hover:text-brand-600 transition-colors">
                    Impact Measurement
                  </Link>
                </li>
              </ul>
            </div>

            {/* Column 3: Science & Frameworks */}
            <div className="lg:col-span-3 space-y-3">
              <p className="text-xs font-extrabold uppercase tracking-wider text-charcoal-900">
                Science &amp; Standards
              </p>
              <ul className="space-y-2 text-xs text-slate-600 font-medium">
                <li>
                  <a href="#standards" className="hover:text-brand-600 transition-colors">
                    EPA AQI Guidelines
                  </a>
                </li>
                <li>
                  <a href="#standards" className="hover:text-brand-600 transition-colors">
                    WHO Air Quality Standards
                  </a>
                </li>
                <li>
                  <a href="#standards" className="hover:text-brand-600 transition-colors">
                    Atmospheric Dispersion Models
                  </a>
                </li>
                <li>
                  <a href="#standards" className="hover:text-brand-600 transition-colors">
                    Open Sensor Node API
                  </a>
                </li>
                <li>
                  <a href="#standards" className="hover:text-brand-600 transition-colors">
                    Peer-Reviewed Methodology
                  </a>
                </li>
              </ul>
            </div>

            {/* Column 4: Community & Contact */}
            <div className="lg:col-span-2 space-y-3">
              <p className="text-xs font-extrabold uppercase tracking-wider text-charcoal-900">
                Community
              </p>
              <ul className="space-y-2 text-xs text-slate-600 font-medium">
                <li>
                  <span className="text-slate-400 block text-[11px]">Headquarters:</span> Portland, OR
                </li>
                <li>
                  <a href="mailto:hello@breathewise.org" className="hover:text-brand-600 transition-colors">
                    hello@breathewise.org
                  </a>
                </li>
                <li>
                  <a href="#discord" className="hover:text-brand-600 transition-colors">
                    Discord Community
                  </a>
                </li>
                <li>
                  <Link to="/showcase" className="hover:text-brand-600 transition-colors">
                    UI Design System
                  </Link>
                </li>
              </ul>
            </div>
          </div>

          {/* Bottom Copyright */}
          <div className="pt-8 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-500 gap-4">
            <p>© 2026 BreatheWise Technologies Inc. All rights reserved.</p>
            <div className="flex items-center space-x-6 font-medium">
              <a href="#privacy" className="hover:text-charcoal-900 transition-colors">
                Privacy Policy
              </a>
              <a href="#terms" className="hover:text-charcoal-900 transition-colors">
                Terms of Service
              </a>
              <a href="#security" className="hover:text-charcoal-900 transition-colors">
                Security &amp; Ethics
              </a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  )
}
