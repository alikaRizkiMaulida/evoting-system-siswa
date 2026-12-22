import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  Clock,
  Download,
  Plus,
  Search,
  ShieldCheck,
  Trash2,
} from 'lucide-react';
import { UserRole, Voter } from '../types/evoting';
import { formatDateTimeId, suggestNextNis } from '../utils/storage';
import { Modal } from './Modal';

interface VotersTabProps {
  voters: Voter[];
  role: UserRole;
  onAddVoter: (data: { nis: string; nama: string; kelas: string }) => void;
  onDeleteVoter: (id: string) => void;
  onExportCsv: () => void;
}

type StatusFilter = 'semua' | 'sudah' | 'belum';

export function VotersTab({
  voters,
  role,
  onAddVoter,
  onDeleteVoter,
  onExportCsv,
}: VotersTabProps) {
  const isAdmin = role === 'admin';
  const canVerifyToken = role === 'panitia' || role === 'admin';

  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<StatusFilter>('semua');
  const [verifyInput, setVerifyInput] = useState('');
  const [verifiedVoter, setVerifiedVoter] = useState<Voter | 'not_found' | null>(null);

  const [addOpen, setAddOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<Voter | null>(null);
  const [formError, setFormError] = useState('');
  const [newNis, setNewNis] = useState('');
  const [newNama, setNewNama] = useState('');
  const [newKelas, setNewKelas] = useState('');

  const counts = useMemo(() => {
    const sudah = voters.filter((v) => v.sudahMemilih).length;
    return {
      semua: voters.length,
      sudah,
      belum: voters.length - sudah,
    };
  }, [voters]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return voters.filter((v) => {
      if (filter === 'sudah' && !v.sudahMemilih) return false;
      if (filter === 'belum' && v.sudahMemilih) return false;
      if (!q) return true;
      return (
        v.nis.toLowerCase().includes(q) ||
        v.nama.toLowerCase().includes(q) ||
        v.kelas.toLowerCase().includes(q)
      );
    });
  }, [voters, query, filter]);

  const handleVerify = (e: React.FormEvent) => {
    e.preventDefault();
    const code = verifyInput.trim().toUpperCase();
    if (!code) {
      setVerifiedVoter(null);
      return;
    }
    const found = voters.find((v) => v.nis.toUpperCase() === code);
    setVerifiedVoter(found || 'not_found');
  };

  const openAddModal = () => {
    setFormError('');
    setNewNis(suggestNextNis(voters.map((v) => v.nis)));
    setNewNama('');
    setNewKelas("Iqro' 5");
    setAddOpen(true);
  };

  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');
    const nisClean = newNis.trim().toUpperCase();
    if (!nisClean || !newNama.trim() || !newKelas.trim()) {
      setFormError('Token/NIS, nama santri, dan kelas wajib diisi.');
      return;
    }
    if (voters.some((v) => v.nis.toUpperCase() === nisClean)) {
      setFormError(`Token / NIS "${nisClean}" sudah terdaftar di DPT.`);
      return;
    }
    onAddVoter({
      nis: nisClean,
      nama: newNama.trim(),
      kelas: newKelas.trim(),
    });
    setAddOpen(false);
  };

  return (
    <div className="animate-fade-up space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-[#1E3A52] dark:text-slate-50 sm:text-2xl">
            Daftar Pemilih Tetap (DPT)
          </h1>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Menampilkan status kehadiran pemilih tanpa menampilkan pilihan kandidat demi kerahasiaan suara.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onExportCsv}
            className="inline-flex min-h-[40px] items-center gap-2 rounded-xl border border-slate-300 bg-white px-3.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700 whitespace-nowrap"
          >
            <Download className="h-3.5 w-3.5" />
            <span>Ekspor CSV</span>
          </button>
          {isAdmin && (
            <button
              type="button"
              onClick={openAddModal}
              className="inline-flex min-h-[40px] items-center gap-2 rounded-xl bg-[#2F5D7C] px-3.5 text-xs font-semibold text-white hover:bg-[#1E3A52] whitespace-nowrap"
            >
              <Plus className="h-4 w-4" />
              <span>Tambah Pemilih</span>
            </button>
          )}
        </div>
      </div>

      {/* Token Verification Helper (Panitia & Admin) */}
      {canVerifyToken && (
        <section className="rounded-3xl border border-[#2F5D7C]/20 bg-gradient-to-br from-white via-white to-[#2F5D7C]/5 p-5 shadow-sm dark:border-slate-700/80 dark:from-[#162133] dark:via-[#162133] dark:to-[#1E3A52]/50">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex items-start gap-2.5">
              <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-[#2F5D7C] dark:text-[#7AB0D4]" />
              <div>
                <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-50">
                  Verifikasi Token Pemilih
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Cek kelayakan token/NIS santri di bilik suara tanpa melihat pilihan kandidat.
                </p>
              </div>
            </div>

            <form onSubmit={handleVerify} className="flex w-full gap-2 lg:max-w-sm">
              <input
                type="text"
                placeholder="Masukkan Token (mis. UA-006)"
                value={verifyInput}
                onChange={(e) => {
                  setVerifyInput(e.target.value);
                  if (!e.target.value.trim()) setVerifiedVoter(null);
                }}
                className="font-mono-num h-10 flex-1 rounded-xl border border-slate-300 bg-white px-3 text-xs uppercase text-slate-900 placeholder:normal-case placeholder:text-slate-400 dark:border-slate-600 dark:bg-slate-900/60 dark:text-slate-100"
              />
              <button
                type="submit"
                className="h-10 shrink-0 rounded-xl bg-[#2F5D7C] px-4 text-xs font-semibold text-white hover:bg-[#1E3A52] whitespace-nowrap"
              >
                Cek Token
              </button>
            </form>
          </div>

          {verifiedVoter && (
            <div className="mt-3.5 rounded-xl bg-slate-50 px-4 py-3 text-xs dark:bg-slate-900/60">
              {verifiedVoter === 'not_found' ? (
                <p className="font-medium text-[#DC2626] dark:text-[#FCA5A5]">
                  Token &ldquo;{verifyInput.trim().toUpperCase()}&rdquo; tidak ditemukan pada DPT.
                </p>
              ) : (
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <span className="font-mono-num font-semibold text-slate-900 dark:text-slate-100">
                      {verifiedVoter.nis}
                    </span>
                    <span className="mx-2 text-slate-400">·</span>
                    <span className="font-semibold text-slate-900 dark:text-slate-100">
                      {verifiedVoter.nama}
                    </span>
                    <span className="mx-2 text-slate-400">·</span>
                    <span className="text-slate-600 dark:text-slate-300">
                      {verifiedVoter.kelas}
                    </span>
                  </div>
                  <div
                    className={`inline-flex items-center gap-1.5 font-semibold ${
                      verifiedVoter.sudahMemilih
                        ? 'text-[#16A34A]'
                        : 'text-[#D97706]'
                    }`}
                  >
                    {verifiedVoter.sudahMemilih ? (
                      <>
                        <CheckCircle2 className="h-4 w-4" />
                        <span>Sudah Memilih ({formatDateTimeId(verifiedVoter.waktuMemilih)})</span>
                      </>
                    ) : (
                      <>
                        <Clock className="h-4 w-4" />
                        <span>Belum Memilih — Token Sah & Aktif</span>
                      </>
                    )}
                  </div>
                </div>
              )}
            </div>
          )}
        </section>
      )}

      {/* Search & Filter Toolbar */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full sm:max-w-xs">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            placeholder="Cari nama, NIS, atau kelas..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="h-10 w-full rounded-xl border border-slate-300 bg-white pl-9 pr-3 text-xs text-slate-900 placeholder:text-slate-400 focus:border-[#2F5D7C] dark:border-slate-600 dark:bg-slate-800 dark:text-slate-100 dark:placeholder:text-slate-500"
          />
        </div>

        <div
          role="group"
          aria-label="Filter status memilih"
          className="inline-flex w-full items-center gap-1 rounded-xl bg-slate-100 p-1 dark:bg-slate-800 sm:w-auto"
        >
          {(
            [
              { key: 'semua', label: `Semua (${counts.semua})` },
              { key: 'sudah', label: `Sudah (${counts.sudah})` },
              { key: 'belum', label: `Belum (${counts.belum})` },
            ] as { key: StatusFilter; label: string }[]
          ).map((item) => (
            <button
              key={item.key}
              type="button"
              onClick={() => setFilter(item.key)}
              className={`min-h-[34px] flex-1 rounded-lg px-3 text-xs font-semibold transition-colors whitespace-nowrap sm:flex-none ${
                filter === item.key
                  ? 'bg-white text-[#1E3A52] shadow-sm dark:bg-slate-700 dark:text-slate-50'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      {/* DPT Data Table */}
      <div className="overflow-hidden rounded-3xl border border-slate-200/90 bg-white shadow-sm dark:border-slate-700/80 dark:bg-[#162133]">
        {filtered.length === 0 ? (
          <div className="p-10 text-center text-sm text-slate-500 dark:text-slate-400">
            Tidak ada data pemilih yang cocok dengan pencarian atau filter.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[600px] border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/80 text-xs font-semibold text-slate-600 dark:border-slate-700 dark:bg-slate-900/50 dark:text-slate-300">
                  <th className="px-4 py-3">Token / NIS</th>
                  <th className="px-4 py-3">Nama Santri</th>
                  <th className="px-4 py-3">Kelas</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Waktu Memilih</th>
                  {isAdmin && <th className="px-4 py-3 text-right">Aksi</th>}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-700/70">
                {filtered.map((voter) => (
                  <tr
                    key={voter.id}
                    className="transition-colors hover:bg-slate-50/70 dark:hover:bg-slate-700/30"
                  >
                    <td className="font-mono-num px-4 py-3 text-xs font-semibold text-[#2F5D7C] dark:text-[#E89B5B]">
                      {voter.nis}
                    </td>
                    <td className="px-4 py-3 font-medium text-slate-900 dark:text-slate-100">
                      {voter.nama}
                    </td>
                    <td className="px-4 py-3 text-xs text-slate-600 dark:text-slate-300">
                      {voter.kelas}
                    </td>
                    <td className="px-4 py-3 text-xs font-semibold whitespace-nowrap">
                      <span
                        className={
                          voter.sudahMemilih
                            ? 'text-[#16A34A]'
                            : 'text-[#D97706]'
                        }
                      >
                        {voter.sudahMemilih ? 'Sudah Memilih' : 'Belum Memilih'}
                      </span>
                    </td>
                    <td className="font-mono-num px-4 py-3 text-xs text-slate-500 dark:text-slate-400 whitespace-nowrap">
                      {voter.sudahMemilih ? formatDateTimeId(voter.waktuMemilih) : '—'}
                    </td>
                    {isAdmin && (
                      <td className="px-4 py-3 text-right">
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(voter)}
                          aria-label={`Hapus pemilih ${voter.nama}`}
                          className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-[#DC2626]/10 hover:text-[#DC2626]"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Add Voter Modal (Admin) */}
      <Modal
        open={addOpen && isAdmin}
        onClose={() => setAddOpen(false)}
        title="Tambah Pemilih Baru (DPT)"
        subtitle="Token / NIS digunakan santri untuk masuk ke bilik suara."
        maxWidth="md"
        footer={
          <>
            <button
              type="button"
              onClick={() => setAddOpen(false)}
              className="min-h-[40px] rounded-xl border border-slate-300 bg-white px-4 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-600 dark:bg-slate-700 dark:text-slate-100"
            >
              Batal
            </button>
            <button
              type="submit"
              form="add-voter-form"
              className="min-h-[40px] rounded-xl bg-[#2F5D7C] px-4 text-xs font-semibold text-white hover:bg-[#1E3A52]"
            >
              Tambahkan ke DPT
            </button>
          </>
        }
      >
        <form id="add-voter-form" onSubmit={handleAddSubmit} className="space-y-4">
          {formError && (
            <div className="rounded-xl border border-[#DC2626]/25 bg-[#DC2626]/8 px-3.5 py-2.5 text-xs font-medium text-[#B91C1C] dark:text-[#FCA5A5]">
              {formError}
            </div>
          )}

          <div>
            <label
              htmlFor="voter-nis"
              className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-200"
            >
              Token / NIS Santri
            </label>
            <input
              id="voter-nis"
              type="text"
              value={newNis}
              onChange={(e) => setNewNis(e.target.value)}
              className="font-mono-num h-10 w-full rounded-xl border border-slate-300 bg-white px-3 text-sm uppercase text-slate-900 dark:border-slate-600 dark:bg-slate-900/60 dark:text-slate-100"
            />
          </div>

          <div>
            <label
              htmlFor="voter-name"
              className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-200"
            >
              Nama Lengkap Santri
            </label>
            <input
              id="voter-name"
              type="text"
              placeholder="Contoh: Bilal Al-Hafizh"
              value={newNama}
              onChange={(e) => setNewNama(e.target.value)}
              className="h-10 w-full rounded-xl border border-slate-300 bg-white px-3 text-sm text-slate-900 dark:border-slate-600 dark:bg-slate-900/60 dark:text-slate-100"
            />
          </div>

          <div>
            <label
              htmlFor="voter-class"
              className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-200"
            >
              Kelas
            </label>
            <input
              id="voter-class"
              type="text"
              placeholder="Contoh: Iqro' 6 atau Kelas Tahfidz"
              value={newKelas}
              onChange={(e) => setNewKelas(e.target.value)}
              className="h-10 w-full rounded-xl border border-slate-300 bg-white px-3 text-sm text-slate-900 dark:border-slate-600 dark:bg-slate-900/60 dark:text-slate-100"
            />
          </div>
        </form>
      </Modal>

      {/* Delete Voter Confirmation */}
      <Modal
        open={Boolean(deleteTarget) && isAdmin}
        onClose={() => setDeleteTarget(null)}
        title="Hapus Data Pemilih?"
        maxWidth="sm"
        footer={
          <>
            <button
              type="button"
              onClick={() => setDeleteTarget(null)}
              className="min-h-[40px] rounded-xl border border-slate-300 bg-white px-4 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-600 dark:bg-slate-700 dark:text-slate-100"
            >
              Batal
            </button>
            <button
              type="button"
              onClick={() => {
                if (deleteTarget) onDeleteVoter(deleteTarget.id);
                setDeleteTarget(null);
              }}
              className="min-h-[40px] rounded-xl bg-[#DC2626] px-4 text-xs font-semibold text-white hover:bg-[#B91C1C]"
            >
              Ya, Hapus
            </button>
          </>
        }
      >
        {deleteTarget && (
          <div className="space-y-2 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
            <p>
              Hapus{' '}
              <strong className="font-semibold text-slate-900 dark:text-slate-50">
                {deleteTarget.nama} ({deleteTarget.nis})
              </strong>{' '}
              dari Daftar Pemilih Tetap?
            </p>
            {deleteTarget.sudahMemilih && (
              <p className="text-xs text-[#D97706] dark:text-[#FCD34D]">
                Pemilih ini sudah menggunakan hak suaranya. Karena suara bersifat anonim,
                penghapusan data DPT tidak mengubah perolehan suara kandidat.
              </p>
            )}
          </div>
        )}
      </Modal>
    </div>
  );
}
