/**
 * @fileoverview Berkas ini mendefinisikan semua tipe data utama yang digunakan di seluruh aplikasi SlipGajiKu.
 * Tipe-tipe ini memastikan konsistensi dan keamanan data saat ditransfer antar komponen dan fungsi.
 */

/**
 * Mendefinisikan struktur data untuk seorang karyawan.
 * Termasuk informasi pribadi, jabatan, gaji, dan data absensi.
 */
export type Employee = {
  /** Nomor Induk Karyawan (NIK), digunakan sebagai ID unik. */
  nik: string;
  /** Nama lengkap karyawan. */
  nama: string;
  /** Posisi atau jabatan karyawan di perusahaan. */
  jabatan: string;
  /** Gaji pokok bulanan sebelum tunjangan atau potongan. */
  gajiPokok: number;
  /** Alamat email karyawan, digunakan untuk login dan notifikasi. */
  email: string;
  /** Nomor telepon karyawan, digunakan untuk notifikasi WhatsApp. */
  telepon: string;
  /** Kata sandi untuk login. Opsional karena tidak selalu diekspos, terutama di sisi klien. */
  password?: string;
  /** Jumlah hari absensi dalam satu bulan. */
  absensi: number;
  /** Bonus kinerja yang diterima. */
  bonus: number;
};

/**
 * Mendefinisikan struktur hasil perhitungan slip gaji.
 * Mencakup semua komponen pendapatan, potongan, dan gaji bersih.
 */
export type PayrollResult = {
  /** ID unik untuk setiap slip gaji yang dihasilkan. */
  slipId: string;
  /** Nama karyawan yang gajinya dihitung. */
  employeeName: string;
  /** Jabatan karyawan. */
  jobPosition: string;
  /** Gaji pokok yang menjadi dasar perhitungan. */
  basicSalary: number;
  /** Jumlah jam lembur yang diinput. */
  overtimeHours: number;
  /** Total upah yang diterima dari jam lembur. */
  overtimePay: number;
  /** Bonus kinerja yang dimasukkan dalam perhitungan. */
  bonus: number;
  /** Jumlah pinjaman karyawan yang dipotong dari gaji. */
  employeeLoan: number;
  /** Total pendapatan kotor (gaji pokok + lembur + bonus). */
  totalIncome: number;
  /** Total semua potongan (misalnya, pinjaman). */
  totalDeductions: number;
  /** Gaji bersih yang diterima karyawan (Take Home Pay). */
  netSalary: number;
};

/**
 * Mendefinisikan struktur data untuk satu entri dalam riwayat penggajian.
 * Digunakan untuk ditampilkan di halaman riwayat dan dashboard.
 */
export type PayrollHistoryEntry = {
  /** ID unik untuk setiap entri riwayat, biasanya timestamp. */
  id: string;
  /** Nama karyawan terkait. */
  nama: string;
  /** Tanggal kapan perhitungan gaji dilakukan. */
  tanggal: Date;
  /** Jumlah gaji bersih yang tercatat. */
  gajiBersih: number;
};

/**
 * Mendefinisikan state untuk proses perhitungan gaji yang menggunakan useActionState.
 * Mengelola status (idle, success, error), pesan, error validasi, dan hasil.
 */
export type PayrollState = {
  /** Status dari aksi perhitungan: 'idle', 'success', atau 'error'. */
  status: 'idle' | 'success' | 'error';
  /** Pesan umum yang ditampilkan setelah aksi (misalnya, pesan sukses atau gagal). */
  message?: string;
  /** Objek yang berisi error validasi dari Zod untuk setiap field form. */
  errors?: Record<string, string[] | undefined>;
  /** Hasil perhitungan gaji jika status 'success'. */
  result?: PayrollResult;
};

/**
 * Mendefinisikan state untuk proses login yang menggunakan useActionState.
 * Mengelola status, pesan, error validasi, dan data pengguna jika berhasil.
 */
export type LoginState = {
  /** Status dari aksi login: 'idle', 'success', atau 'error'. */
  status: 'idle' | 'success' | 'error';
  /** Pesan umum yang ditampilkan setelah login gagal. */
  message?: string;
  /** Objek yang berisi error validasi dari Zod. */
  errors?: Record<string, string[] | undefined>;
  /** Data pengguna jika login berhasil, tanpa password. */
  user?: Omit<Employee, 'password'>;
}
