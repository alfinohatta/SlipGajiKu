'use client';

/**
 * @fileoverview AuthContext menyediakan mekanisme otentikasi global untuk aplikasi.
 * Ini mengelola state pengguna yang sedang login, menyimpannya di localStorage untuk persistensi,
 * dan menyediakan fungsi untuk login dan logout.
 */

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { useRouter } from 'next/navigation';
import type { Employee } from '@/lib/types';

// Mendefinisikan tipe untuk context, termasuk data pengguna, fungsi, dan status loading.
type AuthContextType = {
  /** Data pengguna yang sedang login. Null jika tidak ada yang login. */
  user: Omit<Employee, 'password'> | null;
  /** Fungsi untuk melakukan login dan menyimpan sesi pengguna. */
  login: (userData: Omit<Employee, 'password'>) => void;
  /** Fungsi untuk melakukan logout dan menghapus sesi pengguna. */
  logout: () => void;
  /** Status loading untuk memeriksa sesi saat pertama kali aplikasi dimuat. */
  loading: boolean;
};

// Membuat React Context dengan nilai awal undefined.
const AuthContext = createContext<AuthContextType | undefined>(undefined);

/**
 * Komponen Provider yang membungkus aplikasi dan menyediakan AuthContext.
 * @param {object} props - Props komponen.
 * @param {ReactNode} props.children - Komponen anak yang akan dibungkus.
 */
export const AuthProvider = ({ children }: { children: ReactNode }) => {
  // State untuk menyimpan data pengguna yang login.
  const [user, setUser] = useState<Omit<Employee, 'password'> | null>(null);
  // State untuk menandakan proses pengecekan sesi awal.
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  // useEffect untuk memuat data pengguna dari localStorage saat komponen pertama kali dimuat.
  useEffect(() => {
    try {
      const storedUser = localStorage.getItem('user');
      if (storedUser) {
        setUser(JSON.parse(storedUser));
      }
    } catch (error) {
      console.error("Gagal mem-parsing data pengguna dari localStorage", error);
      localStorage.removeItem('user'); // Hapus data yang korup.
    } finally {
      setLoading(false); // Selesai loading, baik berhasil maupun gagal.
    }
  }, []);

  /**
   * Menangani proses login. Menyimpan data pengguna ke localStorage dan state,
   * lalu mengarahkan ke halaman utama.
   * @param {Omit<Employee, 'password'>} userData - Data pengguna yang akan disimpan.
   */
  const login = (userData: Omit<Employee, 'password'>) => {
    localStorage.setItem('user', JSON.stringify(userData));
    setUser(userData);
    router.push('/');
  };

  /**
   * Menangani proses logout. Menghapus data pengguna dari localStorage dan state,
   * lalu mengarahkan ke halaman login.
   */
  const logout = () => {
    localStorage.removeItem('user');
    setUser(null);
    router.push('/login');
  };

  // Menyediakan nilai context (user, login, logout, loading) ke komponen anak.
  return (
    <AuthContext.Provider value={{ user, login, logout, loading }}>
      {children}
    </AuthContext.Provider>
  );
};

/**
 * Custom hook untuk memudahkan penggunaan AuthContext di komponen lain.
 * @returns Nilai dari AuthContext.
 * @throws Error jika digunakan di luar AuthProvider.
 */
export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth harus digunakan di dalam AuthProvider');
  }
  return context;
};
