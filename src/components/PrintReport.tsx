import { TPQ_EMBLEM_URL } from '../data/seed';
import { ElectionState } from '../types/evoting';
import {
  formatDateOnlyId,
  formatDateTimeId,
  formatOrderNumber,
  getStatusLabel,
} from '../utils/storage';

interface PrintReportProps {
  state: ElectionState;
}

export function PrintReport({ state }: PrintReportProps) {
  const { config, candidates, voters } = state;
  const sortedCandidates = [...candidates].sort((a, b) => a.nomorUrut - b.nomorUrut);
  const totalDpt = voters.length;
  const votedCount = voters.filter((v) => v.sudahMemilih).length;
  const notVotedCount = Math.max(0, totalDpt - votedCount);
  const participationPct =
    totalDpt > 0 ? ((votedCount / totalDpt) * 100).toFixed(1) : '0.0';
  const totalVotes = sortedCandidates.reduce((sum, c) => sum + c.suara, 0);
  const maxVotes = sortedCandidates.reduce((m, c) => Math.max(m, c.suara), 0);
  const leaders =
    totalVotes > 0 ? sortedCandidates.filter((c) => c.suara === maxVotes) : [];

  return (
    <div className="print-only bg-white p-2 text-slate-900">
      {/* Letterhead */}
      <header className="flex items-center gap-4 border-b-2 border-slate-900 pb-4">
        <img
          src={TPQ_EMBLEM_URL}
          alt="Lambang TPQ Ulul Albab"
          className="h-16 w-16 shrink-0 object-contain"
        />
        <div className="flex-1 text-center">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-700">
            {config.institusi}
          </p>
          <h1 className="mt-0.5 text-xl font-bold uppercase tracking-tight text-slate-900">
            TPQ Ulul Albab
          </h1>
          <p className="text-xs text-slate-600">{config.lokasi}</p>
        </div>
        <div className="h-16 w-16 shrink-0" aria-hidden="true" />
      </header>

      <div className="my-5 text-center">
        <h2 className="text-base font-bold uppercase tracking-wide underline underline-offset-4">
          Berita Acara Hasil Pemilihan
        </h2>
        <p className="mt-1.5 text-sm font-semibold">{config.judul}</p>
        <p className="mt-0.5 text-xs text-slate-600">
          Status: {getStatusLabel(config.status)} · Pengesahan:{' '}
          {config.sudahDisahkan
            ? `Disahkan (${formatDateTimeId(config.tanggalPengesahan)})`
            : 'Belum Disahkan'}
        </p>
      </div>

      {/* Participation Summary Table */}
      <section className="print-break-avoid mb-5">
        <h3 className="mb-2 text-xs font-bold uppercase tracking-wide text-slate-800">
          I. Ringkasan Partisipasi Pemilih
        </h3>
        <table className="w-full border-collapse border border-slate-400 text-xs">
          <tbody>
            <tr>
              <td className="border border-slate-400 px-3 py-1.5 font-medium">
                Total Daftar Pemilih Tetap (DPT)
              </td>
              <td className="border border-slate-400 px-3 py-1.5 text-right font-mono">
                {totalDpt} santri
              </td>
              <td className="border border-slate-400 px-3 py-1.5 font-medium">
                Persentase Partisipasi
              </td>
              <td className="border border-slate-400 px-3 py-1.5 text-right font-mono font-semibold">
                {participationPct}%
              </td>
            </tr>
            <tr>
              <td className="border border-slate-400 px-3 py-1.5 font-medium">
                Sudah Menggunakan Hak Suara
              </td>
              <td className="border border-slate-400 px-3 py-1.5 text-right font-mono">
                {votedCount} santri
              </td>
              <td className="border border-slate-400 px-3 py-1.5 font-medium">
                Belum Memilih
              </td>
              <td className="border border-slate-400 px-3 py-1.5 text-right font-mono">
                {notVotedCount} santri
              </td>
            </tr>
            <tr>
              <td className="border border-slate-400 px-3 py-1.5 font-medium">
                Total Suara Sah Masuk
              </td>
              <td className="border border-slate-400 px-3 py-1.5 text-right font-mono font-semibold">
                {totalVotes} suara
              </td>
              <td className="border border-slate-400 px-3 py-1.5 font-medium">
                Suara Terbanyak
              </td>
              <td className="border border-slate-400 px-3 py-1.5 text-right font-semibold">
                {leaders.length === 0
                  ? '—'
                  : leaders.length > 1
                    ? `Seri (${leaders.map((l) => `No. ${formatOrderNumber(l.nomorUrut)}`).join(', ')})`
                    : `No. ${formatOrderNumber(leaders[0].nomorUrut)} — ${leaders[0].nama}`}
              </td>
            </tr>
          </tbody>
        </table>
      </section>

      {/* Vote Tally Table */}
      <section className="print-break-avoid mb-5">
        <h3 className="mb-2 text-xs font-bold uppercase tracking-wide text-slate-800">
          II. Rekapitulasi Perolehan Suara Kandidat
        </h3>
        <table className="w-full border-collapse border border-slate-400 text-xs">
          <thead>
            <tr className="bg-slate-100">
              <th className="w-20 border border-slate-400 px-3 py-2 text-center">No. Urut</th>
              <th className="border border-slate-400 px-3 py-2 text-left">Nama Kandidat</th>
              <th className="border border-slate-400 px-3 py-2 text-left">Kelas</th>
              <th className="w-24 border border-slate-400 px-3 py-2 text-right">Suara</th>
              <th className="w-24 border border-slate-400 px-3 py-2 text-right">Persentase</th>
            </tr>
          </thead>
          <tbody>
            {sortedCandidates.map((c) => {
              const pct = totalVotes > 0 ? ((c.suara / totalVotes) * 100).toFixed(1) : '0.0';
              return (
                <tr key={c.id}>
                  <td className="border border-slate-400 px-3 py-2 text-center font-mono font-semibold">
                    {formatOrderNumber(c.nomorUrut)}
                  </td>
                  <td className="border border-slate-400 px-3 py-2 font-semibold">{c.nama}</td>
                  <td className="border border-slate-400 px-3 py-2">{c.kelas}</td>
                  <td className="border border-slate-400 px-3 py-2 text-right font-mono">
                    {c.suara}
                  </td>
                  <td className="border border-slate-400 px-3 py-2 text-right font-mono">
                    {pct}%
                  </td>
                </tr>
              );
            })}
            <tr className="bg-slate-50 font-semibold">
              <td colSpan={3} className="border border-slate-400 px-3 py-2 text-right">
                Total Suara Sah
              </td>
              <td className="border border-slate-400 px-3 py-2 text-right font-mono">
                {totalVotes}
              </td>
              <td className="border border-slate-400 px-3 py-2 text-right font-mono">
                {totalVotes > 0 ? '100.0%' : '0.0%'}
              </td>
            </tr>
          </tbody>
        </table>
      </section>

      {/* Voter Attendance List (NO vote choices!) */}
      <section className="mb-6">
        <h3 className="mb-2 text-xs font-bold uppercase tracking-wide text-slate-800">
          III. Daftar Hadir Pemilih Tetap (Tanpa Pilihan Kandidat)
        </h3>
        <table className="w-full border-collapse border border-slate-400 text-[11px]">
          <thead>
            <tr className="bg-slate-100">
              <th className="w-10 border border-slate-400 px-2 py-1.5 text-center">No</th>
              <th className="w-24 border border-slate-400 px-2 py-1.5 text-left">Token / NIS</th>
              <th className="border border-slate-400 px-2 py-1.5 text-left">Nama Santri</th>
              <th className="border border-slate-400 px-2 py-1.5 text-left">Kelas</th>
              <th className="w-28 border border-slate-400 px-2 py-1.5 text-center">Status</th>
              <th className="w-36 border border-slate-400 px-2 py-1.5 text-left">Waktu Memilih</th>
            </tr>
          </thead>
          <tbody>
            {voters.map((v, idx) => (
              <tr key={v.id} className="print-break-avoid">
                <td className="border border-slate-400 px-2 py-1 text-center font-mono">
                  {idx + 1}
                </td>
                <td className="border border-slate-400 px-2 py-1 font-mono">{v.nis}</td>
                <td className="border border-slate-400 px-2 py-1">{v.nama}</td>
                <td className="border border-slate-400 px-2 py-1">{v.kelas}</td>
                <td className="border border-slate-400 px-2 py-1 text-center">
                  {v.sudahMemilih ? 'Sudah Memilih' : 'Belum Memilih'}
                </td>
                <td className="border border-slate-400 px-2 py-1 font-mono text-[10px]">
                  {v.sudahMemilih ? formatDateTimeId(v.waktuMemilih) : '—'}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      {/* Signature block */}
      <section className="print-break-avoid mt-8 grid grid-cols-2 gap-10 text-center text-xs">
        <div>
          <p className="text-slate-600">Mengetahui,</p>
          <p className="mt-0.5 font-semibold">Kepala TPQ Ulul Albab</p>
          <div className="h-16" />
          <p className="font-semibold underline underline-offset-4">
            {config.disahkanOleh || 'KH. Hendra Gunawan, S.Pd.I'}
          </p>
        </div>
        <div>
          <p className="text-slate-600">
            Cileungsi, {formatDateOnlyId(config.tanggalPengesahan)}
          </p>
          <p className="mt-0.5 font-semibold">Ketua Panitia Pemilihan</p>
          <div className="h-16" />
          <p className="font-semibold underline underline-offset-4">
            Ustadzah Siti Rahma
          </p>
        </div>
      </section>

      <footer className="mt-6 border-t border-slate-300 pt-2 text-[10px] text-slate-500">
        Dicetak dari Sistem E-Voting Santri TPQ Ulul Albab pada{' '}
        {formatDateTimeId(new Date().toISOString())}. Sesuai asas langsung, umum, bebas, dan
        rahasia, dokumen ini tidak memuat keterkaitan antara identitas pemilih dan pilihan suara.
      </footer>
    </div>
  );
}
