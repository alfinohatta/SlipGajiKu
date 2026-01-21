'use client';

/**
 * @fileoverview Halaman Kalkulator Gaji, fitur inti dari aplikasi.
 * Pengguna (admin/HR) dapat memilih karyawan, memasukkan data variabel seperti lembur dan pinjaman,
 * lalu menghitung slip gaji. Hasilnya dapat dipratinjau, diekspor ke PDF, atau dikirim
 * melalui email dan WhatsApp.
 */

import { useState, useEffect, useMemo, useActionState } from 'react';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { FileText, Loader2, Mail, MessageCircle, AlertTriangle, CheckCircle, RefreshCw } from 'lucide-react';
import { calculatePayroll } from '@/lib/actions';
import type { PayrollState, PayrollHistoryEntry, Employee } from '@/lib/types';
import { employees } from '@/lib/data';
import withAuth from '@/components/auth/with-auth';
import { useAuth } from '@/context/AuthContext';
import { cn } from '@/lib/utils';
import { DialogClose } from '@radix-ui/react-dialog';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';
import { Skeleton } from '@/components/ui/skeleton';

// State awal untuk hook useActionState yang menangani form kalkulator.
const initialState: PayrollState = { status: 'idle' };

/**
 * Komponen untuk menampilkan logo perusahaan.
 */
const CompanyLogo = () => (
    <div className="flex items-center gap-3 text-black">
      <svg
        className="size-8"
        viewBox="0 0 84 84"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <path
          d="M39.3171 0L0 22.581V68.1399L39.3171 45.559V0Z"
          fill="black"
        />
        <path
          d="M44.6829 0L84 22.581V68.1399L44.6829 45.559V0Z"
          fill="black"
        />
        <path
          d="M42 84L84 61.419V72.7101L42 95.2911V84Z"
          opacity="0.5"
        />
        <path
          d="M42 84L0 61.419V72.7101L42 95.2911V84Z"
          opacity="0.5"
        />
        <path
          d="M84 22.721L42 45.4419L0 22.721L42 0L84 22.721Z"
          fill="black"
        />
      </svg>
      <span className="text-2xl font-bold font-headline">SlipGajiKu Corp</span>
    </div>
);


/**
 * Komponen yang merender detail slip gaji. Ini adalah template visual
 * yang akan digunakan baik untuk tampilan di web maupun untuk dicetak ke PDF.
 * @param {object} props - Props komponen.
 * @param {NonNullable<PayrollState['result']>} props.result - Objek hasil perhitungan gaji.
 * @param {Employee} props.employee - Objek data karyawan terkait.
 */
