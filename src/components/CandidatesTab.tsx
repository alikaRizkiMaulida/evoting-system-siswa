import React, { useState } from 'react';
import { Pencil, Plus, Trash2 } from 'lucide-react';
import { Candidate, UserRole } from '../types/evoting';
import { formatOrderNumber } from '../utils/storage';
import { CandidateAvatar } from './CandidateAvatar';
import { Modal } from './Modal';

interface CandidatesTabProps {
  candidates: Candidate[];
  role: UserRole;
  onAddCandidate: (data: Omit<Candidate, 'id' | 'suara'>) => void;
  onUpdateCandidate: (id: string, data: Omit<Candidate, 'id' | 'suara'>) => void;
  onDeleteCandidate: (id: string) => void;
}

interface FormState {
  nomorUrut: string;
  nama: string;
  kelas: string;
  avatarUrl: string;
  visi: string;
  misiText: string;
}

const CARD_BANDS = [
  'from-[#2F5D7C] to-[#1E3A52]',
  'from-[#D68443] to-[#A65B24]',
  'from-[#2C6B6F] to-[#1B4548]',
];

export function CandidatesTab({
  candidates,
  role,
  onAddCandidate,
  onUpdateCandidate,
  onDeleteCandidate,
}: CandidatesTabProps) {
  const isAdmin = role === 'admin';
  const sorted = [...candidates].sort((a, b) => a.nomorUrut - b.nomorUrut);

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Candidate | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Candidate | null>(null);
  const [formError, setFormError] = useState('');
  const [form, setForm] = useState<FormState>({
    nomorUrut: '1',
    nama: '',
    kelas: '',
    avatarUrl: '',
    visi: '',
    misiText: '',
  });

  const openAddModal = () => {
    const nextNo =
      sorted.length > 0 ? Math.max(...sorted.map((c) => c.nomorUrut)) + 1 : 1;
    setEditing(null);
    setFormError('');
    setForm({
      nomorUrut: String(nextNo),
      nama: '',
      kelas: 'Kelas Tahfidz',
      avatarUrl: '',
      visi: '',
      misiText: '',
    });
    setModalOpen(true);
  };

  const openEditModal = (c: Candidate) => {
    setEditing(c);
    setFormError('');
    setForm({
      nomorUrut: String(c.nomorUrut),
      nama: c.nama,
      kelas: c.kelas,
      avatarUrl: c.avatarUrl || '',
      visi: c.visi,
      misiText: c.misi.join('\n'),
    });
    setModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');
    const num = parseInt(form.nomorUrut, 10);
    if (!Number.isFinite(num) || num <= 0) {
      setFormError('Nomor urut harus berupa angka bulat positif.');
      return;
    }
    const duplicate = candidates.some(
      (c) => c.nomorUrut === num && c.id !== editing?.id
    );
    if (duplicate) {
      setFormError(`Nomor urut ${formatOrderNumber(num)} sudah digunakan kandidat lain.`);
      return;
    }
    if (!form.nama.trim() || !form.kelas.trim() || !form.visi.trim()) {
      setFormError('Nama, kelas, dan visi kandidat wajib diisi.');
      return;
    }
    const misiLines = form.misiText
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean);
    if (misiLines.length === 0) {
      setFormError('Tuliskan minimal 1 poin misi kandidat.');
      return;
    }

    const payload: Omit<Candidate, 'id' | 'suara'> = {
      nomorUrut: num,
      nama: form.nama.trim(),
      kelas: form.kelas.trim(),
      avatarUrl: form.avatarUrl.trim() || undefined,
      visi: form.visi.trim(),
      misi: misiLines,
    };

    if (editing) {
      onUpdateCandidate(editing.id, payload);
    } else {
      onAddCandidate(payload);
    }
    setModalOpen(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-[#1E3A52] dark:text-slate-50 sm:text-2xl">
            {isAdmin ? 'Manajemen Kandidat' : 'Daftar Kandidat'}
          </h1>
          <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
            {isAdmin
              ? 'Tambah, perbarui profil, atau hapus kandidat pemilihan ketua santri.'
              : 'Tampilan baca-saja (Read-Only) profil, visi, dan misi seluruh kandidat.'}
          </p>
        </div>

        {isAdmin && (
          <button
            type="button"
            onClick={openAddModal}
            className="inline-flex min-h-[42px] shrink-0 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#2F5D7C] to-[#1E3A52] px-4 text-xs font-semibold text-white shadow-sm transition-all hover:brightness-110 whitespace-nowrap"
          >
            <Plus className="h-4 w-4" />
            <span>Tambah Kandidat</span>
          </button>
        )}
      </div>

      {sorted.length === 0 ? (
        <div className="rounded-3xl border border-slate-200 bg-white p-10 text-center shadow-sm dark:border-slate-700 dark:bg-[#162133]">
          <p className="text-sm font-medium text-slate-700 dark:text-slate-200">
            Belum ada kandidat terdaftar.
          </p>
          {isAdmin && (
            <button
              type="button"
              onClick={openAddModal}
              className="mt-4 inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-[#2F5D7C] px-4 text-xs font-semibold text-white hover:bg-[#1E3A52]"
            >
              <Plus className="h-4 w-4" />
              <span>Tambah Kandidat Pertama</span>
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
          {sorted.map((candidate, idx) => {
            const band = CARD_BANDS[idx % CARD_BANDS.length];
            const delayCls =
              idx % 3 === 0 ? 'delay-1' : idx % 3 === 1 ? 'delay-2' : 'delay-3';
            return (
              <article
                key={candidate.id}
                className={`animate-fade-up ${delayCls} card-hover-lift flex flex-col overflow-hidden rounded-3xl border border-slate-200/90 bg-white shadow-sm dark:border-slate-700/80 dark:bg-[#162133]`}
              >
                <div
                  className={`flex h-20 items-start justify-between bg-gradient-to-br ${band} px-5 pt-4 text-white`}
                >
                  <div>
                    <span className="text-[11px] text-white/80">Nomor Urut</span>
                    <p className="font-mono-num text-xl font-bold leading-none">
                      {formatOrderNumber(candidate.nomorUrut)}
                    </p>
                  </div>
                  <span className="font-mono-num rounded-md bg-white/18 px-2.5 py-1 text-[11px] font-semibold backdrop-blur-sm">
                    {candidate.suara} suara
                  </span>
                </div>

                <div className="-mt-10 flex items-end gap-3.5 px-5">
                  <div className="rounded-2xl bg-white p-1 shadow-md dark:bg-[#162133]">
                    <CandidateAvatar
                      name={candidate.nama}
                      avatarUrl={candidate.avatarUrl}
                      size="lg"
                    />
                  </div>
                  <div className="min-w-0 pb-1">
                    <h2 className="truncate text-base font-bold leading-snug text-[#1E3A52] dark:text-slate-50">
                      {candidate.nama}
                    </h2>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      {candidate.kelas}
                    </p>
                  </div>
                </div>

                <div className="mt-4 flex flex-1 flex-col px-5 pb-5">
                  <div className="flex-1 space-y-3 border-t border-slate-100 pt-4 dark:border-slate-700/70">
                    <div>
                      <p className="text-[11px] font-semibold text-[#2F5D7C] dark:text-[#E89B5B]">
                        Visi
                      </p>
                      <p className="mt-1 text-xs leading-relaxed text-slate-700 dark:text-slate-200">
                        {candidate.visi}
                      </p>
                    </div>

                    <div>
                      <p className="text-[11px] font-semibold text-[#2F5D7C] dark:text-[#E89B5B]">
                        Misi
                      </p>
                      <ul className="mt-1 list-disc space-y-1 pl-4 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                        {candidate.misi.map((m, i) => (
                          <li key={i}>{m}</li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  {isAdmin && (
                    <div className="mt-5 flex items-center gap-2 border-t border-slate-100 pt-3.5 dark:border-slate-700/70">
                      <button
                        type="button"
                        onClick={() => openEditModal(candidate)}
                        className="inline-flex min-h-[38px] flex-1 items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 text-xs font-semibold text-slate-700 transition-colors hover:border-[#2F5D7C]/40 hover:bg-slate-100 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                        <span>Edit</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteTarget(candidate)}
                        className="inline-flex min-h-[38px] items-center justify-center gap-1.5 rounded-xl border border-[#DC2626]/30 bg-[#DC2626]/8 px-3 text-xs font-semibold text-[#B91C1C] transition-colors hover:bg-[#DC2626]/15 dark:border-[#DC2626]/40 dark:bg-[#DC2626]/15 dark:text-[#FCA5A5]"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        <span>Hapus</span>
                      </button>
                    </div>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Add/Edit Modal (Admin only) */}
      <Modal
        open={modalOpen && isAdmin}
        onClose={() => setModalOpen(false)}
        title={editing ? 'Edit Data Kandidat' : 'Tambah Kandidat Baru'}
        subtitle="Jika URL foto dikosongkan, sistem otomatis memakai avatar inisial."
        maxWidth="lg"
        footer={
          <>
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="min-h-[40px] rounded-xl border border-slate-300 bg-white px-4 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-600 dark:bg-slate-700 dark:text-slate-100"
            >
              Batal
            </button>
            <button
              type="submit"
              form="candidate-form"
              className="min-h-[40px] rounded-xl bg-[#2F5D7C] px-4 text-xs font-semibold text-white hover:bg-[#1E3A52]"
            >
              {editing ? 'Simpan Perubahan' : 'Tambahkan Kandidat'}
            </button>
          </>
        }
      >
        <form id="candidate-form" onSubmit={handleSubmit} className="space-y-4">
          {formError && (
            <div className="rounded-xl border border-[#DC2626]/25 bg-[#DC2626]/8 px-3.5 py-2.5 text-xs font-medium text-[#B91C1C] dark:text-[#FCA5A5]">
              {formError}
            </div>
          )}

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label
                htmlFor="cand-num"
                className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-200"
              >
                Nomor Urut
              </label>
              <input
                id="cand-num"
                type="number"
                min={1}
                value={form.nomorUrut}
                onChange={(e) => setForm((f) => ({ ...f, nomorUrut: e.target.value }))}
                className="font-mono-num h-10 w-full rounded-xl border border-slate-300 bg-white px-3 text-sm text-slate-900 dark:border-slate-600 dark:bg-slate-900/60 dark:text-slate-100"
              />
            </div>
            <div className="sm:col-span-2">
              <label
                htmlFor="cand-kelas"
                className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-200"
              >
                Kelas / Tingkat
              </label>
              <input
                id="cand-kelas"
                type="text"
                placeholder="Contoh: Kelas Tahfidz atau Iqro' 6"
                value={form.kelas}
                onChange={(e) => setForm((f) => ({ ...f, kelas: e.target.value }))}
                className="h-10 w-full rounded-xl border border-slate-300 bg-white px-3 text-sm text-slate-900 dark:border-slate-600 dark:bg-slate-900/60 dark:text-slate-100"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="cand-name"
              className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-200"
            >
              Nama Lengkap Kandidat
            </label>
            <input
              id="cand-name"
              type="text"
              placeholder="Contoh: Yusuf Al-Ghifari"
              value={form.nama}
              onChange={(e) => setForm((f) => ({ ...f, nama: e.target.value }))}
              className="h-10 w-full rounded-xl border border-slate-300 bg-white px-3 text-sm text-slate-900 dark:border-slate-600 dark:bg-slate-900/60 dark:text-slate-100"
            />
          </div>

          <div>
            <label
              htmlFor="cand-avatar"
              className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-200"
            >
              URL Foto (Opsional)
            </label>
            <input
              id="cand-avatar"
              type="text"
              placeholder="Kosongkan untuk memakai avatar inisial otomatis"
              value={form.avatarUrl}
              onChange={(e) => setForm((f) => ({ ...f, avatarUrl: e.target.value }))}
              className="h-10 w-full rounded-xl border border-slate-300 bg-white px-3 text-sm text-slate-900 dark:border-slate-600 dark:bg-slate-900/60 dark:text-slate-100"
            />
          </div>

          <div>
            <label
              htmlFor="cand-visi"
              className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-200"
            >
              Visi
            </label>
            <textarea
              id="cand-visi"
              rows={2}
              placeholder="Tuliskan visi singkat kandidat..."
              value={form.visi}
              onChange={(e) => setForm((f) => ({ ...f, visi: e.target.value }))}
              className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 dark:border-slate-600 dark:bg-slate-900/60 dark:text-slate-100"
            />
          </div>

          <div>
            <label
              htmlFor="cand-misi"
              className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-200"
            >
              Misi (1 baris = 1 poin misi)
            </label>
            <textarea
              id="cand-misi"
              rows={4}
              placeholder={'Mengajak santri rajin tadarus.\nMenjaga kebersihan kelas dan mushola.'}
              value={form.misiText}
              onChange={(e) => setForm((f) => ({ ...f, misiText: e.target.value }))}
              className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 dark:border-slate-600 dark:bg-slate-900/60 dark:text-slate-100"
            />
          </div>
        </form>
      </Modal>

      {/* Delete Confirmation Modal */}
      <Modal
        open={Boolean(deleteTarget) && isAdmin}
        onClose={() => setDeleteTarget(null)}
        title="Hapus Kandidat?"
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
                if (deleteTarget) onDeleteCandidate(deleteTarget.id);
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
          <p className="text-sm leading-relaxed text-slate-700 dark:text-slate-300">
            Kandidat{' '}
            <strong className="font-semibold text-slate-900 dark:text-slate-50">
              No. {formatOrderNumber(deleteTarget.nomorUrut)} — {deleteTarget.nama}
            </strong>{' '}
            akan dihapus dari daftar pemilihan.
            {deleteTarget.suara > 0 && (
              <span className="mt-2 block text-xs text-[#DC2626] dark:text-[#FCA5A5]">
                Perhatian: Kandidat ini saat ini memiliki {deleteTarget.suara} suara tercatat.
              </span>
            )}
          </p>
        )}
      </Modal>
    </div>
  );
}
