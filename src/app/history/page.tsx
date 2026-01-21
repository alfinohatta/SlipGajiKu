'use client';

/**
 * @fileoverview Halaman Riwayat Penggajian.
 * Menampilkan seluruh riwayat perhitungan gaji yang tersimpan di localStorage.
 * Pengguna dapat melakukan filter berdasarkan nama, bulan, dan tahun, serta
 * mengurutkan data berdasarkan tanggal atau nominal gaji.
 */

import { useState, useEffect, useMemo } from 'react';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { History, ArrowUpDown } from 'lucide-react';
import type { PayrollHistoryEntry } from '@/lib/types';
import withAuth from '@/components/auth/with-auth';
import { useAuth } from '@/context/AuthContext';
import { getMonth, getYear } from 'date-fns';

/**
 * Komponen utama untuk halaman Riwayat Penggajian.
 */
function PayrollHistoryPage() {
  const { user } = useAuth();
  // State untuk menyimpan data riwayat mentah dari localStorage.
  const [history, setHistory] = useState<PayrollHistoryEntry[]>([]);
  // State untuk filter.
  const [filteredName, setFilteredName] = useState('');
  const [filteredMonth, setFilteredMonth] = useState<string>('all');
  const [filteredYear, setFilteredYear] = useState<string>('all');
  // State untuk konfigurasi pengurutan (kolom mana dan arahnya).
  const [sortConfig, setSortConfig] = useState<{ key: keyof PayrollHistoryEntry; direction: 'ascending' | 'descending' } | null>({ key: 'tanggal', direction: 'descending' });

  // `useEffect` untuk memuat riwayat dari localStorage saat komponen dimuat.
  useEffect(() => {
    const loadHistory = () => {
      try {
        const savedHistory = localStorage.getItem('payrollHistory');
        if (savedHistory) {
          const parsedHistory = JSON.parse(savedHistory);
          // Pastikan properti 'tanggal' adalah objek Date, bukan string.
          const historyWithDates = parsedHistory.map((item: any) => ({
            ...item,
            tanggal: new Date(item.tanggal),
          }));
          setHistory(historyWithDates);
        }
      } catch (error) {
        console.error("Gagal mem-parsing riwayat dari localStorage", error);
      }
    };

    loadHistory();
    // Tambahkan event listener untuk sinkronisasi data antar tab.
    window.addEventListener('storage', loadHistory);
    return () => {
      window.removeEventListener('storage', loadHistory);
    };
  }, []);

  // `useMemo` untuk mendapatkan daftar tahun unik dari data riwayat untuk filter dropdown.
  const years = useMemo(() => {
    const uniqueYears = [...new Set(history.map(item => getYear(item.tanggal)))];
    return uniqueYears.sort((a, b) => b - a); // Urutkan dari tahun terbaru.
  }, [history]);
  
  // Daftar bulan untuk filter dropdown.
  const months = [
    { value: '0', label: 'Januari' }, { value: '1', label: 'Februari' }, { value: '2', label: 'Maret' },
    { value: '3', label: 'April' }, { value: '4', label: 'Mei' }, { value: '5', label: 'Juni' },
    { value: '6', label: 'Juli' }, { value: '7', label: 'Agustus' }, { value: '8', label: 'September' },
    { value: '9', label: 'Oktober' }, { value: '10', label: 'November' }, { value: '11', label: 'Desember' }
  ];

  // `useMemo` untuk melakukan filter dan sorting pada data riwayat.
  // Ini hanya akan dijalankan kembali jika dependensinya (history atau filter/sort config) berubah.
  const sortedAndFilteredHistory = useMemo(() => {
    let filteredItems = [...history];

    // Filter berdasarkan nama.
    if (filteredName) {
      filteredItems = filteredItems.filter(item =>
        item.nama.toLowerCase().includes(filteredName.toLowerCase())
      );
    }
    
    // Filter berdasarkan tahun.
    if (filteredYear !== 'all') {
      filteredItems = filteredItems.filter(item => getYear(item.tanggal) === parseInt(filteredYear));
    }
    
    // Filter berdasarkan bulan.
    if (filteredMonth !== 'all') {
      filteredItems = filteredItems.filter(item => getMonth(item.tanggal) === parseInt(filteredMonth));
    }
    
    // Lakukan sorting jika ada konfigurasi.
    if (sortConfig !== null) {
      filteredItems.sort((a, b) => {
        const key = sortConfig.key;
        if (a[key] < b[key]) {
          return sortConfig.direction === 'ascending' ? -1 : 1;
        }
        if (a[key] > b[key]) {
          return sortConfig.direction === 'ascending' ? 1 : -1;
        }
        return 0;
      });
    }
    return filteredItems;
  }, [history, filteredName, filteredMonth, filteredYear, sortConfig]);

  /**
   * Fungsi untuk mengubah konfigurasi sorting saat header tabel di-klik.
   * @param {keyof PayrollHistoryEntry} key - Kolom yang akan diurutkan.
   */
  const requestSort = (key: keyof PayrollHistoryEntry) => {
    let direction: 'ascending' | 'descending' = 'ascending';
    // Jika kolom yang sama di-klik lagi, ubah arah sorting.
    if (sortConfig && sortConfig.key === key && sortConfig.direction === 'ascending') {
      direction = 'descending';
    }
    setSortConfig({ key, direction });
  };
  
  if (!user) return null; // Dilindungi withAuth.

  return (
    <main className="container mx-auto px-4 py-8">
      <div className="max-w-6xl mx-auto">
          <Card>
            <CardHeader>
              <div className="flex items-center gap-3">
                <History className="h-8 w-8 text-primary" />
                <div>
                  <CardTitle className="font-headline text-2xl">
                      Riwayat Penggajian
                  </CardTitle>
                  <CardDescription>Lihat dan filter semua riwayat penggajian yang telah tercatat.</CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              {/* Kontrol Filter */}
              <div className="flex flex-col md:flex-row gap-4 mb-6">
                <Input
                  placeholder="Filter berdasarkan nama..."
                  value={filteredName}
                  onChange={(e) => setFilteredName(e.target.value)}
                  className="max-w-xs"
                />
                <Select value={filteredYear} onValueChange={setFilteredYear}>
                  <SelectTrigger className="w-full md:w-[180px]">
                    <SelectValue placeholder="Filter tahun..." />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Semua Tahun</SelectItem>
                    {years.map(year => (
                      <SelectItem key={year} value={String(year)}>{year}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <Select value={filteredMonth} onValueChange={setFilteredMonth}>
                  <SelectTrigger className="w-full md:w-[180px]">
                    <SelectValue placeholder="Filter bulan..." />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Semua Bulan</SelectItem>
                    {months.map(month => (
                      <SelectItem key={month.value} value={month.value}>{month.label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Tabel Riwayat */}
              <div className="border rounded-md">
                  <Table>
                    <TableHeader>
                        <TableRow>
                        <TableHead>Nama Karyawan</TableHead>
                        <TableHead>
                          {/* Tombol untuk sorting berdasarkan tanggal */}
                          <Button variant="ghost" onClick={() => requestSort('tanggal')}>
                            Tanggal
                            <ArrowUpDown className="ml-2 h-4 w-4" />
                          </Button>
                        </TableHead>
                        <TableHead className="text-right">
                            {/* Tombol untuk sorting berdasarkan gaji bersih */}
                            <Button variant="ghost" onClick={() => requestSort('gajiBersih')}>
                            Gaji Bersih
                            <ArrowUpDown className="ml-2 h-4 w-4" />
                          </Button>
                        </TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {sortedAndFilteredHistory.length > 0 ? (
                          sortedAndFilteredHistory.map((item) => (
                          <TableRow key={item.id}>
                              <TableCell>{item.nama}</TableCell>
                              <TableCell>{new Date(item.tanggal).toLocaleDateString('id-ID', {day: '2-digit', month: 'long', year: 'numeric'})}</TableCell>
                              <TableCell className="text-right font-mono">{item.gajiBersih.toLocaleString('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 })}</TableCell>
                          </TableRow>
                          ))
                        ) : (
                          // Tampilan jika tidak ada data setelah filter.
                          <TableRow>
                              <TableCell colSpan={3} className="text-center h-24">Tidak ada data ditemukan.</TableCell>
                          </TableRow>
                        )}
                    </TableBody>
                  </Table>
              </div>
            </CardContent>
          </Card>
      </div>
    </main>
  );
}

// Ekspor halaman dengan HOC `withAuth`.
export default withAuth(PayrollHistoryPage);
