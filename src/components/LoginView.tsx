import React, { useState } from 'react';
import {
  ArrowRight,
  Eye,
  EyeOff,
  KeyRound,
  Lock,
  Moon,
  ShieldCheck,
  Sun,
  UserCheck,
  Vote,
} from 'lucide-react';
import {
  DEFAULT_DEMO_SANTRI_NIS,
  DEMO_ACCOUNTS,
  TPQ_EMBLEM_URL,
  TPQ_LOGIN_HERO_URL,
} from '../data/seed';
import {
  DemoAccount,
  ElectionConfig,
  ThemeMode,
  UserSession,
  Voter,
} from '../types/evoting';
import { getStatusLabel } from '../utils/storage';

interface LoginViewProps {
  config: ElectionConfig;
  voters: Voter[];
  theme: ThemeMode;
  onToggleTheme: () => void;
  onLogin: (session: UserSession) => void;
}

type AuthTab = 'petugas' | 'santri';

export function LoginView({
  config,
  voters,
  theme,
  onToggleTheme,
  onLogin,
}: LoginViewProps) {
  const [authTab, setAuthTab] = useState<AuthTab>('santri');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [tokenInput, setTokenInput] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const totalDpt = voters.length;
  const votedCount = voters.filter((v) => v.sudahMemilih).length;
  const participationPct =
    totalDpt > 0 ? Math.round((votedCount / totalDpt) * 100) : 0;
  const remainingTokens = voters.filter((v) => !v.sudahMemilih).slice(0, 3);

  const handlePetugasSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    const u = username.trim().toLowerCase();
    const p = password.trim();

    if (!u || !p) {
      setErrorMsg('Silakan isi username dan kata sandi.');
      return;
    }

    const matched = DEMO_ACCOUNTS.find(
      (acc) => acc.username === u && acc.password === p
    );

    if (!matched) {
      setErrorMsg('Username atau kata sandi tidak sesuai. Gunakan akun demo di bawah.');
      return;
    }

    if (matched.role === 'santri') {
      const voter = voters.find(
        (v) => v.nis.toUpperCase() === DEFAULT_DEMO_SANTRI_NIS.toUpperCase()
      );
      if (!voter) {
        setErrorMsg('Akun santri demo tidak ditemukan di DPT. Silakan reset data dummy.');
        return;
      }
      onLogin({
        role: 'santri',
        nama: voter.nama,
        username: matched.username,
        voterId: voter.id,
        nis: voter.nis,
      });
      return;
    }

    onLogin({
      role: matched.role,
      nama: matched.nama,
      username: matched.username,
    });
  };

  const handleTokenSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    const code = tokenInput.trim().toUpperCase();

    if (!code) {
      setErrorMsg('Masukkan Token atau NIS santri Anda (contoh: UA-006).');
      return;
    }

    if (code === 'SANTRI') {
      const demoVoter = voters.find(
        (v) => v.nis.toUpperCase() === DEFAULT_DEMO_SANTRI_NIS.toUpperCase()
      );
      if (demoVoter) {
        onLogin({
          role: 'santri',
          nama: demoVoter.nama,
          username: 'santri',
          voterId: demoVoter.id,
          nis: demoVoter.nis,
        });
        return;
      }
    }

    const voter = voters.find((v) => v.nis.toUpperCase() === code);
    if (!voter) {
      setErrorMsg(
        `Token / NIS "${code}" tidak terdaftar pada Daftar Pemilih Tetap (DPT).`
      );
      return;
    }

    onLogin({
      role: 'santri',
      nama: voter.nama,
      username: voter.nis,
      voterId: voter.id,
      nis: voter.nis,
    });
  };

  const handleQuickDemo = (acc: DemoAccount) => {
    setErrorMsg('');
    if (acc.role === 'santri') {
      const voter =
        voters.find(
          (v) => v.nis.toUpperCase() === DEFAULT_DEMO_SANTRI_NIS.toUpperCase()
        ) || voters.find((v) => !v.sudahMemilih) || voters[0];
      if (!voter) {
        setErrorMsg('Belum ada data pemilih pada DPT.');
        return;
      }
      onLogin({
        role: 'santri',
        nama: voter.nama,
        username: acc.username,
        voterId: voter.id,
        nis: voter.nis,
      });
      return;
    }
    onLogin({
      role: acc.role,
      nama: acc.nama,
      username: acc.username,
    });
  };

  return (
    <div className="no-print bg-canvas-pattern flex min-h-screen flex-col text-[var(--text-main)]">
      {/* Crisp slate-navy top accent bar + clean header */}
      <header className="sticky top-0 z-20 flex h-16 items-center justify-between gap-4 border-b border-[#1E3A52]/10 bg-white/85 px-4 backdrop-blur-md dark:border-slate-800 dark:bg-slate-900/85 sm:px-8">
        <div className="flex min-w-0 items-center gap-3">
          <img
            src={TPQ_EMBLEM_URL}
            alt="Lambang TPQ Ulul Albab"
            referrerPolicy="no-referrer"
            className="h-9 w-9 shrink-0 rounded-xl bg-white object-contain p-0.5 shadow-sm ring-1 ring-slate-200 dark:ring-slate-700"
          />
          <span className="truncate text-base font-bold tracking-tight text-[#1E3A52] dark:text-slate-100 whitespace-nowrap">
            TPQ Ulul Albab
          </span>
        </div>

        <button
          type="button"
          onClick={onToggleTheme}
          aria-label={theme === 'dark' ? 'Aktifkan mode terang' : 'Aktifkan mode gelap'}
          className="inline-flex h-10 shrink-0 items-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 text-xs font-semibold text-slate-700 shadow-sm transition-colors hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700 whitespace-nowrap"
        >
          {theme === 'dark' ? (
            <>
              <Sun className="h-4 w-4 text-[#E89B5B]" />
              <span className="hidden sm:inline">Mode Terang</span>
            </>
          ) : (
            <>
              <Moon className="h-4 w-4 text-[#2F5D7C]" />
              <span className="hidden sm:inline">Mode Gelap</span>
            </>
          )}
        </button>
      </header>

      {/* Balanced split showcase layout */}
      <main className="mx-auto flex w-full max-w-6xl flex-1 items-center px-4 py-6 sm:px-8 sm:py-10">
        <div className="grid w-full grid-cols-1 items-stretch gap-6 overflow-hidden rounded-3xl border border-slate-200/90 bg-white shadow-xl shadow-[#1E3A52]/8 dark:border-slate-700/80 dark:bg-[#162133] dark:shadow-black/30 lg:grid-cols-12">
          {/* Left visual showcase panel with illustrated TPQ pavilion */}
          <section className="relative flex min-h-[340px] flex-col justify-between overflow-hidden bg-[#1E3A52] text-white lg:col-span-6 lg:min-h-[580px]">
            <img
              src={TPQ_LOGIN_HERO_URL}
              alt="Suasana ruang belajar TPQ Ulul Albab yang sejuk dan terang"
              referrerPolicy="no-referrer"
              className="animate-banner-drift absolute inset-0 h-full w-full object-cover"
            />
            {/* Measured gradient scrim for effortless text contrast */}
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-t from-[#142738]/95 via-[#1E3A52]/70 to-[#1E3A52]/50"
            />

            {/* Top institution identity */}
            <div className="animate-fade-up relative z-10 flex flex-wrap items-center justify-between gap-2 p-6 sm:p-8">
              <div className="flex items-center gap-2 text-xs font-medium text-white/90">
                <span>{config.institusi}</span>
                <span aria-hidden="true">·</span>
                <span>{config.lokasi}</span>
              </div>
              <span className="rounded-md bg-white/15 px-2.5 py-1 text-[11px] font-semibold text-[#FCD9B6] backdrop-blur-sm">
                {getStatusLabel(config.status)}
              </span>
            </div>

            {/* Bottom headline & live participation summary */}
            <div className="animate-fade-up delay-1 relative z-10 space-y-5 p-6 sm:p-8">
              <div className="space-y-3">
                <h1 className="text-2xl font-bold leading-tight tracking-tight text-white sm:text-3xl lg:text-[34px]">
                  {config.judul}
                </h1>
                <p className="max-w-md text-sm leading-relaxed text-slate-200">
                  Pemilihan digital santri yang jujur, cepat, dan aman dengan jaminan kerahasiaan
                  setiap suara yang masuk.
                </p>
              </div>

              {/* Compact visual participation bar */}
              <div className="space-y-2 rounded-2xl border border-white/15 bg-white/10 p-4 backdrop-blur-md">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium text-slate-100">Partisipasi Pemilih</span>
                  <span className="font-mono-num font-semibold text-[#FCD9B6]">
                    {votedCount} / {totalDpt} santri ({participationPct}%)
                  </span>
                </div>
                <div className="h-2.5 w-full overflow-hidden rounded-full bg-white/20">
                  <div
                    className="bar-animate h-full rounded-full bg-[#E89B5B]"
                    style={{ width: `${Math.max(participationPct, votedCount > 0 ? 4 : 0)}%` }}
                  />
                </div>
                <div className="flex flex-wrap items-center gap-x-4 gap-y-1 pt-1 text-[11px] text-slate-200">
                  <span className="inline-flex items-center gap-1.5">
                    <Vote className="h-3.5 w-3.5 text-[#E89B5B]" />1 Pemilih = 1 Suara
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <ShieldCheck className="h-3.5 w-3.5 text-[#E89B5B]" />Suara Rahasia
                  </span>
                </div>
              </div>
            </div>
          </section>

          {/* Right login form column */}
          <section className="animate-fade-up delay-1 flex flex-col justify-center p-6 sm:p-8 lg:col-span-6 lg:p-10">
            <div className="mx-auto w-full max-w-md">
              <div className="mb-6">
                <h2 className="text-xl font-bold text-[#1E3A52] dark:text-slate-50">
                  Masuk ke Sistem E-Voting
                </h2>
                <p className="mt-1 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                  Gunakan Token / NIS santri untuk masuk bilik suara atau akun petugas untuk
                  mengelola pemilihan.
                </p>
              </div>

              {/* Segmented tab control */}
              <div
                role="tablist"
                aria-label="Metode masuk"
                className="mb-5 grid grid-cols-2 gap-1 rounded-xl bg-slate-100 p-1 dark:bg-slate-900/70"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={authTab === 'santri'}
                  onClick={() => {
                    setAuthTab('santri');
                    setErrorMsg('');
                  }}
                  className={`flex min-h-[42px] items-center justify-center gap-2 rounded-lg px-3 text-xs font-semibold transition-all whitespace-nowrap ${
                    authTab === 'santri'
                      ? 'bg-[#2F5D7C] text-white shadow-sm'
                      : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'
                  }`}
                >
                  <KeyRound className="h-3.5 w-3.5 shrink-0" />
                  <span>Token / NIS Santri</span>
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={authTab === 'petugas'}
                  onClick={() => {
                    setAuthTab('petugas');
                    setErrorMsg('');
                  }}
                  className={`flex min-h-[42px] items-center justify-center gap-2 rounded-lg px-3 text-xs font-semibold transition-all whitespace-nowrap ${
                    authTab === 'petugas'
                      ? 'bg-[#2F5D7C] text-white shadow-sm'
                      : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'
                  }`}
                >
                  <Lock className="h-3.5 w-3.5 shrink-0" />
                  <span>Petugas / Admin</span>
                </button>
              </div>

              {errorMsg && (
                <div
                  role="alert"
                  className="mb-4 rounded-xl border border-[#DC2626]/25 bg-[#DC2626]/8 px-3.5 py-2.5 text-xs font-medium text-[#B91C1C] dark:border-[#DC2626]/40 dark:bg-[#DC2626]/15 dark:text-[#FCA5A5]"
                >
                  {errorMsg}
                </div>
              )}

              {authTab === 'santri' ? (
                <form onSubmit={handleTokenSubmit} className="space-y-4">
                  <div>
                    <label
                      htmlFor="token-nis"
                      className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-200"
                    >
                      Token / NIS Santri
                    </label>
                    <input
                      id="token-nis"
                      type="text"
                      autoComplete="off"
                      placeholder="Contoh: UA-006"
                      value={tokenInput}
                      onChange={(e) => setTokenInput(e.target.value)}
                      className="font-mono-num h-12 w-full rounded-xl border border-slate-300 bg-slate-50/60 px-4 text-sm uppercase tracking-wide text-slate-900 placeholder:normal-case placeholder:tracking-normal placeholder:text-slate-400 focus:border-[#2F5D7C] focus:bg-white dark:border-slate-600 dark:bg-slate-900/60 dark:text-slate-100 dark:placeholder:text-slate-500"
                    />
                  </div>

                  <button
                    type="submit"
                    className="group flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#2F5D7C] to-[#1E3A52] px-4 text-sm font-semibold text-white shadow-md shadow-[#2F5D7C]/25 transition-all hover:brightness-110 active:scale-[0.99]"
                  >
                    <UserCheck className="h-4 w-4" />
                    <span>Masuk ke Bilik Suara</span>
                    <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                  </button>

                  {remainingTokens.length > 0 && (
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-500 dark:text-slate-400">
                      <span>Token belum memilih:</span>
                      {remainingTokens.map((v, idx) => (
                        <React.Fragment key={v.id}>
                          <button
                            type="button"
                            onClick={() => {
                              setTokenInput(v.nis);
                              setErrorMsg('');
                            }}
                            className="font-mono-num font-semibold text-[#2F5D7C] underline decoration-[#2F5D7C]/35 underline-offset-2 hover:text-[#1E3A52] dark:text-[#E89B5B] dark:hover:text-slate-100"
                          >
                            {v.nis}
                          </button>
                          {idx < remainingTokens.length - 1 && (
                            <span aria-hidden="true">·</span>
                          )}
                        </React.Fragment>
                      ))}
                    </div>
                  )}
                </form>
              ) : (
                <form onSubmit={handlePetugasSubmit} className="space-y-4">
                  <div>
                    <label
                      htmlFor="login-username"
                      className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-200"
                    >
                      Username
                    </label>
                    <input
                      id="login-username"
                      type="text"
                      autoComplete="username"
                      placeholder="admin / panitia / kepsek"
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                      className="h-11 w-full rounded-xl border border-slate-300 bg-slate-50/60 px-3.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#2F5D7C] focus:bg-white dark:border-slate-600 dark:bg-slate-900/60 dark:text-slate-100 dark:placeholder:text-slate-500"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="login-password"
                      className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-200"
                    >
                      Kata Sandi
                    </label>
                    <div className="relative">
                      <input
                        id="login-password"
                        type={showPassword ? 'text' : 'password'}
                        autoComplete="current-password"
                        placeholder="Masukkan kata sandi"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        className="h-11 w-full rounded-xl border border-slate-300 bg-slate-50/60 pl-3.5 pr-11 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#2F5D7C] focus:bg-white dark:border-slate-600 dark:bg-slate-900/60 dark:text-slate-100 dark:placeholder:text-slate-500"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword((prev) => !prev)}
                        aria-label={showPassword ? 'Sembunyikan sandi' : 'Lihat sandi'}
                        className="absolute right-1.5 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-200/70 dark:text-slate-400 dark:hover:bg-slate-700"
                      >
                        {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      </button>
                    </div>
                  </div>

                  <button
                    type="submit"
                    className="group flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#2F5D7C] to-[#1E3A52] px-4 text-sm font-semibold text-white shadow-md shadow-[#2F5D7C]/25 transition-all hover:brightness-110 active:scale-[0.99]"
                  >
                    <span>Masuk ke Dashboard</span>
                    <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                  </button>
                </form>
              )}

              {/* Quick Demo Account Grid */}
              <div className="mt-7 border-t border-slate-200 pt-5 dark:border-slate-700/80">
                <p className="mb-3 text-xs font-medium text-slate-500 dark:text-slate-400">
                  Akun demo pengujian cepat (klik untuk masuk):
                </p>
                <div className="grid grid-cols-2 gap-2.5">
                  {DEMO_ACCOUNTS.map((acc) => {
                    const accentDot =
                      acc.role === 'admin'
                        ? 'bg-[#2F5D7C]'
                        : acc.role === 'kepsek'
                          ? 'bg-[#16A34A]'
                          : acc.role === 'panitia'
                            ? 'bg-[#D97706]'
                            : 'bg-[#E89B5B]';
                    return (
                      <button
                        key={acc.role}
                        type="button"
                        onClick={() => handleQuickDemo(acc)}
                        className="card-hover-lift flex min-h-[52px] flex-col items-start rounded-xl border border-slate-200 bg-slate-50/90 px-3.5 py-2.5 text-left hover:border-[#2F5D7C]/50 hover:bg-white dark:border-slate-700 dark:bg-slate-900/55 dark:hover:border-[#E89B5B]/50 dark:hover:bg-slate-800"
                      >
                        <span className="flex w-full items-center justify-between text-xs font-semibold text-slate-900 dark:text-slate-100">
                          <span>{acc.label}</span>
                          <span className={`h-2 w-2 rounded-full ${accentDot}`} aria-hidden="true" />
                        </span>
                        <span className="font-mono-num mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
                          {acc.username} / {acc.password}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </section>
        </div>
      </main>

      <footer className="px-4 py-4 text-center text-xs text-slate-500 dark:text-slate-400">
        {config.institusi} · {config.lokasi} · Penyimpanan simulasi lokal pada browser
      </footer>
    </div>
  );
}
