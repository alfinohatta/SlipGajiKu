'use client';

/**
 * @fileoverview Halaman Dashboard utama aplikasi.
 * Menampilkan ringkasan informasi bagi pengguna yang sudah login, seperti data pengguna,
 * ringkasan gaji terakhir, grafik riwayat, dan tautan navigasi ke fitur-fitur lain.
 */

import { useAuth } from '@/context/AuthContext';
import withAuth from '@/components/auth/with-auth';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import Link from 'next/link';
import { User, Calculator, BarChart2, History, TrendingUp, TrendingDown, Minus, HelpCircle, Users } from 'lucide-react';
import { useState, useEffect } from 'react';
import type { PayrollHistoryEntry } from '@/lib/types';
import { Bar, BarChart, ResponsiveContainer, XAxis, YAxis, Tooltip, CartesianGrid } from "recharts"

/**
 * Komponen untuk menampilkan tabel riwayat penggajian singkat.
 * @param {object} props - Props komponen.
 * @param {PayrollHistoryEntry[]} props.history - Array data riwayat penggajian.
 */
function PayrollHistory({ history }: { history: PayrollHistoryEntry[] }) {
  if (history.length === 0) {
    return <p className="text-sm text-muted-foreground mt-4 text-center">Belum ada riwayat perhitungan gaji.</p>;
  }
  return (
    <div className="border rounded-md mt-6">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Nama</TableHead>
              <TableHead>Tanggal</TableHead>
              <TableHead className="text-right">Gaji Bersih</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {history.map(item => (
              <TableRow key={item.id}>
                <TableCell>{item.nama}</TableCell>
                <TableCell>{new Date(item.tanggal).toLocaleDateString('id-ID', {day: '2-digit', month: 'short', year: 'numeric'})}</TableCell>
                <TableCell className="text-right">{item.gajiBersih.toLocaleString('id-ID', { style: 'currency', currency: 'IDR' })}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
    </div>
  );
}


/**
 * Komponen utama halaman Dashboard.
 */
function DashboardPage() {
  const { user } = useAuth();
  // State untuk menyimpan riwayat penggajian dari semua pengguna (diambil dari localStorage).
  const [globalHistory, setGlobalHistory] = useState<PayrollHistoryEntry[]>([]);

  // useEffect untuk memuat data riwayat dari localStorage saat komponen dimuat
  // dan mendengarkan perubahan pada storage.
  useEffect(() => {
    const loadHistory = () => {
      try {
        const savedHistory = localStorage.getItem('payrollHistory');
        if (savedHistory) {
          const parsedHistory = JSON.parse(savedHistory);
           // Konversi string tanggal menjadi objek Date untuk pengurutan dan pemformatan.
          const historyWithDates = parsedHistory.map((item: any) => ({
            ...item,
            tanggal: new Date(item.tanggal),
          }));
          setGlobalHistory(historyWithDates);
        }
      } catch (error) {
        console.error("Gagal mem-parsing riwayat dari localStorage", error);
        localStorage.removeItem('payrollHistory'); // Hapus data korup jika ada.
      }
    };

    loadHistory(); // Pemuatan awal.
    
    // Tambahkan event listener untuk sinkronisasi antar tab.
    window.addEventListener('storage', loadHistory);
    // Hapus event listener saat komponen di-unmount.
    return () => {
        window.removeEventListener('storage', loadHistory);
    };
  }, []);
  
  // Filter riwayat untuk hanya menampilkan data milik pengguna yang sedang login.
  const history = user ? globalHistory.filter(item => item.nama === user.nama) : [];

  // Siapkan data untuk grafik, ambil 5 data terakhir dan balik urutannya.
  const chartData = history.slice(0, 5).reverse().map(item => ({
      name: item.nama.split(' ')[0], // Ambil nama depan.
      gaji: item.gajiBersih,
      tanggal: new Date(item.tanggal).toLocaleDateString('id-ID', {day: '2-digit', month: 'short'}),
  }));

  // Logika untuk menampilkan ringkasan tren gaji.
  let summaryIcon;
  let summaryTitle;
  let summaryDescription;

  if (history.length >= 2) {
    const latestSalary = history[0].gajiBersih;
    const previousSalary = history[1].gajiBersih;
    if (latestSalary > previousSalary) {
      summaryIcon = <TrendingUp className="h-10 w-10 text-green-600" />;
      summaryTitle = "Gaji Naik";
      summaryDescription = "Kerja bagus! Gaji bersih Anda lebih tinggi dari periode sebelumnya.";
    } else if (latestSalary < previousSalary) {
      summaryIcon = <TrendingDown className="h-10 w-10 text-destructive" />;
      summaryTitle = "Gaji Turun";
      summaryDescription = "Gaji bersih Anda lebih rendah dari periode sebelumnya.";
    } else {
      summaryIcon = <Minus className="h-10 w-10 text-primary" />;
      summaryTitle = "Gaji Stabil";
      summaryDescription = "Gaji bersih Anda sama dengan periode sebelumnya.";
    }
  } else if (history.length === 1) {
    summaryIcon = <BarChart2 className="h-10 w-10 text-muted-foreground" />;
    summaryTitle = "Gaji Pertama";
    summaryDescription = "Ini adalah data gaji pertama Anda yang tercatat di sistem.";
  } else {
    summaryIcon = <BarChart2 className="h-10 w-10 text-muted-foreground" />;
    summaryTitle = "Belum Ada Data";
    summaryDescription = "Lakukan perhitungan gaji untuk melihat ringkasan di sini.";
  }

  // Jika belum ada user, jangan render apa-apa (dilindungi oleh withAuth).
  if (!user) return null;

  return (
    <main className="container mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold font-headline">Dashboard</h1>
        <p className="text-muted-foreground mt-1">
          Selamat datang kembali, {user.nama}! Berikut adalah ringkasan aktivitas penggajian Anda.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Kolom Kiri: Profil Pengguna, Ringkasan Gaji */}
        <div className="lg:col-span-1 space-y-8">
          <Card>
            <CardHeader className='items-center text-center'>
              <User className="h-12 w-12 text-primary bg-primary/10 p-2 rounded-full" />
              <CardTitle className="font-headline">{user.nama}</CardTitle>
              <CardDescription>{user.jabatan}</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4 pt-4">
              <div className='border-t pt-4'>
                <p className="text-sm text-muted-foreground">NIK</p>
                <p className="font-semibold">{user.nik}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Email</p>
                <p className="font-semibold">{user.email}</p>
              </div>
              <Button asChild className="w-full font-bold">
                <Link href="/calculator">
                  <Calculator className="mr-2 h-4 w-4" />
                  Buka Kalkulator Gaji
                </Link>
              </Button>
            </CardContent>
          </Card>

            <Card>
            <CardHeader className='items-center text-center pb-2'>
              {summaryIcon}
              <CardTitle className="font-headline text-xl pt-2">{summaryTitle}</CardTitle>
            </CardHeader>
            <CardContent className="text-center">
                <p className="text-sm text-muted-foreground">{summaryDescription}</p>
            </CardContent>
          </Card>
        </div>

        {/* Kolom Kanan: Grafik Riwayat, Navigasi Fitur */}
        <div className="lg:col-span-2 space-y-8">
            <Card>
            <CardHeader>
              <div className="flex items-center gap-2">
                  <BarChart2 className="h-6 w-6 text-primary"/>
                  <CardTitle className="font-headline">Riwayat Gaji Terakhir Anda</CardTitle>
              </div>
              <CardDescription>Menampilkan 5 data gaji terakhir yang telah dihitung untuk Anda.</CardDescription>
            </CardHeader>
            <CardContent>
              {history.length > 0 ? (
                  <ResponsiveContainer width="100%" height={250}>
                      <BarChart data={chartData}>
                          <CartesianGrid vertical={false} />
                          <XAxis
                              dataKey="tanggal"
                              tickLine={false}
                              axisLine={false}
                              stroke="#888888"
                              fontSize={12}
                          />
                          <YAxis
                              stroke="#888888"
                              fontSize={12}
                              tickLine={false}
                              axisLine={false}
                              tickFormatter={(value) => `Rp${Number(value) / 1000000}jt`}
                          />
                          <Tooltip
                              cursor={{ fill: 'hsl(var(--muted))' }}
                              content={({ active, payload }) => {
                                  if (active && payload && payload.length) {
                                      const data = payload[0].payload;
                                      return (
                                          <div className="rounded-lg border bg-background p-2 shadow-sm">
                                              <div className="grid grid-cols-1 gap-1.5">
                                                  <div className="flex flex-col">
                                                      <span className="text-sm font-bold">{data.name}</span>
                                                      <span className="text-xs text-muted-foreground">({data.tanggal})</span>
                                                  </div>
                                                  <span className="text-sm font-semibold">{Number(data.gaji).toLocaleString('id-ID', { style: 'currency', currency: 'IDR' })}</span>
                                              </div>
                                          </div>
                                      );
                                  }
                                  return null;
                              }}
                          />
                          <Bar dataKey="gaji" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
                      </BarChart>
                  </ResponsiveContainer>
              ) : (
                <div className="flex flex-col items-center justify-center text-center p-8 border-2 border-dashed rounded-lg h-[250px]">
                  <BarChart2 className="h-10 w-10 text-muted-foreground mb-2" />
                  <h3 className="font-semibold">Data Riwayat Kosong</h3>
                  <p className="text-sm text-muted-foreground">Lakukan perhitungan di kalkulator untuk melihat data.</p>
                </div>
              )}
                <PayrollHistory history={history} />
            </CardContent>
          </Card>
          
          {/* Kartu Navigasi ke Halaman Lain */}
          <Card>
            <CardHeader>
                <div className="flex items-center gap-2">
                  <History className="h-6 w-6 text-primary"/>
                  <CardTitle className="font-headline">Riwayat Penggajian</CardTitle>
              </div>
              <CardDescription>Lihat, filter, dan urutkan semua riwayat penggajian yang tercatat.</CardDescription>
            </CardHeader>
            <CardContent>
              <Button asChild className="w-full">
                <Link href="/history">
                  Buka Riwayat Penggajian
                </Link>
              </Button>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader>
                <div className="flex items-center gap-2">
                  <Users className="h-6 w-6 text-primary"/>
                  <CardTitle className="font-headline">Data Karyawan</CardTitle>
              </div>
              <CardDescription>Lihat daftar semua karyawan yang terdaftar dalam sistem.</CardDescription>
            </CardHeader>
            <CardContent>
              <Button asChild className="w-full">
                <Link href="/employees">
                  Lihat Semua Data Karyawan
                </Link>
              </Button>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
                <div className="flex items-center gap-2">
                  <HelpCircle className="h-6 w-6 text-primary"/>
                  <CardTitle className="font-headline">Bantuan</CardTitle>
              </div>
              <CardDescription>Butuh bantuan? Lihat panduan singkat cara penggunaan aplikasi.</CardDescription>
            </CardHeader>
            <CardContent>
              <Button asChild className="w-full" variant="outline">
                <Link href="/help">
                  Buka Halaman Bantuan
                </Link>
              </Button>
            </CardContent>
          </Card>
        </div>

      </div>
    </main>
  );
}

// Ekspor halaman dengan HOC withAuth untuk proteksi rute.
export default withAuth(DashboardPage);
