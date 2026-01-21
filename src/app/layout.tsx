import type {Metadata} from 'next';
import './globals.css';
import { Toaster } from "@/components/ui/toaster"
import { cn } from '@/lib/utils';
import { AuthProvider } from '@/context/AuthContext';

// Metadata untuk SEO dan informasi halaman.
export const metadata: Metadata = {
  title: 'SlipGajiKu | Aplikasi Penggajian Modern',
  description: 'Kalkulator dan manajemen slip gaji modern berbasis web.',
};

/**
 * RootLayout adalah komponen layout utama yang membungkus seluruh aplikasi.
 * @param {object} props - Props komponen.
 * @param {React.ReactNode} props.children - Halaman atau layout anak yang akan dirender.
 * @returns Komponen RootLayout.
 */
export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id">
      <head>
        {/* Preconnect ke Google Fonts untuk performa yang lebih baik. */}
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        {/* Mengimpor font Poppins, PT Sans, dan Special Elite dari Google Fonts. */}
        <link href="https://fonts.googleapis.com/css2?family=Poppins:wght@400;600;700&family=PT+Sans:wght@400;700&family=Special+Elite&display=swap" rel="stylesheet" />
      </head>
      <body className={cn("font-body antialiased", "min-h-screen bg-background")}>
        {/* 
          AuthProvider membungkus seluruh aplikasi untuk menyediakan konteks otentikasi.
          Ini memungkinkan semua komponen anak untuk mengakses status login pengguna.
        */}
        <AuthProvider>
          {children}
        </AuthProvider>
        {/* Toaster digunakan untuk menampilkan notifikasi (toast) di seluruh aplikasi. */}
        <Toaster />
      </body>
    </html>
  );
}
