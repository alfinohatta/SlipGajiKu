'use client';

/**
 * @fileoverview Halaman Login untuk otentikasi pengguna.
 * Pengguna memasukkan email, password, dan kode verifikasi (captcha) untuk masuk.
 */

import { useState, useEffect, useActionState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Loader2, AlertTriangle, Eye, EyeOff, RefreshCw } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import type { LoginState } from '@/lib/types';
import { login } from '@/lib/actions';
import { Skeleton } from '@/components/ui/skeleton';

// State awal untuk hook useActionState.
const initialState: LoginState = { status: 'idle' };

export default function LoginPage() {
  const router = useRouter();
  const { user, login: contextLogin } = useAuth();
  // `useActionState` untuk mengelola state form (pending, error, success) secara deklaratif.
  const [state, formAction, isPending] = useActionState(login, initialState);
  const [showPassword, setShowPassword] = useState(false);
  const [isClient, setIsClient] = useState(false); // Untuk menandai rendering sisi klien

  // State untuk teks captcha.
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

  /**
   * Memperbarui teks captcha dengan yang baru.
   */
  const refreshCaptcha = () => {
    setCaptchaText(generateCaptchaText());
  };
  
  // `useEffect` untuk menghasilkan captcha saat komponen pertama kali dirender di klien.
  useEffect(() => {
    refreshCaptcha();
    setIsClient(true);
  }, []);

  // `useEffect` untuk menangani efek setelah aksi login selesai.
  useEffect(() => {
    // Jika login berhasil, panggil contextLogin untuk menyimpan sesi dan alihkan ke dashboard.
    if (state.status === 'success' && state.user) {
      contextLogin(state.user);
      router.push('/');
    }
    // Jika terjadi error, refresh captcha agar pengguna tidak perlu memasukkan captcha yang sama.
    if (state.status === 'error') {
      refreshCaptcha();
    }
  }, [state, contextLogin, router]);

  // Jika pengguna sudah login (misalnya, membuka tab baru), langsung alihkan ke dashboard.
  useEffect(() => {
    if (user) {
      router.push('/');
    }
  }, [user, router]);

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <CardTitle className="font-headline text-2xl">Masuk</CardTitle>
          <CardDescription>Silakan masukkan email dan sandi Anda.</CardDescription>
        </CardHeader>
        <CardContent>
          <form action={formAction} className="space-y-6">
            {/* Input tersembunyi untuk mengirim teks captcha yang diharapkan ke server action. */}
            <input type="hidden" name="expectedCaptcha" value={captchaText} />

            {/* Tampilkan pesan error global jika ada. */}
            {state.status === 'error' && state.message && (
                <Alert variant="destructive" className="mb-4">
                    <AlertTriangle className="h-4 w-4" />
                    <AlertTitle>Login Gagal</AlertTitle>
                    <AlertDescription>{state.message}</AlertDescription>
                </Alert>
            )}

            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input id="email" name="email" type="email" placeholder="email@example.com" required />
              {/* Tampilkan pesan error spesifik untuk field email. */}
              {state.errors?.email && <p className="text-sm text-destructive">{state.errors.email[0]}</p>}
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="password">Sandi</Label>
              <div className="relative">
                <Input id="password" name="password" type={showPassword ? "text" : "password"} required />
                <Button type="button" variant="ghost" size="icon" className="absolute right-1 top-1/2 -translate-y-1/2 h-7 w-7" onClick={() => setShowPassword(!showPassword)}>
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  <span className="sr-only">{showPassword ? 'Sembunyikan' : 'Tampilkan'} sandi</span>
                </Button>
              </div>
               {state.errors?.password && <p className="text-sm text-destructive">{state.errors.password[0]}</p>}
            </div>

            <div className="space-y-2">
            {isClient ? (
                // Tampilkan captcha jika sudah di sisi klien.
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
                // Tampilkan skeleton loading selama SSR/pre-rendering.
                <>
                  <Label>Verifikasi</Label>
                  <div className="flex items-center gap-2 h-10">
                    <Skeleton className="h-full w-full" />
                  </div>
                </>
              )}
            </div>
            
            <Button type="submit" className="w-full font-semibold" disabled={isPending}>
              {isPending ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Memeriksa...</> : 'Login'}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
