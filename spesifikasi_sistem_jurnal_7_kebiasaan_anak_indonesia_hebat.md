# Blueprint Sistem: Jurnal Harian 7 Kebiasaan Anak Indonesia Hebat
**Instansi:** SMP Negeri 7 Bulukumba  
**Tagline:** *Teman baik untuk kebiasaan hebatmu — Satu hari, satu langkah menuju kebiasaan hebat. 🌱*  
**Tech Stack:** React.js (Frontend) + Supabase (Auth, PostgreSQL Database, & Row Level Security)

---

## 1. Ringkasan Sistem & Tujuan

Aplikasi web ini digunakan oleh siswa **SMP Negeri 7 Bulukumba** untuk mengisi jurnal harian **7 Kebiasaan Anak Indonesia Hebat**, serta digunakan oleh **Wali Kelas / Guru BK / Admin Sekolah** untuk memantau kepatuhan pengisian, melihat grafik perkembangan kebiasaan, dan mengunduh laporan rekapitulasi.

### Prinsip Utama Pengembangan
1. **Mobile-First & Ringan:** Siswa mengakses jurnal terutama lewat ponsel; tampilan harus bersih, cepat dimuat, dan ramah kuota.
2. **Satu Siswa Satu Jurnal per Hari:** Mencegah entri ganda di tanggal yang sama (`upsert` pada tanggal hari berjalan sesuai zona waktu WITA / `Asia/Makassar`).
3. **Isolasi Data per Wali Kelas:** Setiap wali kelas memiliki akun login dan hanya dapat melihat, memantau, serta mengekspor data murid pada kelas yang diampunya (misal: Wali Kelas 7A hanya mengakses data Kelas 7A).
4. **Satu File Excel Lengkap untuk Laporan Admin:** Ekspor laporan dari dashboard guru/admin menghasilkan **1 file `.xlsx`** yang terdiri dari *sheet* **Rekapitulasi & Chart** serta *sheet* **Data Mentah Harian**.

---

## 2. Arsitektur Aplikasi & Tech Stack

### A. Frontend (React.js)
* **Framework / Bundler:** React.js (Vite + Tailwind CSS direkomendasikan untuk tampilan cepat dan responsif).
* **Client SDK:** `@supabase/supabase-js` untuk autentikasi guru/wali kelas dan operasi CRUD data jurnal.
* **Visualisasi Grafik (Admin):** `chart.js` / `react-chartjs-2` atau `recharts` untuk menampilkan grafik statistik 7 kebiasaan dan merender gambar grafik untuk disisipkan ke Excel.
* **Ekspor 1 File Excel Lengkap:** `exceljs` + `file-saver` untuk membuat file `.xlsx` multi-sheet dengan styling tabel rapi dan gambar/chart tersemat di dalamnya.

### B. Backend & Database (Supabase)
* **Supabase Auth:** Mengelola login Wali Kelas, BK, dan Admin Sekolah (Email/NIP + Password).
* **PostgreSQL Database:** Menyimpan data profil guru, pemetaan kelas wali kelas, master data siswa terstandarisasi, jurnal harian, serta detail pilihan ganda (ibadah, mata pelajaran + materi, dan bermasyarakat).
* **Row Level Security (RLS):** Menjamin di level database bahwa wali kelas hanya bisa membaca/mengelola data siswa dan jurnal di kelasnya masing-masing.

---

## 3. Spesifikasi Halaman & Alur Pengguna

### A. Halaman Pengisian Jurnal Siswa (Publik / Pemilihan Profil Siswa)
* **Header:**
  * Identitas: **SMP NEGERI 7 BULUKUMBA**
  * Subjudul: *Teman baik untuk kebiasaan hebatmu*
  * Judul Form: **Catatan hari ini ✨ — Jurnal Harian 7 Kebiasaan Anak Indonesia Hebat**
  * Tanggal otomatis berbahasa Indonesia (contoh: `Selasa, 8 Desember 2026`, mengikuti waktu WITA).
  * Identitas siswa aktif (contoh: `r · Kelas 7A`) melalui pemilih kelas & nama siswa dari database `students` (agar nama terstandarisasi tanpa typo).

