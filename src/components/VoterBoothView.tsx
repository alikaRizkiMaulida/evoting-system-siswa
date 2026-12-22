import { useState } from 'react';
import {
  CheckCircle2,
  Clock,
  FileText,
  Lock,
  LogOut,
  Moon,
  ShieldCheck,
  Sun,
  Vote,
} from 'lucide-react';
import {
  TPQ_BANNER_URL,
  TPQ_EMBLEM_URL,
  TPQ_RECEIPT_URL,
} from '../data/seed';
import {
  Candidate,
  ElectionConfig,
  ThemeMode,
  UserSession,
  Voter,
} from '../types/evoting';
import {
  formatDateTimeId,
  formatOrderNumber,
  getStatusLabel,
} from '../utils/storage';
import { CandidateAvatar } from './CandidateAvatar';
import { Modal } from './Modal';

interface VoterBoothViewProps {
  config: ElectionConfig;
  candidates: Candidate[];
  voter: Voter | undefined;
  session: UserSession;
  theme: ThemeMode;
  onToggleTheme: () => void;
  onLogout: () => void;
  onCastVote: (candidateId: string, voterId: string) => void;
}

const HEADER_GRADIENTS = [
  'from-[#2F5D7C] to-[#1E3A52]',
  'from-[#D68443] to-[#A65B24]',
  'from-[#2C6B6F] to-[#1B4548]',
];

