# WebRTC Video Call Application

Aplikasi video call sederhana menggunakan WebRTC, Socket.io, dan Node.js.

## Fitur

- Video call 1-on-1 (peer-to-peer)
- Join room dengan Room ID
- Mute/Unmute audio
- Start/Stop video
- End call
- Indikator status koneksi (connecting, connected, disconnected)
- Tampilan video local dan remote
- Responsive design

## Tech Stack

- **Frontend**: HTML, CSS, JavaScript (Vanilla JS)
- **Signaling Server**: Node.js + Express + Socket.io
- **WebRTC**: RTCPeerConnection API
- **STUN Server**: Google STUN (stun:stun.l.google.com:19302)

## Struktur Project

```
webrtc-project/
├── public/
│   ├── css/
│   │   └── style.css
│   ├── js/
│   │   └── app.js
│   └── index.html
├── ssl/
│   ├── cert.pem        # SSL Certificate (auto-generated)
│   └── key.pem         # SSL Private Key (auto-generated)
├── server.js
├── package.json
├── .gitignore
└── README.md
```

## Instalasi

1. Clone repository atau download project

2. Install dependencies:
```bash
npm install
```

3. SSL Certificate sudah di-generate otomatis di folder `ssl/`

4. Jalankan server:
```bash
npm start
```

Atau untuk development dengan auto-reload:
```bash
npm run dev
```

5. Buka browser dan akses:
```
https://localhost:3000
```

**PENTING**: Karena menggunakan self-signed certificate, browser akan menampilkan warning keamanan. Klik **"Advanced"** atau **"Lanjutkan"** untuk melanjutkan.

## Cara Menggunakan

1. Buka aplikasi di browser (gunakan 2 tab atau 2 device berbeda)
2. Masukkan Room ID yang sama di kedua browser
3. Klik "Join Room"
4. Izinkan akses ke kamera dan mikrofon
5. Tunggu koneksi terhubung
6. Gunakan tombol kontrol untuk:
   - **Mute**: Matikan/nyalakan audio
   - **Stop Video**: Matikan/nyalakan video
   - **End Call**: Akhiri panggilan

## Catatan Penting

- ✅ Aplikasi menggunakan **HTTPS dengan self-signed certificate**
- ✅ Support akses kamera/mikrofon di HP (Chrome, Safari)
- Pastikan browser memiliki izin akses ke kamera dan mikrofon
- Maksimal 2 user per room
- Gunakan browser modern yang mendukung WebRTC (Chrome, Firefox, Safari, Edge)

## Testing Lokal

### Testing di satu komputer:

1. Buka 2 tab browser berbeda
2. Kedua tab akses `https://localhost:3000`
3. Accept security warning (self-signed certificate)
4. Masukkan Room ID yang sama (contoh: "test123")
5. Klik "Join Room" di kedua tab

### Testing di HP/Device berbeda:

1. Cek IP address komputer Anda:
   ```bash
   hostname -I | awk '{print $1}'
   # Contoh output: 10.200.200.61
   ```

2. Di HP/device lain (pastikan dalam WiFi yang sama), akses:
   ```
   https://[IP-ADDRESS]:3000
   # Contoh: https://10.200.200.61:3000
   ```

3. **Accept security warning di HP:**
   - **Chrome Android**: Klik "Advanced" → "Proceed to [IP] (unsafe)"
   - **Safari iOS**: Klik "Show Details" → "visit this website"

4. Gunakan Room ID yang sama dengan komputer

## Mengatasi Warning SSL di HP

Karena menggunakan self-signed certificate, browser HP akan menampilkan warning. Ini NORMAL dan AMAN untuk development lokal.

**Langkah-langkah:**

### Chrome (Android):
1. Akan muncul "Your connection is not private"
2. Klik **"Advanced"**
3. Klik **"Proceed to [IP address] (unsafe)"**
4. Aplikasi akan terbuka dan bisa akses kamera/mikrofon

### Safari (iOS):
1. Akan muncul "This Connection Is Not Private"
2. Klik **"Show Details"**
3. Klik **"visit this website"**
4. Confirm lagi jika diminta
5. Aplikasi akan terbuka

## Troubleshooting

**Kamera/Mikrofon tidak terdeteksi:**
- Pastikan browser memiliki izin akses
- Cek apakah device lain tidak menggunakan kamera/mikrofon
- Gunakan HTTPS (atau localhost)

**Tidak bisa connect:**
- Pastikan kedua user menggunakan Room ID yang sama
- Cek koneksi internet
- Refresh halaman dan coba lagi

**Video tidak muncul:**
- Pastikan video tidak di-stop
- Cek console browser untuk error
- Pastikan WebRTC didukung browser

## License

ISC