* **7 Item Kebiasaan (Form Input):**
  1. **01 ⏰ Bangun Pagi** *(Single-choice, wajib)*
     * Pilihan jam: `03.00`, `03.30`, `04.00`, `04.30`, `05.00`, `05.30`, `06.00`, `06.30`, `07.00`.
  2. **02 🕌 Beribadah** *(Multi-choice)*
     * Pilihan ibadah: `Subuh`, `Dzuhur`, `Ashar`, `Maghrib`, `Isya`.
  3. **03 🏃 Berolahraga** *(Single-choice, wajib)*
     * Pilihan: `🏃 Olahraga` atau `🛋️ Tidak olahraga` (opsional: catatan jenis olahraga singkat jika memilih Olahraga).
  4. **04 🍱 Makan Sehat & Bergizi** *(Single-choice, wajib)*
     * Pilihan: `🍱 MBG dari sekolah` atau `🥦 Non MBG / membawa sendiri` (opsional: catatan menu makanan singkat).
  5. **05 📚 Gemar Belajar** *(Multi-choice + Input Materi Dinamis)*
     * Pilihan mata pelajaran: `Matematika`, `Bahasa Indonesia`, `IPA`, `IPS`, `Bahasa Inggris`, `PAI`, `PPKn`, `PJOK`, `Seni Budaya`, `Prakarya`, `Informatika`, `Bahasa Daerah`, `Lainnya`.
     * **Perilaku UI:** Saat sebuah mata pelajaran dicentang/dipilih, langsung muncul kolom input teks materi di bawah/dalam kartu mapel tersebut. Jika memilih `Lainnya`, muncul input nama pelajaran/kegiatan dan input materinya.
  6. **06 🤝 Bermasyarakat** *(Multi-choice)*
     * Pilihan: `🏫 Di sekolah`, `🏠 Di lingkungan rumah` (boleh pilih salah satu atau keduanya; opsional catatan kegiatan singkat).
  7. **07 🌙 Tidur Cepat** *(Single-choice, wajib)*
     * Pilihan jam: `20.00`, `20.30`, `21.00`, `21.30`, `22.00`, `23.00`, `23.30`, `00.00`, `00.30`, `01.00`, `01.30`, `02.00`, `02.30`, `03.00`, `03.30`.

* **Aksi Simpan:**
  * Tombol **💾 Simpan Jurnal Hari Ini** melakukan validasi wajib isi, lalu menyimpan/memperbarui jurnal siswa pada tanggal hari ini (`upsert`), disertai pesan konfirmasi: *"Satu hari, satu langkah menuju kebiasaan hebat. 🌱"*.

---

### B. Halaman Login & Dashboard Wali Kelas / Admin
1. **Login Wali Kelas / Admin:**
   * Form email & password terhubung ke **Supabase Auth**.
   * Setelah berhasil login, aplikasi memuat profil guru (`profiles`) dan daftar kelas yang diampu (`teacher_classes`).
2. **Filter & Pemantauan Kelas:**
   * Wali kelas hanya melihat opsi kelas yang diampunya (misal: `7A`). Admin/BK dapat melihat seluruh kelas (`7A`, `7B`, `8A`, `8B`, `9A`, `9B`, dst.).
   * Filter berdasarkan rentang tanggal (hari ini, mingguan, bulanan, atau rentang kustom) dan pencarian nama siswa.
   * Indikator siswa yang **sudah mengisi** vs **belum mengisi** pada tanggal terpilih.
3. **Visualisasi Grafik (Chart):**
   * Grafik keaktifan pengisian per siswa / per kelas.
   * Grafik distribusi jam **Bangun Pagi** dan **Tidur Cepat** (tersimpan dalam format string `'05.30'`, `'21.30'` agar presisi).
   * Grafik persentase **Beribadah** (Subuh–Isya), **Berolahraga** (Olahraga vs Tidak), **Makan Sehat** (MBG vs Non MBG), **Bermasyarakat** (Sekolah vs Rumah), dan **Mata Pelajaran Terfavorit**.
