'use client';
/**
 * @fileoverview Halaman Data Karyawan.
 * Menampilkan daftar semua karyawan yang terdaftar dalam sistem dalam bentuk tabel sederhana.
 */

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Users } from 'lucide-react';
import { employees } from '@/lib/data';
import withAuth from '@/components/auth/with-auth';
import { useAuth } from '@/context/AuthContext';

/**
 * Komponen utama untuk halaman Daftar Karyawan.
 */
function EmployeesPage() {
  // Mengambil data pengguna dari context untuk memastikan sesi aktif.
  const { user } = useAuth();

  // Halaman ini dilindungi oleh HOC `withAuth`, jadi `user` akan selalu ada.
  // Pengecekan ini sebagai lapisan pengaman tambahan.
  if (!user) return null;

  return (
    <main className="container mx-auto px-4 py-8">
      <div className="max-w-4xl mx-auto">
          <Card>
            <CardHeader>
              <div className="flex items-center gap-3">
                <Users className="h-8 w-8 text-primary" />
                <div>
                  <CardTitle className="font-headline text-2xl">
                      Daftar Karyawan
                  </CardTitle>
                  <CardDescription>Berikut adalah daftar semua karyawan yang terdaftar di sistem.</CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="border rounded-md">
                  <Table>
                  <TableHeader>
                      <TableRow>
                      <TableHead>Nama</TableHead>
                      <TableHead>Jabatan</TableHead>
                      </TableRow>
                  </TableHeader>
                  <TableBody>
                      {/* Melakukan iterasi pada data karyawan dan merender setiap baris tabel. */}
                      {employees.map((employee) => (
                      <TableRow key={employee.nik}>
                          <TableCell>{employee.nama}</TableCell>
                          <TableCell>{employee.jabatan}</TableCell>
                      </TableRow>
                      ))}
                  </TableBody>
                  </Table>
              </div>
            </CardContent>
          </Card>
      </div>
    </main>
  );
}

// Ekspor halaman dengan HOC `withAuth` untuk memastikan hanya pengguna terotentikasi yang bisa mengakses.
export default withAuth(EmployeesPage);
