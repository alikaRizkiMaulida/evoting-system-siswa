import {
  CheckCircle2,
  Clock,
  Download,
  EyeOff,
  Lock,
  Printer,
  ShieldCheck,
  Users,
  Vote,
} from 'lucide-react';
import { TPQ_BANNER_URL } from '../data/seed';
import {
  ElectionState,
  ElectionStatus,
  UserRole,
} from '../types/evoting';
import {
  formatDateTimeId,
  getStatusLabel,
} from '../utils/storage';
import { ResultsChart } from './ResultsChart';

interface OverviewTabProps {
  state: ElectionState;
  role: UserRole;
  onChangeStatus: (status: ElectionStatus) => void;
  onRatifyElection: () => void;
  onExportCsv: () => void;
  onPrintReport: () => void;
}

const STATUS_OPTIONS: { value: ElectionStatus; label: string }[] = [
  { value: 'belum_dibuka', label: 'Belum Dibuka' },
  { value: 'berlangsung', label: 'Berlangsung' },
  { value: 'ditutup', label: 'Ditutup' },
];

export function OverviewTab({
  state,
  role,
  onChangeStatus,
  onRatifyElection,
  onExportCsv,
  onPrintReport,
}: OverviewTabProps) {
  const { config, candidates, voters } = state;
  const totalDpt = voters.length;
  const votedCount = voters.filter((v) => v.sudahMemilih).length;
  const notVotedCount = Math.max(0, totalDpt - votedCount);
  const participationRatio = totalDpt > 0 ? votedCount / totalDpt : 0;
  const participationPct = (participationRatio * 100).toFixed(1);
  const totalVotes = candidates.reduce((sum, c) => sum + c.suara, 0);

  // SVG circular ring math (r=36 -> circumference = 226.2)
  const ringCircumference = 2 * Math.PI * 36;
  const ringOffset = ringCircumference * (1 - participationRatio);

  const canSeeChart =
    role === 'admin' ||
    role === 'kepsek' ||
    (role === 'panitia' && config.tampilkanHasilKePanitia);

  return (
    <div className="space-y-6">
      {/* Illustrated atmospheric hero banner */}
      <section className="animate-fade-up relative overflow-hidden rounded-3xl bg-[#1E3A52] p-6 text-white shadow-lg shadow-[#1E3A52]/18 sm:p-7">
        <img
          src={TPQ_BANNER_URL}
          alt=""
          aria-hidden="true"
          referrerPolicy="no-referrer"
          className="animate-banner-drift absolute inset-0 h-full w-full object-cover opacity-90"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-r from-[#132636]/92 via-[#1E3A52]/75 to-[#1E3A52]/35"
        />

        <div className="relative z-10 flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl space-y-2">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-medium text-[#FCD9B6]">
              <span>{config.institusi}</span>
              <span aria-hidden="true">·</span>
              <span>Status: {getStatusLabel(config.status)}</span>
              {config.sudahDisahkan && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="text-[#86EFAC]">Hasil Resmi Disahkan</span>
                </>
              )}
            </div>
            <h1 className="text-xl font-bold leading-snug tracking-tight text-white sm:text-2xl lg:text-[26px]">
              {config.judul}
            </h1>
            <p className="text-xs text-slate-200 sm:text-sm">
              Pantau partisipasi pemilih dan rekapitulasi suara secara transparan dan real-time.
            </p>
          </div>

          <div className="flex shrink-0 flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={onExportCsv}
              className="inline-flex min-h-[42px] items-center gap-2 rounded-xl border border-white/25 bg-white/12 px-4 text-xs font-semibold text-white backdrop-blur-sm transition-colors hover:bg-white/22 whitespace-nowrap"
            >
              <Download className="h-3.5 w-3.5" />
              <span>Ekspor CSV</span>
            </button>
            <button
              type="button"
              onClick={onPrintReport}
              className="inline-flex min-h-[42px] items-center gap-2 rounded-xl bg-[#E89B5B] px-4 text-xs font-semibold text-[#1E293B] shadow-md shadow-black/15 transition-colors hover:bg-[#EEAD74] whitespace-nowrap"
            >
              <Printer className="h-3.5 w-3.5" />
              <span>Cetak Berita Acara</span>
            </button>
          </div>
        </div>
      </section>

      {/* 4-Card KPI Strip with Tinted Icon Tiles & Animated Ring */}
      <section
        aria-label="Ringkasan statistik pemilihan"
        className="grid grid-cols-2 gap-4 lg:grid-cols-4"
      >
        <div className="animate-fade-up delay-1 card-hover-lift rounded-2xl border border-slate-200/90 bg-white p-4 shadow-sm dark:border-slate-700/80 dark:bg-[#162133] sm:p-5">
          <div className="flex items-center justify-between gap-2">
            <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
              Total DPT
            </p>
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#2F5D7C]/12 text-[#2F5D7C] dark:bg-[#2F5D7C]/30 dark:text-[#7AB0D4]">
              <Users className="h-4 w-4" />
            </span>
          </div>
          <p className="font-mono-num mt-3 text-2xl font-bold tracking-tight text-[#1E3A52] dark:text-slate-50 sm:text-3xl">
            {totalDpt}
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Pemilih terdaftar
          </p>
        </div>

        <div className="animate-fade-up delay-2 card-hover-lift rounded-2xl border border-slate-200/90 bg-white p-4 shadow-sm dark:border-slate-700/80 dark:bg-[#162133] sm:p-5">
          <div className="flex items-center justify-between gap-2">
            <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
              Suara Masuk
            </p>
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#16A34A]/12 text-[#16A34A] dark:bg-[#16A34A]/25 dark:text-[#86EFAC]">
              <Vote className="h-4 w-4" />
            </span>
          </div>
          <p className="font-mono-num mt-3 text-2xl font-bold tracking-tight text-[#16A34A] sm:text-3xl">
            {votedCount}
          </p>
          <p className="mt-1 font-mono-num text-xs text-slate-500 dark:text-slate-400">
            {totalVotes} surat suara sah
          </p>
        </div>

        <div className="animate-fade-up delay-3 card-hover-lift rounded-2xl border border-slate-200/90 bg-white p-4 shadow-sm dark:border-slate-700/80 dark:bg-[#162133] sm:p-5">
          <div className="flex items-center justify-between gap-2">
            <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
              Belum Memilih
            </p>
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#D97706]/12 text-[#D97706] dark:bg-[#D97706]/25 dark:text-[#FCD34D]">
              <Clock className="h-4 w-4" />
            </span>
          </div>
          <p className="font-mono-num mt-3 text-2xl font-bold tracking-tight text-[#D97706] sm:text-3xl">
            {notVotedCount}
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Menunggu di bilik suara
          </p>
        </div>

        <div className="animate-fade-up delay-4 card-hover-lift flex items-center justify-between gap-3 rounded-2xl border border-slate-200/90 bg-white p-4 shadow-sm dark:border-slate-700/80 dark:bg-[#162133] sm:p-5">
          <div>
            <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
              Partisipasi
            </p>
            <p className="font-mono-num mt-2 text-2xl font-bold tracking-tight text-[#2F5D7C] dark:text-[#E89B5B] sm:text-3xl">
              {participationPct}%
            </p>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              Tingkat kehadiran
            </p>
          </div>
          <div className="relative h-16 w-16 shrink-0 sm:h-[72px] sm:w-[72px]">
            <svg viewBox="0 0 84 84" className="h-full w-full -rotate-90" aria-hidden="true">
              <circle
                cx="42"
                cy="42"
                r="36"
                fill="none"
                stroke="currentColor"
                strokeWidth="8"
                className="text-slate-100 dark:text-slate-800"
              />
              <circle
                cx="42"
                cy="42"
                r="36"
                fill="none"
                stroke="currentColor"
                strokeWidth="8"
                strokeLinecap="round"
                strokeDasharray={ringCircumference}
                strokeDashoffset={ringOffset}
                className="animate-ring-draw text-[#2F5D7C] dark:text-[#E89B5B]"
              />
            </svg>
          </div>
        </div>
      </section>

      {/* Balanced 12-column Chart + Role Control Grid */}
      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
        <section className="animate-fade-up delay-2 rounded-3xl border border-slate-200/90 bg-white p-5 shadow-sm dark:border-slate-700/80 dark:bg-[#162133] sm:p-6 lg:col-span-8">
          <div className="mb-5 flex flex-wrap items-baseline justify-between gap-2 border-b border-slate-100 pb-4 dark:border-slate-700/70">
            <div>
              <h2 className="text-base font-bold text-[#1E3A52] dark:text-slate-50">
                Perolehan Suara Real-Time
              </h2>
              <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                Diperbarui otomatis setiap kali santri mengonfirmasi pilihan secara anonim.
              </p>
            </div>
            <span className="font-mono-num text-xs font-medium text-slate-500 dark:text-slate-400">
              {candidates.length} kandidat
            </span>
          </div>

          {canSeeChart ? (
            <ResultsChart candidates={candidates} config={config} />
          ) : (
            <div className="flex flex-col items-center justify-center rounded-2xl bg-slate-50 px-6 py-12 text-center dark:bg-slate-900/50">
              <EyeOff className="mb-3 h-7 w-7 text-slate-400" />
              <p className="text-sm font-semibold text-slate-800 dark:text-slate-200">
                Grafik Hasil Sementara Disembunyikan
              </p>
              <p className="mt-1.5 max-w-sm text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                Admin menonaktifkan tampilan hasil suara sementara untuk Panitia selama
                pemilihan berlangsung. Anda tetap dapat memantau kehadiran DPT secara normal.
              </p>
            </div>
          )}
        </section>

        <aside className="animate-fade-up delay-3 flex flex-col gap-5 lg:col-span-4">
          {role === 'admin' && (
            <div className="rounded-3xl border border-slate-200/90 bg-white p-5 shadow-sm dark:border-slate-700/80 dark:bg-[#162133]">
              <h2 className="text-sm font-bold text-[#1E3A52] dark:text-slate-50">
                Kontrol Status Pemilihan
              </h2>
              <p className="mt-1 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                Atur apakah santri dapat mengakses bilik suara saat ini.
              </p>
              <div className="mt-4 flex flex-col gap-2">
                {STATUS_OPTIONS.map((opt) => {
                  const active = config.status === opt.value;
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => onChangeStatus(opt.value)}
                      className={`flex min-h-[44px] items-center justify-between rounded-xl border px-3.5 text-xs font-semibold transition-all ${
                        active
                          ? 'border-[#2F5D7C] bg-gradient-to-r from-[#2F5D7C] to-[#1E3A52] text-white shadow-sm'
                          : 'border-slate-200 bg-slate-50/70 text-slate-700 hover:border-[#2F5D7C]/40 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900/40 dark:text-slate-200 dark:hover:bg-slate-700'
                      }`}
                    >
                      <span>{opt.label}</span>
                      {active && (
                        <span className="rounded bg-white/20 px-2 py-0.5 text-[10px]">
                          Aktif
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {role === 'kepsek' && (
            <div className="rounded-3xl border border-slate-200/90 bg-white p-5 shadow-sm dark:border-slate-700/80 dark:bg-[#162133]">
              <div className="flex items-start gap-3">
                <div
                  className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
                    config.sudahDisahkan
                      ? 'bg-[#16A34A]/15 text-[#16A34A]'
                      : 'bg-[#2F5D7C]/12 text-[#2F5D7C] dark:bg-[#2F5D7C]/30 dark:text-[#7AB0D4]'
                  }`}
                >
                  {config.sudahDisahkan ? (
                    <CheckCircle2 className="h-5 w-5" />
                  ) : (
                    <Lock className="h-5 w-5" />
                  )}
                </div>
                <div>
                  <h2 className="text-sm font-bold text-[#1E3A52] dark:text-slate-50">
                    Pengesahan Hasil Pemilihan
                  </h2>
                  <p className="mt-1 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                    {config.sudahDisahkan
                      ? `Telah disahkan oleh ${config.disahkanOleh || 'Kepala Sekolah'} pada ${formatDateTimeId(config.tanggalPengesahan)}.`
                      : config.status === 'ditutup'
                        ? 'Pemilihan telah ditutup. Anda dapat mengesahkan hasil resmi sekarang.'
                        : 'Tombol pengesahan aktif setelah Admin menutup status pemilihan.'}
                  </p>
                </div>
              </div>

              {!config.sudahDisahkan && (
                <button
                  type="button"
                  disabled={config.status !== 'ditutup'}
                  onClick={onRatifyElection}
                  className="mt-4 flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-[#16A34A] px-4 text-xs font-semibold text-white transition-colors hover:bg-[#15803D] disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-500 dark:disabled:bg-slate-700 dark:disabled:text-slate-400"
                >
                  <CheckCircle2 className="h-4 w-4" />
                  <span>Sahkan & Umumkan Hasil</span>
                </button>
              )}

              <button
                type="button"
                onClick={onPrintReport}
                className="mt-2.5 flex min-h-[42px] w-full items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-4 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-600 dark:bg-slate-700/60 dark:text-slate-100 dark:hover:bg-slate-700"
              >
                <Printer className="h-4 w-4" />
                <span>Cetak Berita Acara</span>
              </button>
            </div>
          )}

          {/* Privacy info card with soft tinted surface */}
          <div className="rounded-3xl border border-[#2F5D7C]/20 bg-gradient-to-br from-[#2F5D7C]/8 to-[#E89B5B]/8 p-5 dark:border-slate-700/80 dark:from-[#1E3A52]/70 dark:to-[#162133]">
            <div className="flex items-start gap-3">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#2F5D7C] text-white shadow-sm">
                <ShieldCheck className="h-4 w-4" />
              </span>
              <div className="space-y-1.5">
                <h2 className="text-sm font-bold text-[#1E3A52] dark:text-slate-50">
                  Jaminan Kerahasiaan Suara
                </h2>
                <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                  Data DPT hanya menyimpan status kehadiran dan waktu memilih. Identitas santri
                  terpisah sepenuhnya dari perolehan suara kandidat.
                </p>
                <p className="font-mono-num pt-1 text-[11px] text-slate-500 dark:text-slate-400">
                  Diperbarui: {formatDateTimeId(state.updatedAt)}
                </p>
              </div>
            </div>
          </div>

          {totalVotes !== votedCount && (
            <div className="rounded-2xl border border-[#D97706]/30 bg-[#D97706]/10 p-4 text-xs leading-relaxed text-[#92400E] dark:border-[#D97706]/40 dark:bg-[#D97706]/15 dark:text-[#FCD34D]">
              <strong>Catatan Audit:</strong> Total suara kandidat ({totalVotes}) berbeda dengan
              jumlah DPT sudah memilih ({votedCount}) karena perubahan/penghapusan data DPT atau
              kandidat.
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}
