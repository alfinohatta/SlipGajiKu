/**
 * @fileoverview Berkas ini berisi data dummy untuk karyawan.
 * Dalam aplikasi nyata, data ini akan diambil dari database atau API.
 */

import type { Employee } from './types';

/**
 * Array yang berisi daftar objek karyawan.
 * Setiap objek sesuai dengan tipe `Employee` dan merepresentasikan satu karyawan
 * dengan data lengkapnya, termasuk NIK, nama, jabatan, gaji, kredensial,
 * dan data kinerja seperti absensi dan bonus.
 */
export const employees: Employee[] = [
  { nik: '12345', nama: 'Arkan Calandra', jabatan: 'Frontend Developer', gajiPokok: 10000000, email: 'arkan.calandra@example.com', telepon: '6281234567890', password: 'password123', absensi: 1, bonus: 1500000 },
  { nik: '67890', nama: 'Yazid TM', jabatan: 'Backend Developer', gajiPokok: 12000000, email: 'yazid.tm@example.com', telepon: '6281234567891', password: 'password123', absensi: 0, bonus: 2000000 },
  { nik: '11223', nama: 'Thoriq', jabatan: 'UI/UX Designer', gajiPokok: 9000000, email: 'thoriq@example.com', telepon: '6281234567892', password: 'password123', absensi: 4, bonus: 0 },
  { nik: '44556', nama: 'Sierra', jabatan: 'Project Manager', gajiPokok: 15000000, email: 'sierra@example.com', telepon: '6281234567893', password: 'password123', absensi: 2, bonus: 1000000 },
  { nik: '77889', nama: 'Timesio', jabatan: 'QA Engineer', gajiPokok: 8500000, email: 'timesio@example.com', telepon: '6281234567894', password: 'password123', absensi: 5, bonus: 0 },
];
