'use client';

/**
 * @fileoverview Halaman ini tidak lagi tersedia.
 */

import withAuth from '@/components/auth/with-auth';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { AlertCircle } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';

/**
 * Komponen untuk menampilkan pesan bahwa fitur tidak tersedia.
 */
function ForecastPage() {
  const { user } = useAuth();
  if (!user) return null;

  return (
    <main className="container mx-auto px-4 py-8">
      <div className="max-w-2xl mx-auto">
        <Card>
          <CardHeader className="text-center">
            <div className="mx-auto bg-destructive/10 p-3 rounded-full w-fit">
              <AlertCircle className="h-10 w-10 text-destructive" />
            </div>
            <CardTitle className="font-headline text-3xl mt-4">
              Fitur Tidak Tersedia
            </CardTitle>
            <CardDescription>
              Halaman yang Anda cari tidak lagi tersedia dalam versi aplikasi ini.
            </CardDescription>
          </CardHeader>
          <CardContent />
        </Card>
      </div>
    </main>
  );
}

// Ekspor halaman dengan HOC `withAuth`.
export default withAuth(ForecastPage);
