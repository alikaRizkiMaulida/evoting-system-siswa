import React, { useState } from 'react';
import { RotateCcw, Save, Trash2 } from 'lucide-react';
import { ElectionConfig, ElectionStatus } from '../types/evoting';
import { Modal } from './Modal';

interface SettingsTabProps {
  config: ElectionConfig;
  onUpdateConfig: (partial: Partial<ElectionConfig>) => void;
  onResetVotes: () => void;
  onResetDummyData: () => void;
}

export function SettingsTab({
  config,
  onUpdateConfig,
  onResetVotes,
  onResetDummyData,
}: SettingsTabProps) {
  const [judul, setJudul] = useState(config.judul);
  const [periode, setPeriode] = useState(config.periode);
  const [status, setStatus] = useState<ElectionStatus>(config.status);
  const [tampilkanHasilKePanitia, setTampilkanHasilKePanitia] = useState(
    config.tampilkanHasilKePanitia
  );

  const [confirmAction, setConfirmAction] = useState<'votes' | 'dummy' | null>(null);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!judul.trim()) return;
    onUpdateConfig({
      judul: judul.trim(),
      periode: periode.trim() || config.periode,
      status,
      tampilkanHasilKePanitia,
      // Reset pengesahan jika pemilihan dibuka kembali
      ...(status !== 'ditutup'
        ? { sudahDisahkan: false, tanggalPengesahan: null, disahkanOleh: null }
        : {}),
    });
  };

  return (
    <div className="animate-fade-up space-y-6">
      <div>
        <h1 className="text-xl font-bold tracking-tight text-[#1E3A52] dark:text-slate-50 sm:text-2xl">
          Pengaturan Pemilihan
        </h1>
        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
          Kelola judul acara, status bilik suara, hak pantau panitia, serta reset simulasi data.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <form
          onSubmit={handleSave}
          className="space-y-5 rounded-3xl border border-slate-200/90 bg-white p-5 shadow-sm dark:border-slate-700/80 dark:bg-[#162133] sm:p-6 lg:col-span-7"
        >
          <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-50">
            Identitas & Status Pemilihan
          </h2>

          <div>
            <label
              htmlFor="cfg-judul"
              className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-200"
            >
              Judul Pemilihan
            </label>
            <input
              id="cfg-judul"
              type="text"
              value={judul}
              onChange={(e) => setJudul(e.target.value)}
              className="h-10 w-full rounded-xl border border-slate-300 bg-white px-3 text-sm text-slate-900 dark:border-slate-600 dark:bg-slate-900/60 dark:text-slate-100"
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="cfg-periode"
                className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-200"
              >
                Periode
              </label>
              <input
                id="cfg-periode"
                type="text"
                value={periode}
                onChange={(e) => setPeriode(e.target.value)}
                className="h-10 w-full rounded-xl border border-slate-300 bg-white px-3 text-sm text-slate-900 dark:border-slate-600 dark:bg-slate-900/60 dark:text-slate-100"
              />
            </div>

            <div>
              <label
                htmlFor="cfg-status"
                className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-200"
              >
                Status Pemilihan
              </label>
              <select
                id="cfg-status"
                value={status}
                onChange={(e) => setStatus(e.target.value as ElectionStatus)}
                className="h-10 w-full rounded-xl border border-slate-300 bg-white px-3 text-sm text-slate-900 dark:border-slate-600 dark:bg-slate-900/60 dark:text-slate-100"
              >
                <option value="belum_dibuka">Belum Dibuka</option>
                <option value="berlangsung">Berlangsung</option>
                <option value="ditutup">Ditutup</option>
              </select>
            </div>
          </div>

          <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 dark:border-slate-700 dark:bg-slate-900/40">
            <input
              type="checkbox"
              checked={tampilkanHasilKePanitia}
              onChange={(e) => setTampilkanHasilKePanitia(e.target.checked)}
              className="mt-0.5 h-4 w-4 rounded accent-[#2F5D7C]"
            />
            <div>
              <span className="block text-xs font-semibold text-slate-900 dark:text-slate-100">
                Tampilkan grafik hasil real-time kepada Panitia
              </span>
              <span className="mt-0.5 block text-xs text-slate-500 dark:text-slate-400">
                Jika dimatikan, Panitia hanya dapat melihat daftar hadir DPT dan verifikasi token.
              </span>
            </div>
          </label>

          <button
            type="submit"
            className="inline-flex min-h-[42px] items-center justify-center gap-2 rounded-xl bg-[#2F5D7C] px-5 text-xs font-semibold text-white transition-colors hover:bg-[#1E3A52]"
          >
            <Save className="h-4 w-4" />
            <span>Simpan Pengaturan</span>
          </button>
        </form>

        <section className="space-y-4 lg:col-span-5">
          <div className="rounded-3xl border border-slate-200/90 bg-white p-5 shadow-sm dark:border-slate-700/80 dark:bg-[#162133]">
            <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-50">
              Reset Hasil Suara
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
              Mengembalikan seluruh perolehan suara kandidat ke angka 0 dan mengubah seluruh DPT
              menjadi Belum Memilih tanpa menghapus daftar nama.
            </p>
            <button
              type="button"
              onClick={() => setConfirmAction('votes')}
              className="mt-4 inline-flex min-h-[40px] items-center gap-2 rounded-xl border border-[#D97706]/40 bg-[#D97706]/10 px-4 text-xs font-semibold text-[#92400E] hover:bg-[#D97706]/20 dark:text-[#FCD34D]"
            >
              <Trash2 className="h-4 w-4" />
              <span>Reset Semua Suara</span>
            </button>
          </div>

          <div className="rounded-3xl border border-slate-200/90 bg-white p-5 shadow-sm dark:border-slate-700/80 dark:bg-[#162133]">
            <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-50">
              Reset Data Dummy Awal
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
              Memulihkan 3 kandidat awal, 8 data DPT contoh (UA-001 s.d. UA-008), serta judul
              pemilihan default TPQ Ulul Albab.
            </p>
            <button
              type="button"
              onClick={() => setConfirmAction('dummy')}
              className="mt-4 inline-flex min-h-[40px] items-center gap-2 rounded-xl border border-[#DC2626]/35 bg-[#DC2626]/8 px-4 text-xs font-semibold text-[#B91C1C] hover:bg-[#DC2626]/15 dark:text-[#FCA5A5]"
            >
              <RotateCcw className="h-4 w-4" />
              <span>Reset Data Dummy</span>
            </button>
          </div>
        </section>
      </div>

      <Modal
        open={confirmAction !== null}
        onClose={() => setConfirmAction(null)}
        title={
          confirmAction === 'votes'
            ? 'Konfirmasi Reset Hasil Suara'
            : 'Konfirmasi Reset Data Dummy'
        }
        maxWidth="sm"
        footer={
          <>
            <button
              type="button"
              onClick={() => setConfirmAction(null)}
              className="min-h-[40px] rounded-xl border border-slate-300 bg-white px-4 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-600 dark:bg-slate-700 dark:text-slate-100"
            >
              Batal
            </button>
            <button
              type="button"
              onClick={() => {
                if (confirmAction === 'votes') {
                  onResetVotes();
                } else if (confirmAction === 'dummy') {
                  onResetDummyData();
                }
                setConfirmAction(null);
              }}
              className="min-h-[40px] rounded-xl bg-[#DC2626] px-4 text-xs font-semibold text-white hover:bg-[#B91C1C]"
            >
              Ya, Lanjutkan
            </button>
          </>
        }
      >
        <p className="text-sm leading-relaxed text-slate-700 dark:text-slate-300">
          {confirmAction === 'votes'
            ? 'Semua suara yang sudah masuk akan dinolkan dan status seluruh pemilih kembali menjadi Belum Memilih. Tindakan ini tidak dapat dibatalkan.'
            : 'Seluruh perubahan kandidat, DPT, dan hasil suara lokal akan dikembalikan ke data dummy bawaan TPQ Ulul Albab.'}
        </p>
      </Modal>
    </div>
  );
}
