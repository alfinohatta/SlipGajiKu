
'use client';

/**
 * @fileoverview Halaman Bantuan yang berisi panduan penggunaan aplikasi.
 * Menggunakan komponen Accordion untuk menyajikan informasi dalam format tanya-jawab (FAQ)
 * yang mudah dinavigasi.
 */

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { HelpCircle, FileText, BarChart2, Lock, Users } from 'lucide-react';
import withAuth from '@/components/auth/with-auth';
import { useAuth } from '@/context/AuthContext';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';

/**
 * Komponen utama untuk Halaman Bantuan.
 */
function HelpPage() {
  const { user } = useAuth();

  // Dilindungi oleh withAuth, user akan selalu ada.
  if (!user) return null;

  return (
    <main className="container mx-auto px-4 py-8">
      <div className="max-w-3xl mx-auto">
          <Card>
            <CardHeader>
              <div className="flex items-center gap-3">
                <HelpCircle className="h-8 w-8 text-primary" />
                <div>
                  <CardTitle className="font-headline text-2xl">
                      Halaman Bantuan
                  </CardTitle>
                  <CardDescription>Panduan lengkap cara menggunakan semua fitur di aplikasi SlipGajiKu.</CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              {/* Komponen Accordion untuk menampilkan daftar panduan */}
              <Accordion type="single" collapsible className="w-full" defaultValue="item-1">
                <AccordionItem value="item-1">
                  <AccordionTrigger>
                      <div className="flex items-center gap-3 font-semibold">
                          <FileText className="h-5 w-5 text-primary" />
                          <span>1. Membuat dan Mengelola Slip Gaji</span>
                      </div>
                  </AccordionTrigger>
                  <AccordionContent className="pl-10 text-muted-foreground space-y-2">
                    <p>
                      Fitur utama aplikasi adalah membuat slip gaji. Masuk ke menu <strong>Kalkulator Gaji</strong> dari Dashboard. Pilih atau masukkan NIK karyawan, tentukan jumlah jam lembur, dan isi nominal pinjaman (jika ada). Setelah mengisi kode verifikasi, klik "Hitung Gaji".
                    </p>
                    <p>
                      Slip gaji akan langsung dibuat. Anda dapat melihat pratinjau, mengunduhnya sebagai PDF, atau langsung mengirimkannya melalui Email dan WhatsApp dengan pesan yang sudah diformat secara profesional.
                    </p>
                  </AccordionContent>
                </AccordionItem>

                <AccordionItem value="item-2">
                  <AccordionTrigger>
                      <div className="flex items-center gap-3 font-semibold">
                          <BarChart2 className="h-5 w-5 text-primary" />
                          <span>2. Memahami Dashboard Anda</span>
                      </div>
                  </AccordionTrigger>
                  <AccordionContent className="pl-10 text-muted-foreground space-y-2">
                    <p>
                      Dashboard adalah pusat informasi Anda. Di sini Anda bisa melihat ringkasan performa gaji terakhir (apakah <strong>Naik, Turun,</strong> atau <strong>Stabil</strong>), grafik riwayat 5 perhitungan gaji terakhir, dan tabel riwayat perhitungan terbaru.
                    </p>
                      <p>
                      Dari Dashboard, Anda juga bisa mengakses semua fitur utama lainnya seperti Kalkulator, Riwayat, dan halaman Bantuan ini.
                    </p>
                  </AccordionContent>
                </AccordionItem>

                  <AccordionItem value="item-3">
                  <AccordionTrigger>
                      <div className="flex items-center gap-3 font-semibold">
                          <Users className="h-5 w-5 text-primary" />
                          <span>3. Melihat Riwayat Penggajian & Data Karyawan</span>
                      </div>
                  </AccordionTrigger>
                  <AccordionContent className="pl-10 text-muted-foreground space-y-2">
                      <p>
                          Buka halaman <strong>Riwayat Penggajian</strong> untuk melihat arsip lengkap semua slip gaji yang pernah dibuat. Anda dapat mencari berdasarkan nama, memfilter berdasarkan bulan dan tahun, serta mengurutkan data berdasarkan tanggal atau nominal gaji.
                      </p>
                      <p>
                          Halaman <strong>Data Karyawan</strong> berisi daftar semua karyawan yang terdaftar di sistem, lengkap dengan nama dan jabatannya.
                      </p>
                  </AccordionContent>
                </AccordionItem>

                  <AccordionItem value="item-4">
                  <AccordionTrigger>
                      <div className="flex items-center gap-3 font-semibold">
                          <Lock className="h-5 w-5 text-primary" />
                          <span>4. Privasi dan Keamanan Data</span>
                      </div>
                  </AccordionTrigger>
                  <AccordionContent className="pl-10 text-muted-foreground space-y-2">
                    <p>
                      Privasi Anda adalah prioritas. Semua data sensitif seperti riwayat penggajian dan detail login Anda disimpan secara aman di <strong>penyimpanan lokal browser Anda (local storage)</strong>, bukan di server. Ini berarti hanya Anda yang dapat mengaksesnya dari perangkat yang Anda gunakan.
                    </p>
                      <p>
                      Aplikasi ini dirancang untuk <strong>satu pengguna per sesi login</strong>. Untuk menjaga keamanan, selalu gunakan tombol <strong>Keluar</strong> setelah selesai menggunakan aplikasi, terutama jika Anda berada di perangkat bersama.
                    </p>
                  </AccordionContent>
                </AccordionItem>
              </Accordion>
              <div className="mt-8 text-center text-sm text-muted-foreground">
                  <p>Jika Anda menemukan masalah atau memiliki pertanyaan lebih lanjut, silakan hubungi tim support.</p>
              </div>
            </CardContent>
          </Card>
      </div>
    </main>
  );
}

// Ekspor halaman dengan proteksi otentikasi.
export default withAuth(HelpPage);
