# belajar-vibe-coding

Fondasi API menggunakan Bun, ElysiaJS, Drizzle ORM, dan MySQL.

## Persiapan

- Pasang [Bun](https://bun.sh).
- Siapkan database MySQL dan database kosong untuk aplikasi.
- Salin `.env.example` menjadi `.env`, lalu sesuaikan nilainya.

```sh
bun install
cp .env.example .env
```

Variabel database diperlukan untuk membuat atau menjalankan migrasi. Server
dapat dijalankan tanpa koneksi database sampai kode mulai menggunakan modul
database.

## Menjalankan

```sh
bun run dev
```

Endpoint `GET /health` tersedia untuk memeriksa bahwa server berjalan.

## Registrasi Pengguna

`POST /api/users` menerima `name`, `email`, dan `password`. Kata sandi di-hash
menggunakan bcrypt sebelum disimpan.

```json
{
  "name": "Eko",
  "email": "eko@locahost",
  "password": "rahasia"
}
```

Jika berhasil, endpoint mengembalikan status `201` dengan
`{"data":"Oke"}`. Email yang sudah digunakan menghasilkan status `409`
dengan `{"error":"Email sudah terdaftar"}`. Request tidak valid menghasilkan
status `400`; kegagalan internal tidak mengungkap detail database pada
response. Karena batas bcrypt, kata sandi dibatasi hingga 72 byte.

## Database

Schema Drizzle berada di `src/db/schema.ts`; file migrasi dihasilkan ke folder
`drizzle/`. Setelah mengubah schema, buat migrasi lalu jalankan pada database:

```sh
bun run db:generate
bun run db:migrate
```

## Pemeriksaan dan build

```sh
bun run typecheck
bun test
bun run build
bun run start:prod
```
