# 📱 Setup untuk Akses dari HP

## Quick Start

### 1. Jalankan Server di Komputer
```bash
npm start
```

Server akan menampilkan:
```
HTTPS Server running on port 3000
Local: https://localhost:3000
Network: https://10.200.200.61:3000
```

### 2. Akses dari HP

**URL di HP:** `https://10.200.200.61:3000`

⚠️ **Ganti IP sesuai yang muncul di terminal komputer Anda**

---

## Langkah-langkah Lengkap di HP

### Chrome Android 📱

1. Buka Chrome di HP
2. Ketik: `https://10.200.200.61:3000`
3. Akan muncul **"Your connection is not private"**

   ![Chrome Warning](https://i.imgur.com/example.png)

4. Klik **"Advanced"** (di bawah)
5. Klik **"Proceed to 10.200.200.61 (unsafe)"**
6. Halaman aplikasi akan terbuka
7. Masukkan Room ID (misal: "room123")
8. Klik **"Join Room"**
9. Chrome akan minta izin kamera/mikrofon → Klik **"Allow"** / **"Izinkan"**

### Safari iOS 🍎

1. Buka Safari di iPhone/iPad
2. Ketik: `https://10.200.200.61:3000`
3. Akan muncul **"This Connection Is Not Private"**
4. Klik **"Show Details"**
5. Klik **"visit this website"**
6. Confirm lagi jika ada popup kedua
7. Masukkan Room ID yang sama dengan komputer
8. Safari akan minta izin kamera/mikrofon → Klik **"Allow"**

---

## Testing HP ↔ Komputer

### Di Komputer:
1. Buka browser (Chrome/Firefox)
2. Akses: `https://localhost:3000`
3. Accept warning SSL
4. Masukkan Room ID: `test123`
5. Klik "Join Room"
6. Allow kamera/mikrofon

### Di HP:
1. Buka Chrome/Safari
2. Akses: `https://10.200.200.61:3000`
3. Accept warning SSL (ikuti langkah di atas)
4. Masukkan Room ID yang **sama**: `test123`
5. Klik "Join Room"
6. Allow kamera/mikrofon

✅ Video call akan terkoneksi!

---

## Troubleshooting HP

### ❌ "Tidak dapat mengakses kamera/mikrofon"
**Penyebab:** Browser memerlukan HTTPS untuk akses media

**Solusi:** ✅ Sudah menggunakan HTTPS dengan self-signed cert

---

### ❌ "Cannot connect to server"
**Kemungkinan:**
1. HP dan komputer tidak di WiFi yang sama
   - **Solusi:** Pastikan kedua device di jaringan WiFi yang sama

2. IP address salah
   - **Solusi:** Cek lagi IP di terminal: `hostname -I`

3. Firewall block port 3000
   - **Solusi:**
     ```bash
     sudo ufw allow 3000
     # atau
     sudo ufw disable  # untuk testing
     ```

---

### ❌ "Warning SSL terus muncul"
**Normal!** Self-signed certificate memang akan selalu warning.

**Solusi:** Accept saja dengan klik "Advanced" → "Proceed" (aman untuk development lokal)

---

### ❌ "Room full" padahal baru 1 orang
**Penyebab:** Mungkin ada session lama yang masih aktif

**Solusi:**
1. Refresh halaman di kedua device
2. Atau gunakan Room ID baru

---

## Catatan Penting

✅ **Pastikan HP dan Komputer di WiFi yang SAMA**

✅ **Gunakan HTTPS (bukan HTTP)**

✅ **Accept warning SSL di browser** (normal untuk dev)

✅ **Gunakan Room ID yang SAMA di kedua device**

✅ **Allow permission kamera/mikrofon**

---

## IP Address Cepat

Cek IP komputer:
```bash
hostname -I | awk '{print $1}'
```

atau

```bash
ip addr show | grep "inet " | grep -v 127.0.0.1
```

---

## Port Lain (Opsional)

Jika port 3000 sudah digunakan, ubah port:

```bash
PORT=8080 npm start
```

Lalu akses dari HP: `https://10.200.200.61:8080`