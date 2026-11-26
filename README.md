# WEB - POS Ritel Toko Mbah Uti Setro

## Tech Stack

- **Runtime:** Node.js
- **UI Library:** React
- **Development Server & Bundler:** Vite
- **Language:** TypeScript
- **Styling:** Tailwind CSS
- **Component Library:** shadcn/ui
- **HTTP Client:** Axios
- **Routing:** React Router
- **Server State Management:** TanStack Query
- **Icon Library:** Lucide React
- **Code Quality:** ESLint

## Project Structure

```text
frontend/
├── public/
├── src/
│   ├── assets/
│   ├── components/
│   │   ├── layout/
│   │   └── ui/
│   ├── features/
│   ├── hooks/
│   ├── lib/
│   │   ├── axios.ts
│   │   └── utils.ts
│   ├── pages/
│   ├── routes/
│   ├── services/
│   ├── types/
│   ├── App.tsx
│   ├── main.tsx
│   └── index.css
├── .env
├── .env.example
├── .gitignore
├── components.json
├── eslint.config.js
├── index.html
├── package.json
├── tsconfig.json
├── tsconfig.app.json
├── tsconfig.node.json
├── vite.config.ts
└── README.md
```

## Development Guidelines

- Gunakan TypeScript untuk seluruh pengembangan frontend.
- Pisahkan komponen UI, halaman, routing, dan business logic.
- Gunakan struktur feature-based untuk mengorganisasi fitur aplikasi.
- Gunakan shadcn/ui sebagai dasar reusable component.
- Gunakan Tailwind CSS untuk styling.
- Gunakan Axios untuk komunikasi dengan backend API.
- Gunakan TanStack Query untuk fetching, caching, dan pengelolaan server state.
- Gunakan React Router untuk navigasi halaman.
- Gunakan environment variables untuk konfigurasi API.
- Jangan menyimpan credential atau secret key pada frontend.
- Jalankan ESLint dan TypeScript check sebelum melakukan commit.
- Gunakan format commit yang konsisten.

## Setup

1. Install dependencies:

   ```bash
   npm install
   ```

2. Salin `.env.example` menjadi `.env`, lalu sesuaikan `VITE_API_BASE_URL` dengan alamat backend API.

3. Jalankan aplikasi dalam mode development:

   ```bash
   npm run dev
   ```

4. Tambahkan komponen shadcn/ui sesuai kebutuhan:

   ```bash
   npx shadcn@latest add button card input
   ```

5. Pastikan project dapat dibuild:

   ```bash
   npm run build
   ```

Perintah yang tersedia: `npm run dev`, `npm run build`, `npm run preview`, dan `npx tsc -b`.

## Environment Variables

| Variable            | Description          | Example                     |
| ------------------- | -------------------- | --------------------------- |
| `VITE_API_BASE_URL` | Backend API base URL | `http://localhost:3000/api` |

## Git Workflow & Commit Convention

### Branch Naming

Gunakan format berikut untuk penamaan branch:

```text
<type>/<issue-number>-<description>
```

Contoh:

```text
feature/2-login
fix/8-invalid-user-id
chore/10-update-dependencies
```

Jenis branch:

| Type       | Description                    |
| ---------- | ------------------------------ |
| `feature`  | Pengembangan fitur baru        |
| `fix`      | Perbaikan bug                  |
| `hotfix`   | Perbaikan bug mendesak         |
| `refactor` | Refactoring kode               |
| `chore`    | Konfigurasi dan maintenance    |
| `docs`     | Perubahan dokumentasi          |
| `test`     | Penambahan atau perbaikan test |

### Commit Message

Gunakan format Conventional Commits dengan menyertakan nomor issue:

```text
<type>: <description> (#<issue-number>)
```

Contoh:

```bash
git commit -m "feat: add product management page (#2)"
git commit -m "fix: handle api loading state (#8)"
git commit -m "chore: update dependencies (#10)"
git commit -m "docs: update frontend documentation (#12)"
```

Ketentuan:

- Gunakan huruf kecil untuk type.
- Gunakan deskripsi singkat dan jelas.
- Gunakan bahasa Inggris secara konsisten.
- Selalu sertakan nomor issue yang relevan.
- Satu commit sebaiknya merepresentasikan satu perubahan logis.

### Merge Commit

Jika melakukan merge branch secara lokal, sertakan nomor issue pada pesan merge.

Format:

```text
merge: <description> (#<issue-number>)
```

Contoh:

```bash
git merge feature/2-login --no-ff -m "merge: add login feature (#2)"
git merge fix/8-invalid-user-id --no-ff -m "merge: fix invalid user id (#8)"
```

Gunakan `--no-ff` jika ingin mempertahankan riwayat merge sebagai merge commit.

### Pull Request

- Buat Pull Request dari feature branch menuju branch `dev`.
- Hubungkan Pull Request dengan issue terkait.
- Gunakan `Closes #<issue-number>` pada deskripsi Pull Request agar issue otomatis ditutup ketika perubahan digabungkan ke default branch.
- Pastikan perubahan sudah diperiksa dan tidak memiliki konflik sebelum merge.

Contoh deskripsi Pull Request:

```text
## Summary
- Add product management page
- Implement product listing components

Closes #2
```

---

**Note:** This project is currently under development.
