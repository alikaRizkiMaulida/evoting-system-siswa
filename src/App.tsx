import { useCallback, useEffect, useState } from 'react';
import { CandidatesTab } from './components/CandidatesTab';
import { DashboardShell } from './components/DashboardShell';
import { LoginView } from './components/LoginView';
import { Modal } from './components/Modal';
import { OverviewTab } from './components/OverviewTab';
import { PrintReport } from './components/PrintReport';
import { SettingsTab } from './components/SettingsTab';
import { ToastProvider, useToast } from './components/ToastProvider';
import { VoterBoothView } from './components/VoterBoothView';
import { VotersTab } from './components/VotersTab';
import { createInitialSeedState } from './data/seed';
import {
  Candidate,
  DashboardTab,
  ElectionConfig,
  ElectionState,
  ElectionStatus,
  ThemeMode,
  UserSession,
} from './types/evoting';
import {
  STATE_STORAGE_KEY,
  THEME_STORAGE_KEY,
  applyAndSaveTheme,
  exportElectionCsv,
  getRoleLabel,
  getStatusLabel,
  loadElectionState,
  loadSession,
  loadTheme,
  saveElectionState,
  saveSession,
} from './utils/storage';

function EVotingApp() {
  const { showToast } = useToast();
  const [theme, setTheme] = useState<ThemeMode>(() => loadTheme());
  const [state, setState] = useState<ElectionState>(() => loadElectionState());
  const [session, setSession] = useState<UserSession | null>(() => loadSession());
  const [activeTab, setActiveTab] = useState<DashboardTab>('ringkasan');
  const [ratifyModalOpen, setRatifyModalOpen] = useState(false);

  // Sync theme attribute & class with html root
  useEffect(() => {
    applyAndSaveTheme(theme);
  }, [theme]);

  // Listen to storage events across browser tabs for real-time updates & theme sync
  useEffect(() => {
    const handleStorage = (e: StorageEvent) => {
      if (e.key === STATE_STORAGE_KEY && e.newValue) {
        try {
          const parsed = JSON.parse(e.newValue) as ElectionState;
          if (parsed?.config && Array.isArray(parsed.candidates) && Array.isArray(parsed.voters)) {
            setState(parsed);
          }
        } catch {
          // ignore corrupted external update
        }
      }
      if (e.key === THEME_STORAGE_KEY && (e.newValue === 'light' || e.newValue === 'dark')) {
        setTheme(e.newValue);
      }
    };
    window.addEventListener('storage', handleStorage);
    return () => window.removeEventListener('storage', handleStorage);
  }, []);

  const commitState = useCallback((updater: (prev: ElectionState) => ElectionState) => {
    setState((prev) => {
      const next = {
        ...updater(prev),
        updatedAt: new Date().toISOString(),
      };
      saveElectionState(next);
      return next;
    });
  }, []);

  const handleToggleTheme = useCallback(() => {
    setTheme((prev) => {
      const next: ThemeMode = prev === 'dark' ? 'light' : 'dark';
      applyAndSaveTheme(next);
      return next;
    });
  }, []);

  const handleLogin = useCallback(
    (nextSession: UserSession) => {
      setSession(nextSession);
      saveSession(nextSession);
      setActiveTab('ringkasan');
      showToast(
        `Berhasil masuk sebagai ${getRoleLabel(nextSession.role)} (${nextSession.nama}).`,
        'success'
      );
    },
    [showToast]
  );

  const handleLogout = useCallback(() => {
    setSession(null);
    saveSession(null);
    setActiveTab('ringkasan');
    showToast('Anda telah keluar dari sesi.', 'info');
  }, [showToast]);

  // Cast vote atomically & anonymously:
  // Increment candidate tally by +1 AND mark voter sudahMemilih = true + waktuMemilih
  // WITHOUT writing candidateId onto the voter object.
  const handleCastVote = useCallback(
    (candidateId: string, voterId: string) => {
      let recorded = false;
      commitState((prev) => {
        if (prev.config.status !== 'berlangsung') return prev;
        const voter = prev.voters.find((v) => v.id === voterId);
        if (!voter || voter.sudahMemilih) return prev;
        const candidateExists = prev.candidates.some((c) => c.id === candidateId);
        if (!candidateExists) return prev;

        recorded = true;
        const timestamp = new Date().toISOString();
        return {
          ...prev,
          candidates: prev.candidates.map((c) =>
            c.id === candidateId ? { ...c, suara: c.suara + 1 } : c
          ),
          voters: prev.voters.map((v) =>
            v.id === voterId
              ? { ...v, sudahMemilih: true, waktuMemilih: timestamp }
              : v
          ),
        };
      });

      if (recorded) {
        showToast('Terima kasih! Hak suara Anda telah tercatat secara rahasia.', 'success');
      } else {
        showToast('Suara tidak dapat diproses. Anda sudah memilih atau pemilihan ditutup.', 'warning');
      }
    },
    [commitState, showToast]
  );

  const handleChangeStatus = useCallback(
    (status: ElectionStatus) => {
      commitState((prev) => ({
        ...prev,
        config: {
          ...prev.config,
          status,
          ...(status !== 'ditutup'
            ? { sudahDisahkan: false, tanggalPengesahan: null, disahkanOleh: null }
            : {}),
        },
      }));
      showToast(`Status pemilihan diubah menjadi "${getStatusLabel(status)}".`, 'success');
    },
    [commitState, showToast]
  );

  const handleUpdateConfig = useCallback(
    (partial: Partial<ElectionConfig>) => {
      commitState((prev) => ({
        ...prev,
        config: {
          ...prev.config,
          ...partial,
        },
      }));
      showToast('Pengaturan pemilihan berhasil disimpan.', 'success');
    },
    [commitState, showToast]
  );

  const handleConfirmRatify = useCallback(() => {
    const now = new Date().toISOString();
    commitState((prev) => ({
      ...prev,
      config: {
        ...prev.config,
        sudahDisahkan: true,
        tanggalPengesahan: now,
        disahkanOleh: session?.nama || 'Kepala Sekolah',
      },
    }));
    setRatifyModalOpen(false);
    showToast('Hasil pemilihan telah resmi disahkan dan diumumkan.', 'success');
  }, [commitState, session, showToast]);

  const handleAddCandidate = useCallback(
    (data: Omit<Candidate, 'id' | 'suara'>) => {
      const id = `knd-${Date.now()}`;
      commitState((prev) => ({
        ...prev,
        candidates: [...prev.candidates, { ...data, id, suara: 0 }],
      }));
      showToast(`Kandidat "${data.nama}" berhasil ditambahkan.`, 'success');
    },
    [commitState, showToast]
  );

  const handleUpdateCandidate = useCallback(
    (id: string, data: Omit<Candidate, 'id' | 'suara'>) => {
      commitState((prev) => ({
        ...prev,
        candidates: prev.candidates.map((c) =>
          c.id === id ? { ...c, ...data } : c
        ),
      }));
      showToast(`Profil kandidat "${data.nama}" berhasil diperbarui.`, 'success');
    },
    [commitState, showToast]
  );

  const handleDeleteCandidate = useCallback(
    (id: string) => {
      commitState((prev) => ({
        ...prev,
        candidates: prev.candidates.filter((c) => c.id !== id),
      }));
      showToast('Kandidat berhasil dihapus dari daftar pemilihan.', 'info');
    },
    [commitState, showToast]
  );

  const handleAddVoter = useCallback(
    (data: { nis: string; nama: string; kelas: string }) => {
      const id = `dpt-${Date.now()}`;
      commitState((prev) => ({
        ...prev,
        voters: [
          ...prev.voters,
          {
            id,
            nis: data.nis,
            nama: data.nama,
            kelas: data.kelas,
            sudahMemilih: false,
            waktuMemilih: null,
          },
        ],
      }));
      showToast(`Pemilih "${data.nama}" (${data.nis}) ditambahkan ke DPT.`, 'success');
    },
    [commitState, showToast]
  );

  const handleDeleteVoter = useCallback(
    (id: string) => {
      commitState((prev) => ({
        ...prev,
        voters: prev.voters.filter((v) => v.id !== id),
      }));
      showToast('Data pemilih dihapus dari DPT.', 'info');
    },
    [commitState, showToast]
  );

  const handleResetVotes = useCallback(() => {
    commitState((prev) => ({
      ...prev,
      config: {
        ...prev.config,
        sudahDisahkan: false,
        tanggalPengesahan: null,
        disahkanOleh: null,
      },
      candidates: prev.candidates.map((c) => ({ ...c, suara: 0 })),
      voters: prev.voters.map((v) => ({
        ...v,
        sudahMemilih: false,
        waktuMemilih: null,
      })),
    }));
    showToast('Seluruh perolehan suara telah direset ke 0.', 'warning');
  }, [commitState, showToast]);

  const handleResetDummyData = useCallback(() => {
    const fresh = createInitialSeedState();
    setState(fresh);
    saveElectionState(fresh);
    showToast('Data dummy awal TPQ Ulul Albab telah dipulihkan.', 'success');
  }, [showToast]);

  const handleExportCsv = useCallback(() => {
    exportElectionCsv(state);
    showToast('Berkas CSV rekap hasil & daftar hadir berhasil diunduh.', 'success');
  }, [state, showToast]);

  const handlePrintReport = useCallback(() => {
    window.print();
  }, []);

  const currentVoter = session?.voterId
    ? state.voters.find((v) => v.id === session.voterId)
    : undefined;

  // Enforce strict tab guard if role changes
  const safeTab: DashboardTab =
    activeTab === 'pengaturan' && session?.role !== 'admin'
      ? 'ringkasan'
      : activeTab;

  return (
    <>
      {!session ? (
        <LoginView
          config={state.config}
          voters={state.voters}
          theme={theme}
          onToggleTheme={handleToggleTheme}
          onLogin={handleLogin}
        />
      ) : session.role === 'santri' ? (
        <VoterBoothView
          config={state.config}
          candidates={state.candidates}
          voter={currentVoter}
          session={session}
          theme={theme}
          onToggleTheme={handleToggleTheme}
          onLogout={handleLogout}
          onCastVote={handleCastVote}
        />
      ) : (
        <DashboardShell
          session={session}
          activeTab={safeTab}
          onSelectTab={setActiveTab}
          theme={theme}
          onToggleTheme={handleToggleTheme}
          onLogout={handleLogout}
        >
          {safeTab === 'ringkasan' && (
            <OverviewTab
              state={state}
              role={session.role}
              onChangeStatus={handleChangeStatus}
              onRatifyElection={() => setRatifyModalOpen(true)}
              onExportCsv={handleExportCsv}
              onPrintReport={handlePrintReport}
            />
          )}

          {safeTab === 'kandidat' && (
            <CandidatesTab
              candidates={state.candidates}
              role={session.role}
              onAddCandidate={handleAddCandidate}
              onUpdateCandidate={handleUpdateCandidate}
              onDeleteCandidate={handleDeleteCandidate}
            />
          )}

          {safeTab === 'dpt' && (
            <VotersTab
              voters={state.voters}
              role={session.role}
              onAddVoter={handleAddVoter}
              onDeleteVoter={handleDeleteVoter}
              onExportCsv={handleExportCsv}
            />
          )}

          {safeTab === 'pengaturan' && session.role === 'admin' && (
            <SettingsTab
              config={state.config}
              onUpdateConfig={handleUpdateConfig}
              onResetVotes={handleResetVotes}
              onResetDummyData={handleResetDummyData}
            />
          )}
        </DashboardShell>
      )}

      {/* Kepsek Ratification Confirmation Modal */}
      <Modal
        open={ratifyModalOpen}
        onClose={() => setRatifyModalOpen(false)}
        title="Sahkan & Umumkan Hasil Pemilihan?"
        subtitle="Tindakan ini akan menandai pemenang sebagai hasil resmi pada Berita Acara."
        maxWidth="sm"
        footer={
          <>
            <button
              type="button"
              onClick={() => setRatifyModalOpen(false)}
              className="min-h-[40px] rounded-xl border border-slate-300 bg-white px-4 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-600 dark:bg-slate-700 dark:text-slate-100"
            >
              Batal
            </button>
            <button
              type="button"
              onClick={handleConfirmRatify}
              className="min-h-[40px] rounded-xl bg-[#16A34A] px-4 text-xs font-semibold text-white hover:bg-[#15803D]"
            >
              Ya, Sahkan Hasil
            </button>
          </>
        }
      >
        <p className="text-sm leading-relaxed text-slate-700 dark:text-slate-300">
          Apakah Anda yakin ingin mengesahkan hasil akhir{' '}
          <strong className="font-semibold text-slate-900 dark:text-slate-50">
            {state.config.judul}
          </strong>
          ? Berita acara resmi akan mencatat nama Anda dan waktu pengesahan saat ini.
        </p>
      </Modal>

      {/* Print-only official Berita Acara */}
      <PrintReport state={state} />
    </>
  );
}

export default function App() {
  return (
    <ToastProvider>
      <EVotingApp />
    </ToastProvider>
  );
}
