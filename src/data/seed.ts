import { DemoAccount, ElectionState } from '../types/evoting';

export const TPQ_EMBLEM_URL = '/src/assets/images/tpq_ulul_albab_emblem_1797911058345.jpg';
export const TPQ_LOGIN_HERO_URL = '/src/assets/images/login_hero_tpq_1797912166944.jpg';
export const TPQ_BANNER_URL = '/src/assets/images/banner_voting_booth_1797912169611.jpg';
export const TPQ_RECEIPT_URL = '/src/assets/images/receipt_voted_badge_1797912167248.jpg';

export const DEMO_ACCOUNTS: DemoAccount[] = [
  {
    role: 'admin',
    label: 'Admin',
    username: 'admin',
    password: 'admin123',
    nama: 'Ustadz Ahmad Fauzi',
    deskripsi: 'Kontrol penuh kandidat, DPT, status pemilihan, dan ekspor data',
  },
  {
    role: 'panitia',
    label: 'Panitia',
    username: 'panitia',
    password: 'panitia123',
    nama: 'Ustadzah Siti Rahma',
    deskripsi: 'Verifikasi token pemilih, pantau kehadiran DPT, dan hasil suara',
  },
  {
    role: 'kepsek',
    label: 'Kepala Sekolah',
    username: 'kepsek',
    password: 'kepsek123',
    nama: 'KH. Hendra Gunawan, S.Pd.I',
    deskripsi: 'Pengawasan eksekutif, pengesahan hasil, dan cetak berita acara',
  },
  {
    role: 'santri',
    label: 'Santri',
    username: 'santri',
    password: 'santri123',
    nama: 'Fatih Al-Farisi (UA-006)',
    deskripsi: 'Bilik suara digital untuk memberikan 1 hak suara secara rahasia',
  },
];

export const DEFAULT_DEMO_SANTRI_NIS = 'UA-006';

export function createInitialSeedState(): ElectionState {
  return {
    config: {
      judul: 'Pemilihan Ketua Santri TPQ Ulul Albab Periode 2026/2027',
      periode: '2026/2027',
      institusi: 'Yayasan Adrikma Ulul Albab',
      lokasi: 'Cileungsi - Bogor',
      status: 'berlangsung',
      tampilkanHasilKePanitia: true,
      sudahDisahkan: false,
      tanggalPengesahan: null,
      disahkanOleh: null,
    },
    candidates: [
      {
        id: 'knd-1',
        nomorUrut: 1,
        nama: 'Aisyah Putri Ramadhani',
        kelas: 'Kelas Tahfidz',
        avatarUrl: '/src/assets/images/candidate_aisyah_1797911057869.jpg',
        visi: 'Mewujudkan santri yang gemar mengaji, kompak, dan saling menghormati.',
        misi: [
          'Mengajak santri memulai dan menutup kegiatan TPQ dengan tadarus bersama.',
          'Membentuk jadwal piket kerapian mushola dan rak Al-Qur’an secara adil.',
          'Menjadi penghubung yang ramah antara santri, ustadz/ustadzah, dan orang tua.',
        ],
        suara: 3,
      },
      {
        id: 'knd-2',
        nomorUrut: 2,
        nama: 'Muhammad Rizky Pratama',
        kelas: "Iqro' 6",
        avatarUrl: '/src/assets/images/candidate_rizky_1797911057645.jpg',
        visi: 'Membangun semangat belajar yang ceria, disiplin shalat, dan peduli kebersihan.',
        misi: [
          'Menghidupkan program datang tepat waktu sebelum adzan Ashar/Maghrib.',
          'Mengadakan kegiatan kerja bakti ringan setiap akhir pekan bersama santri.',
          'Mendorong budaya saling mengingatkan dengan sopan di dalam maupun luar kelas.',
        ],
        suara: 1,
      },
      {
        id: 'knd-3',
        nomorUrut: 3,
        nama: 'Nabila Azzahra',
        kelas: 'Kelas Tahfidz',
        avatarUrl: '/src/assets/images/candidate_nabila_1797911060065.jpg',
        visi: 'Menjadikan TPQ Ulul Albab tempat terbaik untuk menghafal dan berakhlak mulia.',
        misi: [
          'Membuat kelompok muroja’ah kecil yang saling menyemangati hafalan mingguan.',
          'Menumbuhkan kebiasaan salam, senyum, dan santun kepada guru serta teman.',
          'Mendukung kegiatan lomba Islami yang menyenangkan dan membangun percaya diri.',
        ],
        suara: 1,
      },
    ],
    // Total suara kandidat = 3 + 1 + 1 = 5 suara.
    // Tepat cocok dengan 5 pemilih di bawah yang sudahMemilih: true,
    // tanpa menyimpan relasi pilihan kandidat pada objek DPT.
    voters: [
      {
        id: 'dpt-1',
        nis: 'UA-001',
        nama: 'Alya Zahira Putri',
        kelas: 'Kelas Tahfidz',
        sudahMemilih: true,
        waktuMemilih: '2026-12-21T08:14:22.000Z',
      },
      {
        id: 'dpt-2',
        nis: 'UA-002',
        nama: 'Zaidan Malik Ibrahim',
        kelas: "Iqro' 6",
        sudahMemilih: true,
        waktuMemilih: '2026-12-21T08:23:05.000Z',
      },
      {
        id: 'dpt-3',
        nis: 'UA-003',
        nama: 'Hana Khairunnisa',
        kelas: 'Kelas Tahfidz',
        sudahMemilih: true,
        waktuMemilih: '2026-12-21T08:37:41.000Z',
      },
      {
        id: 'dpt-4',
        nis: 'UA-004',
        nama: 'Rayhan Akbar Maulana',
        kelas: "Iqro' 5",
        sudahMemilih: true,
        waktuMemilih: '2026-12-21T09:02:18.000Z',
      },
      {
        id: 'dpt-5',
        nis: 'UA-005',
        nama: 'Salma Nafisa Rahmah',
        kelas: "Iqro' 6",
        sudahMemilih: true,
        waktuMemilih: '2026-12-21T09:19:50.000Z',
      },
      {
        id: 'dpt-6',
        nis: 'UA-006',
        nama: 'Fatih Al-Farisi',
        kelas: 'Kelas Tahfidz',
        sudahMemilih: false,
        waktuMemilih: null,
      },
      {
        id: 'dpt-7',
        nis: 'UA-007',
        nama: 'Khumaira Aisyah Azzahra',
        kelas: "Iqro' 4",
        sudahMemilih: false,
        waktuMemilih: null,
      },
      {
        id: 'dpt-8',
        nis: 'UA-008',
        nama: 'Umar Abdul Aziz',
        kelas: "Iqro' 5",
        sudahMemilih: false,
        waktuMemilih: null,
      },
    ],
    updatedAt: new Date().toISOString(),
  };
}
