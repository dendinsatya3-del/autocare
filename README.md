# AUTOCARE

Website statis multi-halaman untuk bengkel AUTOCARE, dibuat dengan HTML5, CSS3, dan Vanilla JavaScript. Jalankan `index.html` menggunakan VS Code Live Server.

## Struktur

- `index.html` — homepage.
- `pages/` — About, Services, Gallery, Cart, Booking, Blog, dan Contact, masing-masing di file terpisah.
- `css/` — desain bersama, layout halaman, dan aturan responsif.
- `js/config.js` — konfigurasi kontak dan tautan.
- `js/navigation.js` — navbar/footer bersama dan tautan kontak.
- `js/services.js` — katalog layanan, harga mulai, dan kartu layanan.
- `js/cart.js` — keranjang layanan berbasis `localStorage`, jumlah item, dan estimasi total.
- `js/script.js` — animasi, menu, kontrol video promosi Home, galeri, dan interaksi kontak.
- `js/booking.js` — pilihan multi-layanan, ringkasan booking, dan pengiriman WhatsApp.
- `images/` — aset foto WebP lokal untuk Home dan kartu layanan.
- `images/videos/autocare-promo.mp4` — video promosi Home, dimuat saat section masuk ke area layar.

## Kontak dan penyesuaian

Edit `js/config.js` untuk memperbarui detail kontak, label lokasi, dan harga mulai setiap layanan. Peta Contact menggunakan iframe Google Maps tanpa API key, diarahkan ke koordinat lokasi yang telah diverifikasi; tombol Get Directions membuka tautan Google Maps yang sama. Tautan WhatsApp, Instagram, dan TikTok juga dikonfigurasi di sana. Harga di halaman Services merupakan harga mulai dari dan dapat berubah sesuai jenis dan kondisi kendaraan serta kebutuhan suku cadang. Jam operasional belum dicantumkan karena belum diberikan.

Foto pada Home dan kartu layanan menggunakan aset WebP lokal yang dioptimalkan; gambar konten lainnya tetap dapat dimuat dari Unsplash melalui URL eksternal.

Form booking dan pesan kontak menyiapkan teks untuk dikirim melalui WhatsApp. Tanpa backend, data tidak disimpan di database; booking baru dikonfirmasi setelah ada balasan AUTOCARE.

Keranjang menyimpan ID layanan dan kuantitas sementara di `localStorage`; harga selalu dihitung ulang dari katalog di `js/config.js`. Booking dapat berisi beberapa layanan dan hanya dikirim setelah pelanggan meninjau ringkasan, lalu menekan tombol konfirmasi WhatsApp.
