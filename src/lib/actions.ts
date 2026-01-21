// @ts-nocheck
'use server';
/**
 * @fileoverview Berkas ini berisi semua Server Actions untuk aplikasi.
 * Server Actions adalah fungsi asinkron yang dieksekusi di server dan dapat dipanggil
 * langsung dari komponen klien, membuatnya ideal untuk menangani form submission dan mutasi data.
 */

import { z } from 'zod';
import { employees } from './data';
import type { LoginState, PayrollState } from './types';

// Skema validasi Zod untuk form login.
const loginSchema = z.object({
  email: z.string().email('Email tidak valid.'),
  password: z.string().min(1, 'Password wajib diisi.'),
  captcha: z.string().min(1, 'Kode verifikasi wajib diisi.'),
  expectedCaptcha: z.string(), // Captcha yang diharapkan (dari server).
});

// Skema validasi Zod untuk form kalkulator gaji.
const payrollSchema = z.object({
  nik: z.string().min(1, 'NIK wajib diisi.'),
  overtimeHours: z.coerce.number().min(0, 'Jam lembur tidak valid.').max(15, 'Jam lembur maksimal 15 jam.'),
  employeeLoan: z.coerce.number().min(0, 'Pinjaman tidak valid.'),
  captcha: z.string().min(1, 'Kode verifikasi wajib diisi.'),
  expectedCaptcha: z.string(),
});

// Tarif upah lembur per jam.
const OVERTIME_RATE_PER_HOUR = 100000;

/**
 * Server Action untuk menangani proses login pengguna.
 * @param prevState State sebelumnya dari hook useActionState.
 * @param formData Data yang dikirim dari form login.
 * @returns State baru yang berisi status, pesan, atau data pengguna.
 */
export async function login(
  prevState: LoginState,
  formData: FormData
): Promise<LoginState> {
  // 1. Validasi input form menggunakan Zod.
  const validatedFields = loginSchema.safeParse(
    Object.fromEntries(formData.entries())
  );

  // 2. Jika validasi gagal, kembalikan error.
  if (!validatedFields.success) {
    return {
      status: 'error',
      message: 'Data yang dimasukkan tidak valid.',
      errors: validatedFields.error.flatten().fieldErrors,
    };
  }

  const { email, password, captcha, expectedCaptcha } = validatedFields.data;

  // 3. Validasi Captcha.
  if (captcha.toLowerCase() !== expectedCaptcha.toLowerCase()) {
    return {
      status: 'error',
      message: 'Kode verifikasi salah.',
      errors: { captcha: ['Kode verifikasi salah. Silakan coba lagi.'] },
    };
  }

  // 4. Cari pengguna berdasarkan email.
  const user = employees.find((e) => e.email === email);

  // 5. Verifikasi pengguna dan password.
  if (!user || user.password !== password) {
    return {
      status: 'error',
      message: 'Email atau password salah.',
    };
  }
  
  // 6. Jika berhasil, kembalikan data pengguna (tanpa password).
  const { password: _, ...userWithoutPassword } = user;
  return {
    status: 'success',
    user: userWithoutPassword,
  };
}

/**
 * Server Action untuk menghitung gaji karyawan.
 * @param prevState State sebelumnya dari hook useActionState.
 * @param formData Data dari form kalkulator gaji.
 * @returns State baru yang berisi status, pesan, atau hasil perhitungan gaji.
 */
export async function calculatePayroll(
  prevState: PayrollState,
  formData: FormData
): Promise<PayrollState> {
  // 1. Validasi input.
  const validatedFields = payrollSchema.safeParse(
    Object.fromEntries(formData.entries())
  );

  if (!validatedFields.success) {
    return {
      status: 'error',
      message: 'Data yang dimasukkan tidak valid. Mohon periksa kembali.',
      errors: validatedFields.error.flatten().fieldErrors,
    };
  }
  
  const { nik, overtimeHours, employeeLoan, captcha, expectedCaptcha } = validatedFields.data;

  // 2. Validasi Captcha.
  if (captcha.toLowerCase() !== expectedCaptcha.toLowerCase()) {
    return {
      status: 'error',
      message: 'Kode verifikasi salah.',
      errors: { captcha: ['Kode verifikasi salah. Silakan coba lagi.'] },
    };
  }

  // 3. Cari data karyawan berdasarkan NIK.
  const employee = employees.find((e) => e.nik === nik);
  if (!employee) {
    return {
      status: 'error',
      message: 'Karyawan dengan NIK tersebut tidak ditemukan.',
      errors: { nik: ['NIK tidak ditemukan dalam data kami.'] },
    };
  }

  // 4. Validasi bisnis: pinjaman tidak boleh > gaji pokok.
  if (employeeLoan > employee.gajiPokok) {
    return {
      status: 'error',
      message: 'Pinjaman tidak boleh melebihi gaji pokok.',
      errors: { employeeLoan: ['Jumlah pinjaman tidak boleh melebihi gaji pokok.'] },
    };
  }

  try {
    // 5. Lakukan perhitungan gaji.
    const { gajiPokok, nama, jabatan, bonus } = employee;
    const overtimePay = overtimeHours * OVERTIME_RATE_PER_HOUR;
    const totalIncome = gajiPokok + overtimePay + bonus;
    const totalDeductions = employeeLoan;
    const netSalary = totalIncome - totalDeductions;
    const slipId = `SLIP-${new Date().getFullYear()}${String(new Date().getMonth() + 1).padStart(2, '0')}-${String(Math.floor(Math.random() * 9000) + 1000)}`;

    // 6. Kembalikan hasil perhitungan jika berhasil.
    return {
      status: 'success',
      result: {
        slipId: slipId,
        employeeName: nama,
        jobPosition: jabatan,
        basicSalary: gajiPokok,
        overtimeHours: overtimeHours,
        overtimePay: overtimePay,
        bonus: bonus,
        employeeLoan: employeeLoan,
        totalIncome: totalIncome,
        totalDeductions: totalDeductions,
        netSalary: netSalary,
      },
    };
  } catch (error) {
    console.error('Payroll Calculation Error:', error);
    return {
      status: 'error',
      message: 'Terjadi kesalahan internal saat menghitung gaji.',
    };
  }
}
