# AI Whiteboard

Papan tulis digital yang dioperasikan oleh Gemini CLI.
Setiap goresan AI muncul secara real-time di browser.

## Prerequisites

- Node.js 18 atau lebih baru
- Gemini CLI: `npm install -g @google/gemini-cli`
- Gemini API Key (daftar di https://aistudio.google.com)

## Installation

```bash
git clone <repo-url>
cd ai-whiteboard
npm install
npm run client:build
```

## Running

Terminal 1 — jalankan server dan buka browser:
```bash
npm start
```

Terminal 2 — jalankan Gemini CLI dari folder project:
```bash
cd ai-whiteboard
gemini
```

## Verify MCP Connection

Di dalam Gemini CLI, ketik:
```
/mcp
```

Harus muncul:
```
🟢 ai-whiteboard - Ready (6 tools)
```

Jika muncul 🔴 Disconnected, lihat bagian Troubleshooting.

## Usage Examples

Ketik prompt berikut di Gemini CLI:

```
Draw a simple mountain landscape
Sketch a cat face with big eyes
Write "Hello World" in the center of the canvas
Draw a circle in the middle
Clear the canvas and draw a tree
```

## Architecture

```
Gemini CLI
    ↓ (MCP protocol via stdio)
mcp-server/index.js
    ↓ (WebSocket ws://localhost:3001)
server/index.js
    ↓ (WebSocket broadcast)
React Canvas (http://localhost:3000)
```

## Troubleshooting

**🔴 MCP shows Disconnected:**
- Pastikan path di `.gemini/settings.json` benar
- Coba jalankan manual: `node mcp-server/index.js`
- Pastikan tidak ada error saat menjalankan manual

**Canvas tidak update saat Gemini menggambar:**
- Pastikan `npm start` sedang berjalan
- Refresh browser
- Cek StatusBar di pojok kanan bawah — harus "Connected"

**Port sudah dipakai:**
- Ubah `HTTP_PORT` dan `WS_PORT` di `server/index.js`
- Update URL di `mcp-server/ws-client.js` dan `client/src/hooks/useWebSocket.js`

---

## Test Akhir Fase 4 (Test Lengkap Seluruh System)

Lakukan test end-to-end lengkap:

1. Jalankan `npm start` → browser harus terbuka otomatis
2. Buka terminal baru, jalankan `gemini` dari folder project
3. Ketik `/mcp` → harus muncul 🟢 dengan 6 tools
4. Ketik: `"Draw a simple house"` → harus muncul gambar di browser secara real-time
5. Ketik: `"Write the word DONE at the bottom"` → teks muncul di canvas
6. Ketik: `"Clear the canvas"` → canvas bersih kembali

Jika semua langkah berhasil, project selesai 🎉