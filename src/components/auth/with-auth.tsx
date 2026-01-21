'use client';

/**
 * @fileoverview `withAuth` adalah Higher-Order Component (HOC) yang digunakan untuk
 * melindungi rute atau halaman yang memerlukan otentikasi.
 * Ini memastikan bahwa hanya pengguna yang sudah login yang dapat mengakses komponen yang dibungkusnya.
 */

import React, { ComponentType, useEffect } from 'react';
import { useAuth } from '@/context/AuthContext';
import { useRouter } from 'next/navigation';
import { Loader2 } from 'lucide-react';
import Header from '@/components/layout/header';

/**
 * HOC `withAuth` untuk melindungi komponen.
 * @template P - Tipe props dari komponen yang akan dibungkus.
 * @param {ComponentType<P>} WrappedComponent - Komponen React yang akan dilindungi.
 * @returns Komponen baru yang memiliki logika otentikasi.
 */
const withAuth = <P extends object>(WrappedComponent: ComponentType<P>) => {
  const Wrapper = (props: P) => {
    // Mengambil status pengguna dan loading dari AuthContext.
    const { user, loading } = useAuth();
    const router = useRouter();

    // useEffect untuk menangani logika pengalihan (redirect).
    useEffect(() => {
      // Jika loading selesai dan tidak ada pengguna yang login, alihkan ke halaman login.
      if (!loading && !user) {
        router.push('/login');
      }
    }, [user, loading, router]); // Dependensi: cek ulang saat user, loading, atau router berubah.

    // Jika masih dalam proses loading atau pengguna tidak ada, tampilkan indikator loading.
    // Ini mencegah tampilan singkat dari halaman yang dilindungi sebelum dialihkan.
    if (loading || !user) {
      return (
        <div className="flex justify-center items-center min-h-screen bg-background">
          <Loader2 className="h-8 w-8 animate-spin" />
        </div>
      );
    }

    // Jika pengguna sudah login, tampilkan Header dan komponen yang dibungkus.
    return (
      <div className="min-h-screen bg-background text-foreground">
        <Header />
        <WrappedComponent {...props} />
      </div>
    );
  };
  
  // Memberikan nama tampilan (displayName) untuk memudahkan debugging di React DevTools.
  Wrapper.displayName = `withAuth(${WrappedComponent.displayName || WrappedComponent.name || 'Component'})`;
  return Wrapper;
};

export default withAuth;
