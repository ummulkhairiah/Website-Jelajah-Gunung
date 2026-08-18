# Jelajah Gunung: Platform Direktori Visual dengan Generative AI untuk Sintesis Deskripsi Jalur dan Tips Pendakian Otomatis

**Jelajah Gunung** adalah aplikasi web full-stack yang menyajikan direktori gunung terlengkap di Indonesia untuk pendaki, dilengkapi dengan galeri foto, pendataan rute jalur pendakian, serta fitur sintesis deskripsi jalur dan tips persiapan pendakian otomatis berbasis *Generative AI*.

---

## 🚀 Fitur Utama

- **Direktori Gunung & Jalur**: Menyajikan info dasar (elevasi mdpl, estimasi waktu, kesulitan) serta koleksi jalur pendakian di setiap gunung.
- **Sintesis Deskripsi AI**: Menginginkan ringkasan deskripsi yang informatif? Cukup satu klik untuk membuat deskripsi menggunakan Generative AI (Ollama).
- **Rangkuman Tips AI**: Menghasilkan 5 tips persiapan pendakian spesifik mengenai gunung bersangkutan (misalnya menyesuaikan elevasi atau kesulitan).
- **Penyimpanan Gambar Gambar (MinIO)**: Upload foto-foto keindahan gunung, tersimpan aman di object storage lokal (MinIO) dan terbuat secara otomatis pada runtime pertama.
- **RESTful API Ter-dokumentasi (Swagger)**: API dikembangkan berstandar REST API dengan dokumentasi OpenAPI di page `/api-docs`.
- **Desain Modern & Responsif**: Menggunakan NextJS 14 dan Tailwind CSS dengan tampilan profesional yang nyaman diakses dari ponsel maupun desktop.

---

## 🛠️ Spesifikasi Teknis

- **Frontend**: Next.js & Tailwind CSS (Lucide Icons)
- **Backend API**: Node.js & Express.js
- **Database**: MongoDB & Mongoose ODM
- **Object Storage**: MinIO S3 API Compatible
- **LLM Integrasi**: Ollama Client API (`https://ollama.if.unismuh.ac.id/api/generate`)

---

## ⚙️ Persyaratan Sistem

Pastikan Anda sudah menginstal alat-berikut:
- **Docker** dan **Docker Compose**
- *Atau jika menjalankan lokal*: **Node.js 18+**, **MongoDB**, dan **MinIO** lokal.

---

## 📦 Menjalankan dengan Docker Compose (Direkomendasikan)

Anda dapat dengan mudah menjalankan seluruh infrastruktur web ini secara lengkap hanya dalam sekali perintah:

1. **Clone repository ini** / Pindah ke folder root folder `Website Jelajah Gunung`.
2. **Jalankan perintah Docker Compose**:
   ```bash
   docker-compose up --build
   ```
3. **Akses Aplikasi**:
   - 🌐 **Web Frontend**: [http://localhost:3000](http://localhost:3000)
   - 🔌 **Express API**: [http://localhost:5000](http://localhost:5000)
   - 📖 **Swagger Dokumentasi API**: [http://localhost:5000/api-docs](http://localhost:5000/api-docs)
   - 🗄️ **MinIO Console**: [http://localhost:9001](http://localhost:9001) (User/Pass: `minioadmin` / `minioadmin`)

---

## 🔧 Konfigurasi Lokal / Environment Variables

### Backend (`/backend/.env`)

Salin dari [backend/.env.example](backend/.env.example) ke `.env`:

```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/jelajah-gunung
MINIO_ENDPOINT=localhost
MINIO_PORT=9000
MINIO_USE_SSL=false
MINIO_ACCESS_KEY=minioadmin
MINIO_SECRET_KEY=minioadmin
MINIO_BUCKET_NAME=mountain-images
OLLAMA_URL=https://ollama.if.unismuh.ac.id/api/generate
```

### Frontend (`/frontend/.env`)

Salin dari [frontend/.env.example](frontend/.env.example) ke `.env.local` atau `.env`:

```env
NEXT_PUBLIC_API_URL=http://localhost:5000/api
```

---

## 📁 Struktur Project

```
jelajah-gunung/
├── backend/
│   ├── src/
│   │   ├── config/       # Konfigurasi database & S3 MinIO
│   │   ├── controllers/  # Logika API & Integrasi AI (Ollama)
│   │   ├── models/       # Mongoose Schemas (Mountain, Trail)
│   │   ├── routes/       # Endpoint Express & Swagger Docs
│   │   └── index.js      # App Entrypoint
│   ├── Dockerfile
│   └── package.json
├── frontend/
│   ├── src/app/          # Next.js Pages & Route Handlers
│   ├── Dockerfile
│   └── package.json
├── docker-compose.yml
└── README.md
```