export function VoterBoothView({
  config,
  candidates,
  voter,
  session,
  theme,
  onToggleTheme,
  onLogout,
  onCastVote,
}: VoterBoothViewProps) {
  const [visionCandidate, setVisionCandidate] = useState<Candidate | null>(null);
  const [confirmCandidate, setConfirmCandidate] = useState<Candidate | null>(null);

  const sortedCandidates = [...candidates].sort((a, b) => a.nomorUrut - b.nomorUrut);
  const hasVoted = Boolean(voter?.sudahMemilih);

  const handleConfirmVote = () => {
    if (!confirmCandidate || !voter || hasVoted) return;
    onCastVote(confirmCandidate.id, voter.id);
    setConfirmCandidate(null);
  };

  return (
    <div className="no-print bg-canvas-pattern flex min-h-screen flex-col text-[var(--text-main)]">
      {/* Compact top bar */}
      <header className="sticky top-0 z-30 flex h-14 items-center justify-between gap-4 border-b border-slate-200/80 bg-white/90 px-4 backdrop-blur-md dark:border-slate-800 dark:bg-slate-900/90 sm:h-16 sm:px-8">
        <div className="flex min-w-0 items-center gap-2.5">
          <img
            src={TPQ_EMBLEM_URL}
            alt="Lambang TPQ Ulul Albab"
            referrerPolicy="no-referrer"
            className="h-8 w-8 shrink-0 rounded-lg bg-white object-contain p-0.5 shadow-sm ring-1 ring-slate-200 dark:ring-slate-700"
          />
          <span className="truncate text-sm font-bold tracking-tight text-[#1E3A52] dark:text-slate-100 whitespace-nowrap sm:text-base">
            Bilik Suara TPQ Ulul Albab
          </span>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <span className="hidden text-xs font-medium text-slate-600 dark:text-slate-300 sm:inline whitespace-nowrap">
            Santri · <span className="font-mono-num font-semibold">{session.nis || session.username}</span>
          </span>
          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={theme === 'dark' ? 'Aktifkan mode terang' : 'Aktifkan mode gelap'}
            className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700 shadow-sm transition-colors hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
          >
            {theme === 'dark' ? (
              <Sun className="h-4 w-4 text-[#E89B5B]" />
            ) : (
              <Moon className="h-4 w-4 text-[#2F5D7C]" />
            )}
          </button>
          <button
            type="button"
            onClick={onLogout}
            className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-700 shadow-sm transition-colors hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700 whitespace-nowrap"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span>Keluar</span>
          </button>
        </div>
      </header>

      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-6 sm:px-8 sm:py-8">
        {!voter ? (
          <div className="animate-fade-up mx-auto max-w-md rounded-3xl border border-slate-200 bg-white p-8 text-center shadow-lg shadow-[#1E3A52]/8 dark:border-slate-700 dark:bg-[#162133]">
            <h1 className="text-lg font-bold text-slate-900 dark:text-slate-50">
              Data Pemilih Tidak Ditemukan
            </h1>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
              Sesi token Anda sudah tidak terdaftar di DPT. Silakan keluar dan masuk kembali.
            </p>
            <button
              type="button"
              onClick={onLogout}
              className="mt-5 inline-flex h-11 items-center justify-center rounded-xl bg-[#2F5D7C] px-5 text-sm font-semibold text-white hover:bg-[#1E3A52]"
            >
              Kembali ke Login
            </button>
          </div>
        ) : hasVoted ? (
          /* Celebratory locked thank-you receipt screen with custom illustration */
          <section className="animate-fade-up mx-auto max-w-xl py-2 sm:py-6">
            <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-xl shadow-[#1E3A52]/10 dark:border-slate-700 dark:bg-[#162133]">
              {/* Tinted celebratory top band */}
              <div className="relative flex flex-col items-center bg-gradient-to-br from-[#1E3A52] via-[#2F5D7C] to-[#1E3A52] px-6 pb-8 pt-8 text-center text-white">
                <div className="animate-float-gentle h-36 w-36 overflow-hidden rounded-2xl bg-[#E8F0F6] shadow-lg ring-4 ring-white/20">
                  <img
                    src={TPQ_RECEIPT_URL}
                    alt="Ilustrasi surat suara berhasil dicatat"
                    referrerPolicy="no-referrer"
                    className="h-full w-full scale-[1.32] object-cover"
                  />
                </div>
                <div className="mt-5 inline-flex items-center gap-1.5 rounded-full bg-[#16A34A] px-3 py-1 text-xs font-semibold text-white shadow-sm">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  <span>Suara Sah Tercatat</span>
                </div>
                <h1 className="mt-3 text-2xl font-bold tracking-tight text-white">
                  Terima Kasih! Hak Suara Anda Telah Tercatat
                </h1>
                <p className="mt-2 max-w-md text-xs leading-relaxed text-slate-200 sm:text-sm">
                  Bilik suara akun Anda telah dikunci secara otomatis untuk menjaga prinsip 1
                  Pemilih = 1 Suara.
                </p>
              </div>

              <div className="p-6 sm:p-8">
                <dl className="divide-y divide-slate-200 overflow-hidden rounded-2xl border border-slate-200 bg-slate-50/80 text-left text-sm dark:divide-slate-700 dark:border-slate-700 dark:bg-slate-900/50">
                  <div className="flex items-center justify-between gap-4 px-4 py-3">
                    <dt className="text-slate-500 dark:text-slate-400">Nama Santri</dt>
                    <dd className="font-semibold text-slate-900 dark:text-slate-100">{voter.nama}</dd>
                  </div>
                  <div className="flex items-center justify-between gap-4 px-4 py-3">
                    <dt className="text-slate-500 dark:text-slate-400">Token / NIS</dt>
                    <dd className="font-mono-num font-semibold text-[#2F5D7C] dark:text-[#E89B5B]">
                      {voter.nis}
                    </dd>
                  </div>
                  <div className="flex items-center justify-between gap-4 px-4 py-3">
                    <dt className="text-slate-500 dark:text-slate-400">Kelas</dt>
                    <dd className="text-slate-800 dark:text-slate-200">{voter.kelas}</dd>
                  </div>
                  <div className="flex items-center justify-between gap-4 px-4 py-3">
                    <dt className="text-slate-500 dark:text-slate-400">Waktu Memilih</dt>
                    <dd className="font-mono-num text-xs text-slate-800 dark:text-slate-200">
                      {formatDateTimeId(voter.waktuMemilih)}
                    </dd>
                  </div>
                </dl>

                <div className="mt-5 flex items-start gap-3 rounded-xl bg-[#2F5D7C]/8 p-3.5 text-left text-xs leading-relaxed text-slate-700 dark:bg-[#2F5D7C]/20 dark:text-slate-300">
                  <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#2F5D7C] dark:text-[#E89B5B]" />
                  <span>
                    Pilihan kandidat Anda dirahasiakan sepenuhnya dan tidak ditampilkan pada bukti
                    kehadiran maupun data Daftar Pemilih Tetap (DPT).
                  </span>
                </div>

                <button
                  type="button"
                  onClick={onLogout}
                  className="mt-6 flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#2F5D7C] to-[#1E3A52] px-6 text-sm font-semibold text-white shadow-md shadow-[#2F5D7C]/20 transition-all hover:brightness-110"
                >
                  <LogOut className="h-4 w-4" />
                  <span>Selesai & Keluar Bilik Suara</span>
                </button>
              </div>
            </div>
          </section>
        ) : config.status !== 'berlangsung' ? (
          <section className="animate-fade-up mx-auto max-w-lg py-8">
            <div className="rounded-3xl border border-slate-200 bg-white p-8 text-center shadow-lg shadow-[#1E3A52]/8 dark:border-slate-700 dark:bg-[#162133]">
              <div
                className={`mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl ${
                  config.status === 'ditutup'
                    ? 'bg-[#DC2626]/12 text-[#DC2626]'
                    : 'bg-[#D97706]/12 text-[#D97706]'
                }`}
              >
                {config.status === 'ditutup' ? (
                  <Lock className="h-8 w-8" />
                ) : (
                  <Clock className="h-8 w-8" />
                )}
              </div>
              <h1 className="text-xl font-bold text-slate-900 dark:text-slate-50">
                Pemilihan {getStatusLabel(config.status)}
              </h1>
              <p className="mt-2.5 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                {config.status === 'belum_dibuka'
                  ? 'Bilik suara digital belum dibuka oleh Panitia/Admin. Silakan menunggu pengumuman pembukaan pemungutan suara.'
                  : 'Waktu pemungutan suara telah berakhir. Terima kasih atas perhatian Anda, hasil resmi akan diumumkan oleh Kepala Sekolah.'}
              </p>
              <button
                type="button"
                onClick={onLogout}
                className="mt-6 inline-flex h-11 items-center justify-center rounded-xl bg-[#2F5D7C] px-5 text-sm font-semibold text-white hover:bg-[#1E3A52]"
              >
                Kembali ke Halaman Login
              </button>
            </div>
          </section>
        ) : (
          /* Active Voting Booth with Illustrated Atmospheric Banner */
          <div className="space-y-6">
            <section className="animate-fade-up relative overflow-hidden rounded-3xl bg-[#1E3A52] p-6 text-white shadow-lg shadow-[#1E3A52]/20 sm:p-8">
              <img
                src={TPQ_BANNER_URL}
                alt=""
                aria-hidden="true"
                referrerPolicy="no-referrer"
                className="animate-banner-drift absolute inset-0 h-full w-full object-cover opacity-90"
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-r from-[#162C3F]/90 via-[#1E3A52]/70 to-[#1E3A52]/30"
              />

              <div className="relative z-10 flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
                <div className="max-w-xl space-y-2">
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-medium text-[#FCD9B6]">
                    <span>Pemungutan Suara Berlangsung</span>
                    <span aria-hidden="true">·</span>
                    <span>1 Pemilih = 1 Suara</span>
                  </div>
                  <h1 className="text-xl font-bold leading-snug tracking-tight text-white sm:text-2xl lg:text-[26px]">
                    {config.judul}
                  </h1>
                  <p className="text-xs leading-relaxed text-slate-200 sm:text-sm">
                    Pelajari visi dan misi kandidat, lalu pilih satu kandidat terbaik Anda secara
                    jujur dan rahasia.
                  </p>
                </div>

                <div className="shrink-0 rounded-2xl border border-white/15 bg-white/10 px-4 py-3 text-xs backdrop-blur-md">
                  <p className="text-[11px] text-slate-200">Pemilih Aktif</p>
                  <p className="mt-0.5 font-semibold text-white">{voter.nama}</p>
                  <p className="font-mono-num text-[#FCD9B6]">
                    {voter.nis} · {voter.kelas}
                  </p>
                </div>
              </div>
            </section>

            {sortedCandidates.length === 0 ? (
              <div className="rounded-3xl border border-slate-200 bg-white p-10 text-center text-sm text-slate-500 dark:border-slate-700 dark:bg-[#162133] dark:text-slate-400">
                Belum ada kandidat yang terdaftar pada pemilihan ini.
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
                {sortedCandidates.map((candidate, idx) => {
                  const gradient = HEADER_GRADIENTS[idx % HEADER_GRADIENTS.length];
                  const delayCls =
                    idx === 0 ? 'delay-1' : idx === 1 ? 'delay-2' : 'delay-3';
                  return (
                    <article
                      key={candidate.id}
                      className={`animate-fade-up ${delayCls} card-hover-lift flex flex-col overflow-hidden rounded-3xl border border-slate-200/90 bg-white shadow-sm dark:border-slate-700/80 dark:bg-[#162133]`}
                    >
                      {/* Colored architectural card banner band */}
                      <div
                        className={`relative flex h-24 items-start justify-between bg-gradient-to-br ${gradient} px-5 pt-4 text-white`}
                      >
                        <div>
                          <span className="text-[11px] font-medium text-white/80">
                            Nomor Urut
                          </span>
                          <p className="font-mono-num text-2xl font-bold leading-none">
                            {formatOrderNumber(candidate.nomorUrut)}
                          </p>
                        </div>
                        <span className="rounded-md bg-white/18 px-2.5 py-1 text-[11px] font-semibold backdrop-blur-sm">
                          {candidate.kelas}
                        </span>
                      </div>

                      {/* Overlapping framed portrait */}
                      <div className="-mt-12 flex justify-center px-5">
                        <div className="rounded-2xl bg-white p-1.5 shadow-md dark:bg-[#162133]">
                          <CandidateAvatar
                            name={candidate.nama}
                            avatarUrl={candidate.avatarUrl}
                            size="xl"
                          />
                        </div>
                      </div>

                      <div className="flex flex-1 flex-col px-5 pb-5 pt-4 text-center">
                        <h2 className="text-base font-bold leading-snug text-[#1E3A52] dark:text-slate-50">
                          {candidate.nama}
                        </h2>

                        <p className="mt-2.5 flex-1 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                          &ldquo;{candidate.visi}&rdquo;
                        </p>

                        <div className="mt-5 flex flex-col gap-2.5">
                          <button
                            type="button"
                            onClick={() => setVisionCandidate(candidate)}
                            className="flex min-h-[42px] w-full items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-4 text-xs font-semibold text-slate-700 transition-colors hover:border-[#2F5D7C]/40 hover:bg-slate-100 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700"
                          >
                            <FileText className="h-3.5 w-3.5" />
                            <span>Lihat Visi & Misi</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmCandidate(candidate)}
                            className="flex min-h-[46px] w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#2F5D7C] to-[#1E3A52] px-4 text-sm font-semibold text-white shadow-sm transition-all hover:brightness-110 active:scale-[0.99]"
                          >
                            <Vote className="h-4 w-4" />
                            <span>Pilih Kandidat Ini</span>
                          </button>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </main>

      {/* Visi & Misi Modal */}
      <Modal
        open={Boolean(visionCandidate)}
        onClose={() => setVisionCandidate(null)}
        title={
          visionCandidate
            ? `No. ${formatOrderNumber(visionCandidate.nomorUrut)} — ${visionCandidate.nama}`
            : ''
        }
        subtitle={visionCandidate ? `${visionCandidate.kelas} · Profil & Program Kandidat` : undefined}
        maxWidth="md"
        footer={
          visionCandidate && (
            <>
              <button
                type="button"
                onClick={() => setVisionCandidate(null)}
                className="min-h-[40px] rounded-xl border border-slate-300 bg-white px-4 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-600 dark:bg-slate-700 dark:text-slate-100"
              >
                Tutup
              </button>
              <button
                type="button"
                onClick={() => {
                  const chosen = visionCandidate;
                  setVisionCandidate(null);
                  setConfirmCandidate(chosen);
                }}
                className="min-h-[40px] rounded-xl bg-[#2F5D7C] px-4 text-xs font-semibold text-white hover:bg-[#1E3A52]"
              >
                Pilih Kandidat Ini
              </button>
            </>
          )
        }
      >
        {visionCandidate && (
          <div className="space-y-5">
            <div className="flex items-center gap-4 rounded-2xl bg-slate-50 p-4 dark:bg-slate-900/50">
              <CandidateAvatar
                name={visionCandidate.nama}
                avatarUrl={visionCandidate.avatarUrl}
                size="lg"
              />
              <div>
                <p className="font-mono-num text-xs font-semibold text-[#2F5D7C] dark:text-[#E89B5B]">
                  Kandidat Nomor Urut {formatOrderNumber(visionCandidate.nomorUrut)}
                </p>
                <p className="text-base font-bold text-slate-900 dark:text-slate-50">
                  {visionCandidate.nama}
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {visionCandidate.kelas}
                </p>
              </div>
            </div>

            <div>
              <h3 className="text-xs font-semibold text-[#2F5D7C] dark:text-[#E89B5B]">Visi</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-800 dark:text-slate-200">
                {visionCandidate.visi}
              </p>
            </div>

            <div>
              <h3 className="text-xs font-semibold text-[#2F5D7C] dark:text-[#E89B5B]">Misi</h3>
              <ol className="mt-2 list-decimal space-y-2 pl-5 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
                {visionCandidate.misi.map((item, idx) => (
                  <li key={idx}>{item}</li>
                ))}
              </ol>
            </div>
          </div>
        )}
      </Modal>

      {/* Confirm Vote Modal */}
      <Modal
        open={Boolean(confirmCandidate)}
        onClose={() => setConfirmCandidate(null)}
        title="Konfirmasi Pilihan Anda"
        subtitle="Pastikan pilihan sudah sesuai sebelum dikirim."
        maxWidth="sm"
        footer={
          <>
            <button
              type="button"
              onClick={() => setConfirmCandidate(null)}
              className="min-h-[42px] rounded-xl border border-slate-300 bg-white px-4 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-600 dark:bg-slate-700 dark:text-slate-100"
            >
              Batal, Periksa Lagi
            </button>
            <button
              type="button"
              onClick={handleConfirmVote}
              className="min-h-[42px] rounded-xl bg-[#16A34A] px-4 text-xs font-semibold text-white transition-colors hover:bg-[#15803D]"
            >
              Ya, Kirim Suara Saya
            </button>
          </>
        }
      >
        {confirmCandidate && (
          <div className="space-y-4">
            <div className="flex items-center gap-3.5 rounded-2xl bg-slate-50 p-3.5 dark:bg-slate-900/60">
              <CandidateAvatar
                name={confirmCandidate.nama}
                avatarUrl={confirmCandidate.avatarUrl}
                size="md"
              />
              <div className="min-w-0">
                <p className="font-mono-num text-xs font-semibold text-[#2F5D7C] dark:text-[#E89B5B]">
                  Nomor Urut {formatOrderNumber(confirmCandidate.nomorUrut)}
                </p>
                <p className="truncate text-sm font-bold text-slate-900 dark:text-slate-50">
                  {confirmCandidate.nama}
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {confirmCandidate.kelas}
                </p>
              </div>
            </div>

            <p className="text-sm leading-relaxed text-slate-700 dark:text-slate-300">
              Apakah Anda yakin memilih{' '}
              <strong className="font-semibold text-slate-900 dark:text-slate-50">
                Nomor Urut {formatOrderNumber(confirmCandidate.nomorUrut)}
              </strong>
              ? Pilihan tidak dapat diubah setelah Anda menekan konfirmasi.
            </p>
          </div>
        )}
      </Modal>
    </div>
  );
}