4. **Download 1 File Excel Lengkap (`.xlsx`):**
   * Satu klik tombol **Download Laporan Excel (`.xlsx`)** menghasilkan 1 file dengan 2 *sheet*:
     * **Sheet 1 (`Rekapitulasi & Chart`):** Ringkasan periode & kelas, tabel rekap keaktifan per siswa (Total Pengisian, Hari Unik Mengisi, Persentase), tabel rekap per kelas, serta **gambar grafik/chart** yang disisipkan langsung ke dalam sheet.
     * **Sheet 2 (`Data Mentah Harian`):** Tabel seluruh catatan harian murid sesuai filter (Tanggal, Nama Lengkap Siswa, Kelas, Jam Bangun Pagi, Ibadah, Status & Detail Olahraga, Status & Detail Makanan Sehat, Daftar Mapel & Materi Belajar, Kegiatan Bermasyarakat Sekolah & Rumah, Jam Tidur).

---

## 4. Arsitektur Data & Skema Database (Supabase PostgreSQL)

### Diagram Relasi Entitas (ERD)
```text
[auth.users] (Supabase Auth)
     │ 1:1
     ▼
[profiles] ◄─────────── 1:N ─────────── [teacher_classes]
  - id (PK, FK auth.users)                  - id (PK)
  - full_name                               - teacher_id (FK -> profiles.id)
  - role (wali_kelas | admin | bk)          - class_name (7A, 7B, 8A, ...)
  - created_at                              UNIQUE (teacher_id, class_name)

[students]
  - id (PK)
  - full_name
  - display_name (opsional, misal: "r")
  - class_name (7A, 7B, ...)
  - nis (UNIQUE, opsional)
  - is_active (BOOLEAN)
  - created_at
     │ 1:N
     ▼
[daily_journals]  ◄── UNIQUE (student_id, journal_date)
  - id (PK)
  - student_id (FK -> students.id)
  - journal_date (DATE, YYYY-MM-DD)
  - wake_up_time (TEXT: '03.00' .. '07.00')
  - sport_status (TEXT: 'olahraga' | 'tidak_olahraga')
  - sport_notes (TEXT, opsional)
  - meal_type (TEXT: 'mbg' | 'non_mbg')
  - meal_notes (TEXT, opsional)
  - sleep_time (TEXT: '20.00' .. '03.30')
  - created_at, updated_at
     │
     ├──► 1:N ──► [journal_prayers]
     │               - id (PK), journal_id (FK), prayer_name ('Subuh'..'Isya')
     │               - UNIQUE (journal_id, prayer_name)
     │
     ├──► 1:N ──► [journal_study_subjects]
     │               - id (PK), journal_id (FK), subject_name, custom_subject_name, topic_notes
     │               - UNIQUE (journal_id, subject_name)
     │
     └──► 1:N ──► [journal_community_activities]
                     - id (PK), journal_id (FK), location_type ('sekolah' | 'rumah'), activity_notes
                     - UNIQUE (journal_id, location_type)
```

### Detail Struktur Tabel & Aturan Validasi

1. **`profiles`**
   * `id` (`UUID`, Primary Key, referensi `auth.users(id)` ON DELETE CASCADE)
   * `full_name` (`TEXT`, NOT NULL) — nama lengkap wali kelas / admin
   * `role` (`TEXT`, NOT NULL, default `'wali_kelas'`, validasi: `'wali_kelas'`, `'admin'`, `'bk'`)
   * `created_at` (`TIMESTAMPTZ`, default `NOW()`)

2. **`teacher_classes`**
   * `id` (`UUID`, Primary Key, default `gen_random_uuid()`)
   * `teacher_id` (`UUID`, NOT NULL, referensi `profiles(id)` ON DELETE CASCADE)
   * `class_name` (`TEXT`, NOT NULL) — contoh: `'7A'`, `'7B'`, `'8A'`, `'8B'`, `'9A'`, `'9B'`
   * *Constraint:* `UNIQUE (teacher_id, class_name)`

