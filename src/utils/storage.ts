import { createInitialSeedState } from '../data/seed';
import {
  ElectionState,
  ElectionStatus,
  ThemeMode,
  UserRole,
  UserSession,
} from '../types/evoting';

export const THEME_STORAGE_KEY = 'tpq_theme';
export const STATE_STORAGE_KEY = 'tpq_evoting_state_v1';
export const SESSION_STORAGE_KEY = 'tpq_evoting_session_v1';

export function loadTheme(): ThemeMode {
  try {
    const saved = localStorage.getItem(THEME_STORAGE_KEY);
    if (saved === 'dark' || saved === 'light') return saved;
    if (window.matchMedia?.('(prefers-color-scheme: dark)').matches) return 'dark';
  } catch {
    // ignore storage errors
  }
  return 'light';
}

export function applyAndSaveTheme(theme: ThemeMode): void {
  document.documentElement.setAttribute('data-theme', theme);
  document.documentElement.classList.toggle('dark', theme === 'dark');
  try {
    localStorage.setItem(THEME_STORAGE_KEY, theme);
  } catch {
    // ignore storage errors
  }
}

export function loadElectionState(): ElectionState {
  try {
    const raw = localStorage.getItem(STATE_STORAGE_KEY);
    if (!raw) {
      const seed = createInitialSeedState();
      localStorage.setItem(STATE_STORAGE_KEY, JSON.stringify(seed));
      return seed;
    }
    const parsed = JSON.parse(raw) as ElectionState;
    if (
      !parsed ||
      !parsed.config ||
      !Array.isArray(parsed.candidates) ||
      !Array.isArray(parsed.voters)
    ) {
      throw new Error('Invalid stored election state');
    }
    return parsed;
  } catch {
    const seed = createInitialSeedState();
    saveElectionState(seed);
    return seed;
  }
}

export function saveElectionState(state: ElectionState): void {
  try {
    localStorage.setItem(STATE_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // ignore storage errors
  }
}

export function loadSession(): UserSession | null {
  try {
    const raw = localStorage.getItem(SESSION_STORAGE_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as UserSession;
  } catch {
    return null;
  }
}

export function saveSession(session: UserSession | null): void {
  try {
    if (!session) {
      localStorage.removeItem(SESSION_STORAGE_KEY);
    } else {
      localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(session));
    }
  } catch {
    // ignore storage errors
  }
}

export function formatOrderNumber(num: number): string {
  return String(num).padStart(2, '0');
}

export function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return '?';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[1][0]).toUpperCase();
}

export function formatDateTimeId(iso: string | null): string {
  if (!iso) return '—';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '—';
  try {
    return new Intl.DateTimeFormat('id-ID', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    }).format(d) + ' WIB';
  } catch {
    return d.toLocaleString('id-ID');
  }
}

export function formatDateOnlyId(iso: string | null): string {
  const d = iso ? new Date(iso) : new Date();
  if (Number.isNaN(d.getTime())) return '—';
  return new Intl.DateTimeFormat('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(d);
}

export function getStatusLabel(status: ElectionStatus): string {
  switch (status) {
    case 'belum_dibuka':
      return 'Belum Dibuka';
    case 'berlangsung':
      return 'Berlangsung';
    case 'ditutup':
      return 'Ditutup';
  }
}

export function getRoleLabel(role: UserRole): string {
  switch (role) {
    case 'admin':
      return 'Admin';
    case 'panitia':
      return 'Panitia';
    case 'kepsek':
      return 'Kepala Sekolah';
    case 'santri':
      return 'Santri';
  }
}

export function suggestNextNis(existingNisList: string[]): string {
  let maxNum = 0;
  for (const nis of existingNisList) {
    const m = /^UA-(\d+)$/i.exec(nis.trim());
    if (m) {
      const val = parseInt(m[1], 10);
      if (val > maxNum) maxNum = val;
    }
  }
  return `UA-${String(maxNum + 1).padStart(3, '0')}`;
}

function escapeCsvCell(value: string | number | boolean | null): string {
  const str = String(value ?? '');
  if (/[",\n\r;]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function exportElectionCsv(state: ElectionState): void {
  const totalDpt = state.voters.length;
  const votedCount = state.voters.filter((v) => v.sudahMemilih).length;
  const totalVotes = state.candidates.reduce((sum, c) => sum + c.suara, 0);
  const participation = totalDpt > 0 ? ((votedCount / totalDpt) * 100).toFixed(1) : '0.0';

  const lines: string[] = [];
  lines.push(`"LAPORAN HASIL E-VOTING SANTRI TPQ ULUL ALBAB"`);
  lines.push(`"Institusi","${escapeCsvCell(state.config.institusi)} (${escapeCsvCell(state.config.lokasi)})"`);
  lines.push(`"Judul Pemilihan","${escapeCsvCell(state.config.judul)}"`);
  lines.push(`"Status Pemilihan","${escapeCsvCell(getStatusLabel(state.config.status))}"`);
  lines.push(`"Status Pengesahan","${state.config.sudahDisahkan ? 'Sudah Disahkan' : 'Belum Disahkan'}"`);
  lines.push(`"Waktu Ekspor","${escapeCsvCell(formatDateTimeId(new Date().toISOString()))}"`);
  lines.push('');
  lines.push('"RINGKASAN PARTISIPASI"');
  lines.push(`"Total DPT",${totalDpt}`);
  lines.push(`"Sudah Memilih",${votedCount}`);
  lines.push(`"Belum Memilih",${Math.max(0, totalDpt - votedCount)}`);
  lines.push(`"Persentase Partisipasi","${participation}%"`);
  lines.push(`"Total Suara Sah Masuk",${totalVotes}`);
  lines.push('');
  lines.push('"REKAP PEROLEHAN SUARA KANDIDAT"');
  lines.push('"No. Urut","Nama Kandidat","Kelas","Jumlah Suara","Persentase"');

  const sortedCandidates = [...state.candidates].sort((a, b) => a.nomorUrut - b.nomorUrut);
  for (const c of sortedCandidates) {
    const pct = totalVotes > 0 ? ((c.suara / totalVotes) * 100).toFixed(1) : '0.0';
    lines.push(
      [
        escapeCsvCell(formatOrderNumber(c.nomorUrut)),
        escapeCsvCell(c.nama),
        escapeCsvCell(c.kelas),
        c.suara,
        escapeCsvCell(`${pct}%`),
      ].join(',')
    );
  }

  lines.push('');
  lines.push('"DAFTAR HADIR PEMILIH (DPT) — TANPA PILIHAN KANDIDAT DEMI KERAHASIAAN SUARA"');
  lines.push('"No.","Token / NIS","Nama Santri","Kelas","Status Memilih","Waktu Memilih"');

  state.voters.forEach((v, idx) => {
    lines.push(
      [
        idx + 1,
        escapeCsvCell(v.nis),
        escapeCsvCell(v.nama),
        escapeCsvCell(v.kelas),
        escapeCsvCell(v.sudahMemilih ? 'Sudah Memilih' : 'Belum Memilih'),
        escapeCsvCell(v.sudahMemilih ? formatDateTimeId(v.waktuMemilih) : '-'),
      ].join(',')
    );
  });

  // Add UTF-8 BOM so Excel opens Indonesian characters cleanly
  const csvContent = '\uFEFF' + lines.join('\r\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  const dateStamp = new Date().toISOString().slice(0, 10);
  link.setAttribute('href', url);
  link.setAttribute('download', `rekap-evoting-tpq-ulul-albab-${dateStamp}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
