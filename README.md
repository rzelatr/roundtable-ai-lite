# Discord AI Chatbot

Bot Discord sederhana yang menjawab pesan ketika di-mention. Bot ini memakai Gemini dan bisa dikustom untuk setiap server.

> **Peringatan:** Dengan konfigurasi saat ini, bot tidak dapat memperoleh informasi terbaru setelah 2025. Untuk menambahkan kemampuan tersebut, gunakan Retrieval-Augmented Generation (RAG) bisa menggunakan Tavily API sebagai third-party atau fitur grounding Gemini yang tersedia pada model berbayar.

## Teknologi yang dibutuhkan

- Node.js 22 atau lebih baru.
- Akun Discord dan aplikasi bot di Discord Developer Portal.
- Gemini API key dari [Google AI Studio](https://aistudio.google.com/apikey).

## 1. Buat bot Discord

1. Buka [Discord Developer Portal](https://discord.com/developers/applications), lalu pilih **Applications** di menu samping, lalu klik tombol **New Application**.
2. Buka menu **Bot**, edit Username bot, lalu pencet tombol **Reset Token** untuk mendapatkan kodenya (simpan langsung kode karena kode tidak akan muncul untuk kedua kalinya).
3. Di halaman **Bot**, aktifkan **Message Content Intent**. Bot membutuhkannya agar bisa membaca isi pesan yang me-mention bot.
4. Buka **OAuth2 → URL Generator**. Pilih scope `bot` dan `applications.commands`, lalu izin `View Channels`, `Send Messages`, dan `Read Message History` atau berikan langsung izin `administrator` untuk memberikan semua izin.
5. Salin URL undangan yang dihasilkan dan tambahkan bot ke server milikmu.

## 2. Siapkan proyek

Unduh atau clone repo ini, lalu buka terminal pada folder proyek. Jalankan:

```bash
npm install
```

Salin `.env.example` menjadi file baru bernama `.env`, lalu isi token Discord, Client ID, Server ID (Guild ID), dan Gemini API key. Client ID tersedia di **General Information** pada Developer Portal. `DISCORD_GUILD_ID` adalah ID server (aktifkan Developer Mode pada akunmu melalui Settings, lalu klik kanan ikon server dan pilih **Copy Server ID**).

```env
DISCORD_TOKEN=token_bot_discord_kamu
DISCORD_CLIENT_ID=client_id_bot_discord_kamu
DISCORD_GUILD_ID=guild_id_server_discord
GEMINI_API_KEY=api_key_gemini_kamu
GEMINI_MODEL=gemini-3.5-flash-lite
CHAT_COOLDOWN_MS=5000
```

Jangan bagikan isi file `.env` atau bagikan token kepada orang lain.

## 3. Daftarkan slash command

Slash command didaftarkan khusus ke server pada `DISCORD_GUILD_ID`. Bot hanya menjawab mention dari server itu. Untuk melihat ID server, aktifkan **Developer Mode** di pengaturan Discord, lalu klik kanan ikon server dan pilih **Copy Server ID**.

Jalankan perintah berikut untuk mendaftarkan slash command ke server tersebut:

```bash
npm run commands
```

## 4. Jalankan bot

```bash
npm start
```

Bot akan aktif setelah terminal menampilkan nama akun bot. Di server, kirim pesan seperti:

```text
@NamaBot Tolong berikan resep nasi goreng.
```

Bot tidak menyimpan riwayat chat. Setiap pesan diproses sebagai pertanyaan baru. Preferensi personality tiap pengguna disimpan di SQLite pada `data/preferences.db`.

## Mengatur personality dengan slash command

- `/set-personality` — pilih gaya (santai, formal, atau profesional) dan panjang jawaban (singkat, seimbang, atau detail). Pilihan ini berlaku untuk akunmu di instalasi bot tersebut.
- `/personality` — lihat gaya dan panjang jawaban yang sedang digunakan.
- `/reset-personality` — hapus pilihan pribadimu dan kembali ke gaya santai dengan jawaban seimbang.

Default menggunakan gaya santai dengan jawaban seimbang. Instruksi singkat untuk tiap gaya ada di `src/personality.js`.

## Pengaturan singkat

| Pengaturan          | Kegunaan                                         |
| ------------------- | ------------------------------------------------ |
| `DISCORD_TOKEN`     | Token rahasia bot Discord                        |
| `DISCORD_CLIENT_ID` | Application ID untuk mendaftarkan slash command  |
| `DISCORD_GUILD_ID`  | Wajib; server tempat bot diaktifkan              |
| `GEMINI_API_KEY`    | Kunci API Gemini                                 |
| `GEMINI_MODEL`      | Model Gemini; default `gemini-3.5-flash-lite`    |
| `CHAT_COOLDOWN_MS`  | Jeda minimum tiap pengguna sebelum bertanya lagi |

Cooldown di proyek ini hanya berlaku dalam satu proses bot. Ini bukan sistem kuota atau perlindungan biaya yang kuat. Pemilik bot bertanggung jawab menjaga token dan memantau pemakaian API.

## Privasi dan keamanan

- Pesan yang me-mention bot dikirim ke Gemini untuk dibuatkan jawaban.
- Jangan kirim token atau API key ke Discord, repo, atau tangkapan layar publik.
- Gunakan bot di server yang kamu kelola atau dengan izin pengelola server.
- Nama server Discord disertakan sebagai konteks saat bot menjawab.

## Jika terjadi error

- **Bot tidak membalas:** pastikan bot sudah diundang, punya izin melihat dan mengirim pesan, serta **Message Content Intent** aktif di Developer Portal.
- **Slash command tidak muncul:** pastikan `DISCORD_CLIENT_ID` dan `DISCORD_GUILD_ID` benar, bot diundang dengan scope `applications.commands`, lalu jalankan `npm run commands`.
- **Bot langsung berhenti saat mulai:** periksa nilai `DISCORD_TOKEN` dan `GEMINI_API_KEY` di `.env`.
- **Error model Gemini:** pastikan API key valid dan nama model yang diatur tersedia untuk akunmu.

## Lisensi

MIT License
[`LICENSE`](./LICENSE)