3. **`students`**
   * `id` (`UUID`, Primary Key, default `gen_random_uuid()`)
   * `full_name` (`TEXT`, NOT NULL) — nama baku siswa untuk mencegah duplikasi penulisan
   * `display_name` (`TEXT`, opsional) — nama panggilan/inisial di UI
   * `class_name` (`TEXT`, NOT NULL)
   * `nis` (`TEXT`, UNIQUE, opsional)
   * `is_active` (`BOOLEAN`, NOT NULL, default `TRUE`)
   * `created_at` (`TIMESTAMPTZ`, default `NOW()`)

4. **`daily_journals`**
   * `id` (`UUID`, Primary Key, default `gen_random_uuid()`)
   * `student_id` (`UUID`, NOT NULL, referensi `students(id)` ON DELETE CASCADE)
   * `journal_date` (`DATE`, NOT NULL) — tanggal jurnal format `YYYY-MM-DD` (zona waktu lokal WITA)
   * `wake_up_time` (`TEXT`, NOT NULL) — nilai valid: `'03.00'`, `'03.30'`, `'04.00'`, `'04.30'`, `'05.00'`, `'05.30'`, `'06.00'`, `'06.30'`, `'07.00'`
   * `sport_status` (`TEXT`, NOT NULL) — nilai valid: `'olahraga'`, `'tidak_olahraga'`
   * `sport_notes` (`TEXT`, opsional)
   * `meal_type` (`TEXT`, NOT NULL) — nilai valid: `'mbg'`, `'non_mbg'`
   * `meal_notes` (`TEXT`, opsional)
   * `sleep_time` (`TEXT`, NOT NULL) — nilai valid: `'20.00'`, `'20.30'`, `'21.00'`, `'21.30'`, `'22.00'`, `'23.00'`, `'23.30'`, `'00.00'`, `'00.30'`, `'01.00'`, `'01.30'`, `'02.00'`, `'02.30'`, `'03.00'`, `'03.30'`
   * `created_at` (`TIMESTAMPTZ`, default `NOW()`)
   * `updated_at` (`TIMESTAMPTZ`, default `NOW()`, diperbarui otomatis lewat *trigger*)
   * *Constraint:* `UNIQUE (student_id, journal_date)`

5. **`journal_prayers`**
   * `id` (`UUID`, Primary Key, default `gen_random_uuid()`)
   * `journal_id` (`UUID`, NOT NULL, referensi `daily_journals(id)` ON DELETE CASCADE)
   * `prayer_name` (`TEXT`, NOT NULL) — nilai valid: `'Subuh'`, `'Dzuhur'`, `'Ashar'`, `'Maghrib'`, `'Isya'`
   * *Constraint:* `UNIQUE (journal_id, prayer_name)`

6. **`journal_study_subjects`**
   * `id` (`UUID`, Primary Key, default `gen_random_uuid()`)
   * `journal_id` (`UUID`, NOT NULL, referensi `daily_journals(id)` ON DELETE CASCADE)
   * `subject_name` (`TEXT`, NOT NULL) — nilai valid: `'Matematika'`, `'Bahasa Indonesia'`, `'IPA'`, `'IPS'`, `'Bahasa Inggris'`, `'PAI'`, `'PPKn'`, `'PJOK'`, `'Seni Budaya'`, `'Prakarya'`, `'Informatika'`, `'Bahasa Daerah'`, `'Lainnya'`
   * `custom_subject_name` (`TEXT`, opsional — diisi jika memilih `'Lainnya'`)
   * `topic_notes` (`TEXT`, NOT NULL, default `''`) — materi yang dipelajari
   * *Constraint:* `UNIQUE (journal_id, subject_name)`

7. **`journal_community_activities`**
   * `id` (`UUID`, Primary Key, default `gen_random_uuid()`)
   * `journal_id` (`UUID`, NOT NULL, referensi `daily_journals(id)` ON DELETE CASCADE)
   * `location_type` (`TEXT`, NOT NULL) — nilai valid: `'sekolah'`, `'rumah'`
   * `activity_notes` (`TEXT`, opsional)
   * *Constraint:* `UNIQUE (journal_id, location_type)`

