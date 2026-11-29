# Cloudflare Pages Geo Redirect (ID / US / Global)

Project ini menggunakan **Cloudflare Pages Functions** untuk mengarahkan pengunjung berdasarkan kode negara yang diberikan Cloudflare pada `request.cf.country`.

## 1. Aturan redirect

| Negara pengunjung menurut Cloudflare | Kode | URL tujuan |
|---|---|---|
| Indonesia | `ID` | `https://www.google.co.id/` |
| United States | `US` | `https://www.google.com/` |
| Semua negara lainnya | selain `ID` dan `US` | `https://www.google.com/` |
| Negara tidak tersedia / tidak diketahui | kosong, `XX`, atau kode lain | `https://www.google.com/` |

**Penting:** Google digunakan sebagai URL contoh. Ganti konstanta URL di `functions/index.js` jika ingin menggunakan tujuan lain.

## 2. Cara kerja

1. Pengunjung membuka domain Cloudflare Pages.
2. Cloudflare menjalankan Pages Function di edge.
3. Function membaca `request.cf.country`.
4. Kode `ID` diarahkan ke URL Indonesia.
5. Kode `US` diarahkan ke URL United States.
6. Semua kode lainnya, termasuk data negara yang kosong/tidak tersedia, diarahkan ke URL global.
7. Server mengirim HTTP `302` dengan header `Location`. Browser mengikuti redirect tersebut.

Deteksi dilakukan di server Cloudflare, bukan melalui JavaScript browser, bahasa browser, timezone, atau layanan geolokasi pihak ketiga.

## 3. Mengubah URL tujuan

Buka `functions/index.js`, lalu ubah tiga konstanta berikut:

```js
const URL_INDONESIA = "https://www.google.co.id/";
const URL_UNITED_STATES = "https://www.google.com/";
const URL_GLOBAL = "https://www.google.com/";
```

Pastikan setiap URL tujuan menggunakan `https://` dan alamat yang benar.

## 4. Struktur repository

```text
repository/
├── index.html
├── README.md
└── functions/
    └── index.js
```

Folder `functions` wajib berada langsung di root repository untuk konfigurasi ini.

## 5. Deploy dari GitHub ke Cloudflare Pages

1. Buka dashboard Cloudflare.
2. Masuk ke **Workers & Pages**.
3. Pilih **Create application** → **Pages** → **Connect to Git**.
4. Pilih repository GitHub yang berisi file project ini.
5. Atur konfigurasi build:
   - Framework preset: `None`
   - Root directory: `/` atau kosong (root repository)
   - Build command: kosong
   - Build output directory: `.`
6. Klik **Save and Deploy**.
7. Setelah deployment selesai, buka domain Pages untuk menguji redirect.

Jika project sudah terhubung, cukup commit dan push perubahan ke branch yang dipakai Cloudflare Pages. Cloudflare akan menjalankan deployment baru sesuai pengaturan repository.

## 6. Pengujian

Uji dari jaringan yang benar-benar berada di negara terkait (atau lingkungan pengujian yang menyediakan metadata negara Cloudflare):

| Metadata negara | Hasil yang diharapkan |
|---|---|
| `ID` | `302` dan `Location: https://www.google.co.id/` |
| `US` | `302` dan `Location: https://www.google.com/` |
| `SG`, `MY`, `JP`, `GB`, dan kode negara lain | `302` dan `Location: https://www.google.com/` |
| kosong / tidak tersedia / `XX` | `302` dan `Location: https://www.google.com/` |

Periksa header respons di browser Developer Tools → Network, atau dengan:

```bash
curl -I https://DOMAIN-ANDA/
```

`curl` dari komputer sendiri hanya menguji negara jaringan tempat request dijalankan. Untuk memastikan jalur US, lakukan pengujian dari jaringan US yang sah atau gunakan fasilitas pengujian yang benar-benar memasok country metadata Cloudflare. Jangan menganggap mengganti header `CF-IPCountry` dari browser biasa sebagai simulasi yang valid.

## 7. Akurasi dan batasan geolokasi

- Sumber negara adalah `request.cf.country` yang disediakan Cloudflare pada request yang mencapai Pages Function.
- Kode negara mengikuti kode negara dua huruf yang digunakan Cloudflare.
- Geolokasi IP bukan penentuan lokasi fisik yang sempurna. VPN, proxy, jaringan seluler, IP perusahaan, dan database geolokasi yang belum mutakhir dapat menyebabkan negara terdeteksi berbeda dari lokasi fisik pengguna.
- Function tidak mempercayai header negara buatan pengunjung; ia membaca metadata `request.cf` dari Cloudflare.
- Jika metadata negara tidak tersedia, fallback global dipakai agar pengunjung tetap mendapat tujuan, bukan error `503`.
- Respons redirect menggunakan `Cache-Control: no-store` untuk mencegah redirect berbasis negara tersimpan dan dibagikan ke pengunjung lain melalui cache.

## 8. Metode HTTP

- `GET` dan `HEAD`: menerima redirect `302`.
- Metode lain: ditolak dengan `405 Method Not Allowed`.

Redirect `302` digunakan sebagai pengalihan sementara. Jika kelak aturan negara dan URL sudah permanen dan stabil, pertimbangkan status `301` setelah pengujian menyeluruh.
