export type UserRole = 'admin' | 'panitia' | 'kepsek' | 'santri';

export type ElectionStatus = 'belum_dibuka' | 'berlangsung' | 'ditutup';

export type ThemeMode = 'light' | 'dark';

export interface Candidate {
  id: string;
  nomorUrut: number;
  nama: string;
  kelas: string;
  avatarUrl?: string;
  visi: string;
  misi: string[];
  suara: number;
}

/**
 * Arsitektur Rahasia (Secret Ballot):
 * Data pemilih (DPT) SENGAJA tidak menyimpan field pilihan kandidat
 * agar identitas pemilih tidak dapat ditautkan kembali ke suara yang masuk.
 */
export interface Voter {
  id: string;
  nis: string;
  nama: string;
  kelas: string;
  sudahMemilih: boolean;
  waktuMemilih: string | null;
}

export interface ElectionConfig {
  judul: string;
  periode: string;
  institusi: string;
  lokasi: string;
  status: ElectionStatus;
  tampilkanHasilKePanitia: boolean;
  sudahDisahkan: boolean;
  tanggalPengesahan: string | null;
  disahkanOleh: string | null;
}

export interface ElectionState {
  config: ElectionConfig;
  candidates: Candidate[];
  voters: Voter[];
  updatedAt: string;
}

export interface UserSession {
  role: UserRole;
  nama: string;
  username: string;
  voterId?: string;
  nis?: string;
}

export interface DemoAccount {
  role: UserRole;
  label: string;
  username: string;
  password: string;
  nama: string;
  deskripsi: string;
}

export type DashboardTab = 'ringkasan' | 'kandidat' | 'dpt' | 'pengaturan';
