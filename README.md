# SlipGajiKu - Aplikasi Penggajian Modern

![React](https://img.shields.io/badge/react-%2320232a.svg?style=for-the-badge&logo=react&logoColor=%2361DAFB)
![Next JS](https://img.shields.io/badge/Next-black?style=for-the-badge&logo=next.js&logoColor=white)
![TailwindCSS](https://img.shields.io/badge/tailwindcss-%2338B2AC.svg?style=for-the-badge&logo=tailwind-css&logoColor=white)
![ShadCN UI](https://img.shields.io/badge/shadcn%2Fui-black?style=for-the-badge&logo=shadcnui&logoColor=white)
![TypeScript](https://img.shields.io/badge/typescript-%23007ACC.svg?style=for-the-badge&logo=typescript&logoColor=white)

SlipGajiKu adalah aplikasi web modern yang dirancang untuk menyederhanakan dan mengotomatiskan proses penggajian karyawan. Dibangun dengan tumpukan teknologi modern, aplikasi ini berfokus pada efisiensi, transparansi, dan pengalaman pengguna yang intuitif.

## Daftar Isi

- [Tentang Proyek](#tentang-proyek)
  - [Fitur Utama](#fitur-utama)
  - [Tujuan Proyek](#tujuan-proyek)
- [Arsitektur](#arsitektur)
  - [Diagram Alur Data](#diagram-alur-data)
  - [Penjelasan Komponen](#penjelasan-komponen)
- [Tumpukan Teknologi](#tumpukan-teknologi)
- [Struktur Proyek](#struktur-proyek)
- [Panduan Pengembangan Lokal](#panduan-pengembangan-lokal)
  - [Prasyarat](#prasyarat)
  - [Instalasi](#instalasi)
  - [Menjalankan Aplikasi](#menjalankan-aplikasi)

## Tentang Proyek

Proyek ini bertujuan untuk mengubah proses penggajian yang seringkali manual dan rentan kesalahan menjadi sistem yang efisien dan transparan. Dengan antarmuka yang bersih dan modern, SlipGajiKu membantu departemen HR dalam mengelola gaji, bonus, dan lembur dengan lebih mudah.

### Fitur Utama

- **Kalkulator Gaji Dinamis**: Menghitung gaji bersih secara otomatis berdasarkan gaji pokok, jam lembur, bonus, dan potongan.
- **Manajemen Data Karyawan**: Mengelola data karyawan statis yang digunakan di seluruh aplikasi.
- **Ekspor & Kirim Slip Gaji**: Hasil perhitungan dapat diekspor ke PDF atau dikirim langsung melalui Email dan WhatsApp.
- **Riwayat Penggajian**: Menyimpan dan menampilkan riwayat semua perhitungan gaji yang pernah dilakukan, dengan fitur filter dan sortir.
- **Otentikasi Pengguna**: Sistem login yang aman untuk melindungi akses ke data penggajian.

### Tujuan Proyek

- **Efisiensi Operasional**: Mengurangi waktu dan upaya yang dibutuhkan untuk menghitung dan mendistribusikan slip gaji.
- **Transparansi**: Memberikan rincian perhitungan yang jelas dan mudah dipahami bagi karyawan dan manajemen.
- **Pengalaman Pengguna Modern**: Menghadirkan antarmuka yang bersih, responsif, dan mudah digunakan.

## Arsitektur

Aplikasi ini dibangun menggunakan arsitektur Next.js App Router, yang mengutamakan Server Components untuk rendering di sisi server dan performa optimal.

### Diagram Alur Data

Diagram berikut mengilustrasikan alur data dan interaksi antar komponen utama dalam aplikasi.

```mermaid
graph TD
    subgraph Browser
        A[Client Components (React)]
        B[Tampilan (HTML/CSS)]
    end

    subgraph Server
        C[Next.js App Router]
        D[Server Components (React)]
        E[Server Actions]
    end
    
    subgraph Penyimpanan
      F[Static Data (src/lib/data.ts)]
      G[Local Storage (Sesi & Riwayat)]
    end

    A -- Interaksi Pengguna (e.g., Klik Tombol) --> E;
    C -- Merender --> D;
    D -- Menampilkan Data --> B;
    E -- Memproses Logika Bisnis --> E;
    E -- Membaca Data --> F;
    E -- Mengembalikan Hasil --> A;
    A -- Memperbarui UI & Menyimpan ke --> G;
    A -- Membaca Data dari --> G;

```

### Penjelasan Komponen

1.  **Client & Server Components (Next.js)**: Antarmuka pengguna dibangun dengan React. Halaman dirender di server menggunakan Server Components untuk kecepatan, sementara interaktivitas ditangani oleh Client Components.
2.  **Server Actions**: Semua logika bisnis, seperti proses login dan kalkulasi gaji, dijalankan di server melalui Server Actions. Ini memastikan keamanan dan memisahkan logika dari tampilan.
3.  **Static Data**: Data karyawan saat ini disimpan secara statis dalam file `src/lib/data.ts` sebagai pengganti database.
4.  **Local Storage**: Sesi login pengguna dan riwayat penggajian disimpan di Local Storage browser untuk persistensi di sisi klien.

## Tumpukan Teknologi

Aplikasi ini dibangun menggunakan tumpukan teknologi modern yang berfokus pada performa, skalabilitas, dan pengalaman pengembang.

*   **[Next.js](https://nextjs.org/)**: Framework React untuk aplikasi web siap produksi dengan App Router.
*   **[React](https://reactjs.org/)**: Pustaka JavaScript untuk membangun antarmuka pengguna yang interaktif.
*   **[Tailwind CSS](https://tailwindcss.com/)**: Framework CSS utility-first untuk desain yang cepat dan kustom.
*   **[ShadCN UI](https://ui.shadcn.com/)**: Kumpulan komponen UI yang dapat digunakan kembali, dibangun di atas Radix UI dan Tailwind CSS.
*   **[TypeScript](https://www.typescriptlang.org/)**: Superset JavaScript yang menambahkan pengetikan statis untuk meningkatkan kualitas dan manutenabilitas kode.
*   **[Lucide React](https://lucide.dev/)**: Pustaka ikon yang simpel dan konsisten.
*   **[Zod](https://zod.dev/)**: Pustaka validasi skema TypeScript-first untuk memastikan keamanan tipe data.

## Struktur Proyek

Struktur folder proyek ini diatur untuk menjaga keterbacaan dan skalabilitas.

```
.
├── src
│   ├── app/                # Halaman & Rute (Next.js App Router)
│   ├── components/         # Komponen React (UI, Layout, Auth)
│   ├── context/            # React Context untuk manajemen state (AuthContext)
│   └── lib/                # Fungsi utilitas, data statis, dan definisi tipe
├── .env                    # File kosong, tidak ada API key yang dibutuhkan
├── next.config.ts          # Konfigurasi Next.js
└── tailwind.config.ts      # Konfigurasi Tailwind CSS
```

## Panduan Pengembangan Lokal

Ikuti langkah-langkah berikut untuk menginstal dan menjalankan proyek ini di lingkungan lokal Anda.

### Prasyarat

-   [Node.js](https://nodejs.org/) (v18 atau lebih baru)
-   [npm](https://www.npmjs.com/) atau [Yarn](https://yarnpkg.com/)

### Instalasi

1.  **Clone repositori ini:**
    ```bash
    git clone https://github.com/nama-anda/slipgajiku.git
    cd slipgajiku
    ```

2.  **Instal semua dependensi:**
    ```bash
    npm install
    ```

### Menjalankan Aplikasi

1.  **Jalankan server pengembangan:**
    ```bash
    npm run dev
    ```

2.  **Buka di browser:**
    Buka [http://localhost:9002](http://localhost:9002) di browser Anda untuk melihat aplikasi berjalan.

Aplikasi ini tidak memerlukan konfigurasi variabel lingkungan (`.env`) karena tidak terhubung ke layanan eksternal yang memerlukan API key.
