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
