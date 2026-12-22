import { Award } from 'lucide-react';
import { Candidate, ElectionConfig } from '../types/evoting';
import { formatOrderNumber } from '../utils/storage';
import { CandidateAvatar } from './CandidateAvatar';

interface ResultsChartProps {
  candidates: Candidate[];
  config: ElectionConfig;
}

const BAR_GRADIENTS = [
  'linear-gradient(90deg, #2F5D7C 0%, #3E7AA1 100%)',
  'linear-gradient(90deg, #D68443 0%, #E89B5B 100%)',
  'linear-gradient(90deg, #2C6B6F 0%, #3B8C91 100%)',
  'linear-gradient(90deg, #1E3A52 0%, #2F5D7C 100%)',
];

export function ResultsChart({ candidates, config }: ResultsChartProps) {
  const sorted = [...candidates].sort((a, b) => a.nomorUrut - b.nomorUrut);
  const totalVotes = sorted.reduce((sum, c) => sum + c.suara, 0);
  const maxVotes = sorted.reduce((m, c) => Math.max(m, c.suara), 0);
  const leaders =
    totalVotes > 0 ? sorted.filter((c) => c.suara === maxVotes) : [];
  const isTied = leaders.length > 1;

  if (sorted.length === 0) {
    return (
      <div className="py-10 text-center text-sm text-slate-500 dark:text-slate-400">
        Belum ada kandidat yang terdaftar untuk ditampilkan pada grafik hasil.
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {sorted.map((candidate, index) => {
        const pct = totalVotes > 0 ? (candidate.suara / totalVotes) * 100 : 0;
        const isLeader = totalVotes > 0 && candidate.suara === maxVotes;
        const barBg =
          isLeader && config.sudahDisahkan
            ? 'linear-gradient(90deg, #15803D 0%, #16A34A 100%)'
            : BAR_GRADIENTS[index % BAR_GRADIENTS.length];

        return (
          <div
            key={candidate.id}
            className={`rounded-2xl border p-3.5 transition-colors sm:p-4 ${
              isLeader
                ? 'border-[#2F5D7C]/25 bg-slate-50/90 dark:border-[#E89B5B]/30 dark:bg-slate-900/55'
                : 'border-transparent bg-slate-50/50 dark:bg-slate-900/30'
            }`}
          >
            <div className="mb-2.5 flex items-center justify-between gap-3">
              <div className="flex min-w-0 items-center gap-3">
                <div
                  className={`rounded-xl p-0.5 ${
                    isLeader
                      ? 'ring-2 ring-[#E89B5B]'
                      : 'ring-1 ring-slate-200 dark:ring-slate-700'
                  }`}
                >
                  <CandidateAvatar
                    name={candidate.nama}
                    avatarUrl={candidate.avatarUrl}
                    size="sm"
                  />
                </div>
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                    <span className="font-mono-num text-xs font-bold text-[#2F5D7C] dark:text-[#E89B5B]">
                      {formatOrderNumber(candidate.nomorUrut)}
                    </span>
                    <span className="truncate text-sm font-bold text-slate-900 dark:text-slate-50">
                      {candidate.nama}
                    </span>
                    {isLeader && (
                      <span
                        className={`inline-flex items-center gap-1 text-[11px] font-semibold whitespace-nowrap ${
                          config.sudahDisahkan
                            ? 'text-[#16A34A]'
                            : isTied
                              ? 'text-[#D97706]'
                              : 'text-[#2F5D7C] dark:text-[#E89B5B]'
                        }`}
                      >
                        <Award className="h-3.5 w-3.5" />
                        {config.sudahDisahkan
                          ? isTied
                            ? 'Hasil Seri Sah'
                            : 'Pemenang Sah'
                          : isTied
                            ? 'Seri Sementara'
                            : 'Unggul Sementara'}
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {candidate.kelas}
                  </p>
                </div>
              </div>

              <div className="shrink-0 text-right">
                <p className="font-mono-num text-lg font-bold leading-none text-[#1E3A52] dark:text-slate-50">
                  {pct.toFixed(1)}%
                </p>
                <p className="mt-1 font-mono-num text-xs text-slate-500 dark:text-slate-400">
                  {candidate.suara} suara
                </p>
              </div>
            </div>

            <div
              className="h-4 w-full overflow-hidden rounded-full bg-slate-200/80 dark:bg-slate-800"
              role="progressbar"
              aria-valuenow={Math.round(pct)}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-label={`Perolehan suara ${candidate.nama}`}
            >
              <div
                className={`bar-animate relative h-full overflow-hidden rounded-full ${
                  isLeader ? 'bar-sheen' : ''
                }`}
                style={{
                  width: `${Math.max(pct, candidate.suara > 0 ? 4 : 0)}%`,
                  background: barBg,
                }}
              />
            </div>
          </div>
        );
      })}

      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-200/80 pt-3.5 text-xs text-slate-500 dark:border-slate-700 dark:text-slate-400">
        <span>Total akumulasi suara sah masuk</span>
        <span className="font-mono-num font-bold text-[#1E3A52] dark:text-slate-100">
          {totalVotes} suara
        </span>
      </div>
    </div>
  );
}