const SlipDetails = ({ result, employee }: { result: NonNullable<PayrollState['result']>, employee: Employee }) => {
    const payrollDate = new Date().toLocaleDateString('id-ID', { year: 'numeric', month: 'long', day: 'numeric' });
    const payrollPeriod = new Date().toLocaleString('id-ID', { month: 'long', year: 'numeric' });
    
    // Komponen helper untuk baris detail (label dan nilai).
    const DetailRow = ({ label, value, isTotal = false }: { label: React.ReactNode, value: React.ReactNode, isTotal?: boolean }) => (
        <div className={cn(
            "grid grid-cols-2 items-center py-2", 
            !isTotal && "border-b border-gray-200",
            isTotal && "font-bold text-base bg-gray-50 -mx-4 px-4"
        )}>
            <span>{label}</span>
            <span className="text-right font-mono">{value}</span>
        </div>
    );
    
    return (
      // Kontainer utama slip gaji dengan layout vertikal.
      <div className="space-y-6 text-sm text-gray-800">
        {/* Header Slip Gaji */}
        <header className="flex justify-between items-start pb-6 border-b-2 border-black">
            <CompanyLogo />
            <div>
              <h2 className="font-headline text-4xl font-bold">Slip Gaji</h2>
                <div className="mt-2 text-xs">
                    <div className="grid grid-cols-[auto_1fr] gap-x-2">
                        <span className="font-semibold text-gray-600">No. Slip:</span>
                        <span className="font-mono text-gray-800">{result.slipId}</span>
                        <span className="font-semibold text-gray-600">Periode:</span>
                        <span className="font-mono text-gray-800">{payrollPeriod}</span>
                    </div>
                </div>
            </div>
        </header>

        <main className="mt-8">
            {/* Detail Karyawan */}
            <div className="grid grid-cols-2 gap-x-12 gap-y-4 mb-8">
              <div><p className="text-gray-500">Nama Karyawan</p><p className="font-semibold text-base">{result.employeeName}</p></div>
              <div><p className="text-gray-500">Jabatan</p><p className="font-semibold text-base">{result.jobPosition}</p></div>
              <div><p className="text-gray-500">NIK</p><p className="font-semibold text-base">{employee.nik}</p></div>
              <div><p className="text-gray-500">Tanggal Pembayaran</p><p className="font-semibold text-base">{payrollDate}</p></div>
            </div>
            
            {/* Grid untuk Pendapatan & Potongan */}
            <div className="grid md:grid-cols-2 gap-x-12">
                {/* Rincian Pendapatan */}
                <div className="space-y-2 mb-6">
                  <h3 className="font-semibold text-base mb-2 border-b-2 border-gray-300 pb-2">Rincian Pendapatan</h3>
                  <DetailRow 
                    label="Gaji Pokok"
                    value={result.basicSalary.toLocaleString('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 })} 
                  />
                  <DetailRow 
                    label="Bonus Kinerja"
                    value={result.bonus.toLocaleString('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 })} 
                  />
                  <DetailRow 
                    label={<>Uang Lembur <span className='text-gray-500'>({result.overtimeHours} jam)</span></>}
                    value={result.overtimePay.toLocaleString('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 })} 
                  />
                  <DetailRow 
                    label="TOTAL PENDAPATAN"
                    value={result.totalIncome.toLocaleString('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 })}
                    isTotal={true}
                  />
                </div>

                {/* Rincian Potongan */}
                <div className="space-y-2 mb-8">
                  <h3 className="font-semibold text-base mb-2 border-b-2 border-gray-300 pb-2">Rincian Potongan</h3>
                  <DetailRow 
                    label="Pinjaman Karyawan"
                    value={result.employeeLoan.toLocaleString('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 })}
                  />
                   <DetailRow 
                    label="TOTAL POTONGAN"
                    value={result.totalDeductions.toLocaleString('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 })}
                    isTotal={true}
                  />
                </div>
            </div>
            
            <Separator className="mb-6" />
            
            {/* Gaji Bersih (Take Home Pay) */}
            <div className="bg-primary/10 p-4 rounded-lg flex justify-between items-center">
              <span className="font-bold text-base font-headline text-primary">GAJI BERSIH (TAKE HOME PAY)</span>
              <span className="font-bold text-2xl font-headline font-mono text-primary">{result.netSalary.toLocaleString('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 })}</span>
            </div>
        </main>
        
        {/* Footer dengan tanda tangan */}
        <footer className="mt-12 pt-6 text-xs text-gray-500">
          <div className="flex justify-end mb-8">
            <div className="text-center w-48">
              <p className="mb-1">Jakarta, {payrollDate}</p>
              <p>Hormat kami,</p>
              {/* Tanda tangan SVG */}
              <svg className="w-36 h-16 mx-auto" viewBox="0 0 200 60" xmlns="http://www.w3.org/2000/svg">
                  <path d="M25.8,42.2C27.5,33.2,34,25,48.2,25c10.2,0,14.2,3.5,19.8,11.8c4.6,6.7,10.8,10.5,18,10.5c10.2,0,13.8-6,20.2-15.2c4.8-6.8,10-9.2,16.2-9.2c9.8,0,15.2,5.2,20,13c2.8,4.5,5.2,7,9.8,7c4.5,0,8.2-3.8,11-6.8c2.8-3,5-5.2,8.8-5.2c4.2,0,6,2.2,6,4.5c0,2.2-2.5,5.5-5.8,8.2c-4,3.2-8.2,5.8-13.2,5.8c-6.5,0-10.8-4.2-15.2-11c-5.2-8-10.8-12.2-20-12.2c-9,0-14.5,5-20.8,14c-5.2,7.2-9.5,11.2-16.5,11.2C38.8,55.8,32.2,51.8,25.8,42.2z M20,58 L180,58" stroke="#1a1a1a" fill="transparent" strokeWidth="1.5" strokeLinecap="round"/>
              </svg>
              <p className="font-bold mt-1 underline">Alfino</p>
              <p>Direktur Utama</p>
            </div>
          </div>
          <div className="text-center">
            <p className="font-semibold mt-1">SlipGajiKu Corp.</p>
            <p>Jl. Jenderal Sudirman No.Kav. 52-53, Jakarta Selatan, 12190</p>
          </div>
        </footer>
      </div>
    );
};

/**
 * Komponen pembungkus untuk hasil slip gaji, termasuk tombol aksi (PDF, Email, WhatsApp).
 * @param {object} props - Props komponen.
 * @param {NonNullable<PayrollState['result']>} props.result - Objek hasil perhitungan gaji.
 * @param {Employee | undefined} props.employee - Objek data karyawan terkait.
 */
function PayrollSlip({ result, employee }: { result: NonNullable<PayrollState['result']>, employee: Employee | undefined }) {
  const [isPrinting, setIsPrinting] = useState(false);
  
  if (!employee) return null; // Jangan render jika data karyawan tidak ada.

  const payrollPeriod = new Date().toLocaleString('id-ID', { month: 'long', year: 'numeric' });
  
  /**
   * Menangani proses pembuatan dan pengunduhan PDF dari slip gaji.
   * Menggunakan html2canvas untuk merender komponen React menjadi gambar, lalu jspdf untuk membuat PDF.
   */
  const handlePrintPdf = async () => {
    const slipElement = document.getElementById('printable-area');
    if (!slipElement || isPrinting) return;

    setIsPrinting(true);

    // Pastikan semua font sudah dimuat sebelum merender canvas.
    await document.fonts.ready;

    html2canvas(slipElement, { 
        backgroundColor: '#ffffff',
        useCORS: true, // Diperlukan jika ada gambar dari domain lain.
        scale: 2, // Tingkatkan resolusi untuk kualitas yang lebih baik.
    }).then((canvas) => {
      const imgData = canvas.toDataURL('image/png');
      
      const pdf = new jsPDF('p', 'mm', 'a4'); // Potrait, milimeter, ukuran A4.
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = pdf.internal.pageSize.getHeight();
      
      const canvasWidth = canvas.width;
      const canvasHeight = canvas.height;
      const ratio = canvasWidth / canvasHeight;
      
      // Hitung dimensi gambar agar pas di halaman PDF dengan margin.
      let width = pdfWidth - 20; // Margin 10mm kiri-kanan.
      let height = width / ratio;

      if (height > pdfHeight - 20) {
        height = pdfHeight - 20; // Margin 10mm atas-bawah.
        width = height * ratio;
      }
      
      const x = (pdfWidth - width) / 2;
      const y = 10;

      pdf.addImage(imgData, 'PNG', x, y, width, height);
      pdf.save(`slip-gaji-${result.employeeName.replace(/ /g, '_')}-${payrollPeriod.replace(/ /g, '_')}.pdf`);
    }).finally(() => {
        setIsPrinting(false);
    });
  };

  // Template teks untuk notifikasi WhatsApp.
  const whatsappText = `Yth. Bapak/Ibu ${employee.nama}, ...`;
  // Template teks untuk notifikasi Email.
  const emailBody = `Yth. Bapak/Ibu ${employee.nama}, ...`;

  return (
    <Card id="payroll-slip-content" className="bg-white">
      <CardHeader>
        <div className="flex justify-between items-start">
          <div>
            <CardTitle className="font-headline text-2xl">Hasil Perhitungan Gaji</CardTitle>
            <CardDescription>Berikut adalah rincian slip gaji untuk periode {payrollPeriod}.</CardDescription>
          </div>
          {/* Tombol Aksi: PDF, Email, WhatsApp */}
          <div className="flex gap-2 no-print">
            {/* Dialog Pratinjau & Cetak PDF */}
            <Dialog>
              <DialogTrigger asChild>
                <Button variant="outline" size="icon" title="Cetak atau Simpan sebagai PDF"><FileText className="size-4" /></Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-4xl no-print bg-gray-100">
                 <DialogHeader>
                    <DialogTitle>Pratinjau Slip Gaji</DialogTitle>
                    <DialogDescription>
                        Ini adalah pratinjau dari dokumen PDF yang akan dihasilkan.
                    </DialogDescription>
                 </DialogHeader>
                 <div className="max-h-[70vh] overflow-y-auto p-4 border rounded-md bg-white">
                    {/* Area yang akan dicetak */}
                    <div id="printable-area" className="bg-white p-10 text-black w-[210mm] min-h-[297mm] mx-auto scale-[0.9] origin-top">
                        <SlipDetails result={result} employee={employee} />
                    </div>
                 </div>
                <DialogFooter className="no-print">
                  <DialogClose asChild>
                    <Button variant="secondary">Tutup</Button>
                  </DialogClose>
                  <Button onClick={handlePrintPdf} disabled={isPrinting}>
                    {isPrinting ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Menyimpan...</> : 'Simpan sebagai PDF'}
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
            {/* Tautan untuk mengirim email */}
            <Button variant="outline" size="icon" asChild title="Kirim via Email"><a href={`mailto:${employee.email}?subject=Slip Gaji Periode ${payrollPeriod}&body=${encodeURIComponent(emailBody)}`} target="_blank"><Mail className="size-4" /></a></Button>
            {/* Tautan untuk mengirim WhatsApp */}
            <Button variant="outline" size="icon" asChild title="Kirim via WhatsApp"><a href={`https://wa.me/${employee.telepon}?text=${encodeURIComponent(whatsappText)}`} target="_blank"><MessageCircle className="size-4" /></a></Button>
          </div>
        </div>
      </CardHeader>
      <CardContent>
         {/* Tampilan detail slip gaji langsung di halaman */}
         <div className="p-6 border rounded-lg">
             <SlipDetails result={result} employee={employee} />
         </div>
      </CardContent>
    </Card>
  );
}

/**
 * Komponen utama halaman Kalkulator Gaji.
 */
function CalculatorPage() {
  const { user } = useAuth();
  // `useActionState` untuk mengelola state form kalkulator.
  const [state, formAction, isPending] = useActionState(calculatePayroll, initialState);

  const [nik, setNik] = useState('');
  // `useMemo` untuk mencari data karyawan hanya saat NIK berubah.
  const employee = useMemo(() => employees.find(e => e.nik === nik), [nik]);
  
  const [isClient, setIsClient] = useState(false);
  const [captchaText, setCaptchaText] = useState('');

  /**
   * Fungsi untuk menghasilkan string acak untuk captcha.
   * @param {number} length Panjang string captcha yang diinginkan.
   * @returns {string} String captcha acak.
   */
  const generateCaptchaText = (length = 6) => {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    let result = '';
    for (let i = 0; i < length; i++) {
      result += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return result;
  };
  const refreshCaptcha = () => { setCaptchaText(generateCaptchaText()); };
  
  // `useEffect` untuk inisialisasi di sisi klien (captcha).
  useEffect(() => {
    refreshCaptcha();
    setIsClient(true);
  }, []);

  // `useEffect` untuk menangani efek setelah perhitungan berhasil.
  useEffect(() => {
    if (state.status === 'success' && state.result) {
       try {
        // Ambil riwayat yang ada dari localStorage.
        const savedHistory = localStorage.getItem('payrollHistory') || '[]';
        let history = JSON.parse(savedHistory);
        
        // Buat entri riwayat baru.
        const newHistoryEntry: PayrollHistoryEntry = {
            id: Date.now().toString(),
            nama: state.result.employeeName,
            tanggal: new Date(),
            gajiBersih: state.result.netSalary,
        };

        // Tambahkan entri baru ke depan dan batasi riwayat hingga 5 entri.
        const updatedHistory = [newHistoryEntry, ...history.slice(0, 4)];
        localStorage.setItem('payrollHistory', JSON.stringify(updatedHistory));
        // Kirim event 'storage' untuk memberitahu tab/jendela lain tentang perubahan.
        window.dispatchEvent(new Event('storage'));
      } catch (error) {
        console.error("Gagal memperbarui riwayat di localStorage", error);
      }
      refreshCaptcha(); // Refresh captcha setelah berhasil.
    } else if (state.status === 'error') {
      refreshCaptcha(); // Refresh captcha jika gagal.
    }
  }, [state]); // Dijalankan setiap kali `state` berubah.

  const overtimeHours = Array.from({ length: 15 }, (_, i) => i + 1);

  if (!user) return null; // Dilindungi oleh withAuth

  return (
    <main className="container mx-auto px-4 py-8">
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
        {/* Kolom Kiri: Form Kalkulator */}
        <div className="lg:col-span-2 no-print">
          <Card>
            <CardHeader>
              <CardTitle className="font-headline text-2xl">Kalkulator Gaji</CardTitle>
              <CardDescription>Masukkan NIK karyawan untuk menghitung gaji.</CardDescription>
            </CardHeader>
            <CardContent>
              <form action={formAction} className="space-y-6">
                <input type="hidden" name="expectedCaptcha" value={captchaText} />

                <div className="space-y-2">
                  <Label htmlFor="nik">NIK (Nomor Induk Karyawan)</Label>
                  <Input id="nik" name="nik" placeholder="Contoh: 12345" value={nik} onChange={(e) => setNik(e.target.value)} required />
                  {state.errors?.nik && <p className="text-sm text-destructive">{state.errors.nik[0]}</p>}
                </div>
                
                {/* Field yang otomatis terisi berdasarkan NIK */}
                <div className="space-y-2">
                  <Label>Nama Karyawan</Label>
                  <Input value={employee?.nama || ''} disabled />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Jabatan</Label>
                    <Input value={employee?.jabatan || ''} disabled />
                  </div>
                  <div className="space-y-2">
                    <Label>Gaji Pokok</Label>
                    <Input value={employee ? employee.gajiPokok.toLocaleString('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }) : ''} disabled />
                  </div>
                </div>

                {/* Field input variabel */}
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="overtimeHours">Jam Lembur (Bulan Ini)</Label>
                    <Select name="overtimeHours" defaultValue="0">
                      <SelectTrigger id="overtimeHours">
                        <SelectValue placeholder="Pilih jam lembur" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="0">0 Jam</SelectItem>
                        {overtimeHours.map(hour => <SelectItem key={hour} value={String(hour)}>{hour} Jam</SelectItem>)}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="employeeLoan">Pinjaman Karyawan (IDR)</Label>
                    <Input id="employeeLoan" name="employeeLoan" type="number" placeholder="Contoh: 500000" defaultValue="0" />
                      {state.errors?.employeeLoan && <p className="text-sm text-destructive">{state.errors.employeeLoan[0]}</p>}
                  </div>
                </div>

                {/* Field Captcha */}
                <div className="space-y-2">
                {isClient ? (
                    <>
                      <Label htmlFor="captcha">Kode Verifikasi</Label>
                      <div className="flex items-center gap-2">
                          <div className="flex-1 h-10 flex items-center justify-center bg-muted border border-border rounded-md">
                              <p className="font-captcha text-2xl select-none text-foreground">{captchaText}</p>
                          </div>
                          <Button type="button" variant="outline" size="icon" onClick={refreshCaptcha}>
                              <RefreshCw className="h-4 w-4" />
                              <span className="sr-only">Refresh Captcha</span>
                          </Button>
                      </div>
                      <Input id="captcha" name="captcha" type="text" placeholder="Masukkan kode di atas" required className="mt-2" />
                      {state.errors?.captcha && <p className="text-sm text-destructive">{state.errors.captcha[0]}</p>}
                    </>
                  ) : (
                    <>
                      <Label>Verifikasi</Label>
                      <div className="flex items-center gap-2 h-10">
                        <Skeleton className="h-full w-full" />
                      </div>
                    </>
                  )}
                </div>
                
                <Button type="submit" className="w-full font-semibold" disabled={isPending || !nik}>
                  {isPending ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Menghitung...</> : 'Hitung Gaji'}
                </Button>
              </form>
            </CardContent>
          </Card>
        </div>
        
        {/* Kolom Kanan: Hasil Perhitungan */}
        <div className="lg:col-span-3">
            {/* Tampilkan pesan error global */}
            {state.status === 'error' && state.message && (
              <Alert variant="destructive" className="mb-4 no-print">
                  <AlertTriangle className="h-4 w-4" />
                  <AlertTitle>Gagal</AlertTitle>
                  <AlertDescription>{state.message}</AlertDescription>
              </Alert>
          )}
            {/* Tampilkan pesan sukses */}
            {state.status === 'success' && (
              <Alert variant="default" className="mb-4 bg-green-100 border-green-300 text-green-800 no-print">
                  <CheckCircle className="h-4 w-4 text-green-600" />
                  <AlertTitle>Berhasil</AlertTitle>
                  <AlertDescription>Slip gaji telah berhasil dibuat.</AlertDescription>
              </Alert>
          )}
          
          {/* Tampilkan komponen slip gaji jika perhitungan berhasil */}
          {state.status === 'success' && state.result && (
            <PayrollSlip result={state.result} employee={employees.find(e => e.nik === nik)} />
          )}
        </div>
      </div>
    </main>
  );
}

// Ekspor halaman dengan proteksi otentikasi.
export default withAuth(CalculatorPage);