### Aturan Keamanan (Row Level Security / RLS)
* **Akses Siswa (Anon / Public Form):**
  * Diizinkan membaca daftar kelas dan nama siswa aktif (`students` dimana `is_active = TRUE`) untuk dropdown pemilihan identitas saat mengisi jurnal.
  * Diizinkan menyimpan (`INSERT` / `UPDATE`) jurnal hari ini ke `daily_journals` beserta tabel detailnya (`journal_prayers`, `journal_study_subjects`, `journal_community_activities`), serta membaca kembali entri hari ini milik siswa yang dipilih agar bisa diedit di hari yang sama.
* **Akses Wali Kelas (`authenticated` dengan `role = 'wali_kelas'`):**
  * Hanya dapat `SELECT` (dan mengelola data siswa jika diizinkan) pada tabel `students`, `daily_journals`, dan tabel detail di mana `students.class_name` terdapat pada `teacher_classes` untuk `teacher_id = auth.uid()`.
* **Akses Admin / BK (`authenticated` dengan `role IN ('admin', 'bk')`):**
  * Dapat `SELECT` seluruh kelas dan mengelola data master `students` serta pemetaan `teacher_classes`.

---

## 5. Struktur Folder Proyek React.js yang Direkomendasikan

```text
src/
├── lib/
│   ├── supabaseClient.js        # Inisialisasi client Supabase (VITE_SUPABASE_URL & VITE_SUPABASE_ANON_KEY)
│   └── dateUtils.js             # Helper tanggal lokal WITA (Asia/Makassar) & format Indonesia
├── components/
│   ├── student/
│   │   ├── StudentSelector.jsx  # Pemilih Kelas & Nama Siswa
│   │   ├── HabitWakeUp.jsx      # 01 Bangun Pagi
│   │   ├── HabitPrayer.jsx      # 02 Beribadah
│   │   ├── HabitSport.jsx       # 03 Berolahraga
│   │   ├── HabitMeal.jsx        # 04 Makan Sehat & Bergizi
│   │   ├── HabitStudy.jsx       # 05 Gemar Belajar + Input Materi Dinamis per Mapel
│   │   ├── HabitCommunity.jsx   # 06 Bermasyarakat
│   │   └── HabitSleep.jsx       # 07 Tidur Cepat
│   └── admin/
│       ├── AdminFilterBar.jsx   # Filter kelas (terkunci sesuai hak wali kelas) & rentang tanggal
│       ├── HabitCharts.jsx      # Grafik statistik 7 kebiasaan (dengan ref untuk export gambar)
│       ├── RawDataTable.jsx     # Tabel data mentah harian siswa
│       └── ExportExcelButton.jsx # Generator 1 file .xlsx (Sheet Rekap + Chart & Sheet Data Mentah)
├── pages/
│   ├── StudentJournalPage.jsx   # Halaman utama pengisian jurnal harian siswa
│   ├── TeacherLoginPage.jsx     # Halaman login wali kelas / admin
│   └── TeacherDashboardPage.jsx # Dashboard rekap, chart, data mentah, & download Excel
└── App.jsx                      # Routing utama (/, /login, /dashboard)
```

---

## 6. Tahapan Implementasi di Antigravity

1. **Setup Backend Supabase:**
   * Jalankan migrasi tabel (`profiles`, `teacher_classes`, `students`, `daily_journals`, `journal_prayers`, `journal_study_subjects`, `journal_community_activities`), trigger `updated_at`, dan kebijakan **RLS** pada proyek Supabase.
   * Buat akun uji guru di Supabase Auth, hubungkan ke `profiles` dan `teacher_classes`, serta masukkan data awal siswa ke `students`.
2. **Inisialisasi Frontend React.js:**
   * Buat proyek React + Tailwind CSS, pasang `@supabase/supabase-js`, `chart.js`, `react-chartjs-2`, `exceljs`, dan `file-saver`.
3. **Bangun Halaman Jurnal Siswa (`StudentJournalPage`):**
   * Implementasikan UI 7 kebiasaan sesuai desain, validasi form, dan fungsi `upsert` ke Supabase.
4. **Bangun Autentikasi & Dashboard Wali Kelas (`TeacherLoginPage` & `TeacherDashboardPage`):**
   * Implementasikan login Supabase Auth, filter kelas otomatis berdasarkan `teacher_classes`, tampilan grafik & tabel data mentah, serta tombol **Download 1 File Excel (`.xlsx`)**.