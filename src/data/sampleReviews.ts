export const SAMPLE_PRODUCT_CONTEXT =
  'KopiLokal BrewPro S2 — Mesin kopi espresso rumahan otomatis compact (harga Rp 2,49 juta), dijual melalui marketplace dan toko daring langsung untuk segmen pekerja WFH dan penggemar kopi pemula.';

export const SAMPLE_REVIEWS_LIST: string[] = [
  'Crema espresso-nya tebal banget untuk ukuran mesin harga 2 jutaan. Desainnya ramping jadi muat di meja dapur kosan saya yang kecil.',
  'Awalnya senang banget karena hasil kopi enak, tapi baru dipakai 2 minggu suara pompanya mendadak keras dan getarannya sampai bikin cangkir geser sendiri.',
  'Pengiriman molor 3 hari dari estimasi awal dan kardus luarnya penyok parah di bagian sudut. Untung mesin di dalam masih menyala, tapi bubble wrap-nya terlalu tipis.',
  'Layanan CS di chat sangat cepat tanggap waktu saya tanya cara setting tekanan pertama kali, bahkan dikirimkan video panduan singkat.',
  'Seandainya ada layar indikator suhu dan timer ekstraksi otomatis supaya gampang konsisten tiap pagi tanpa harus pakai timbangan terpisah.',
  'Portafilter-nya terasa agak seret saat dikunci ke group head. Kadang ada rembesan air halus dari sisi samping kalau bubuk kopi terlalu padat.',
  'Harga jauh lebih masuk akal dibanding merek impor Eropa yang bisa tembus 6 juta, kualitas rasa kopinya hampir setara untuk seduhan susu.',
  'Tombol panel sentuhnya kadang tidak responsif kalau jari saya sedikit lembap habis cuci tangan. Harus dilap kering banget baru mau jalan.',
  'Kurangnya cuma tangki airnya terlalu kecil, kalau bikin kopi buat 4 orang tamu harus isi ulang dua kali.',
  'Buku panduan cetak yang di dalam dus bahasanya kaku dan tidak menjelaskan langkah pembersihan kerak (descaling) dengan jelas.',
  'Steam wand buat frothing susu lumayan kencang dan cepat panas. Microfoam-nya enak dipakai belajar latte art sederhana.',
  'Dipakai tiap hari sudah 1 bulan, masih aman dan belum ada kendala. Pemanasan awal juga cepat kurang dari 40 detik.',
  'Kecewa sama kurir rekomendasi toko, paket dititipkan ke tetangga tanpa konfirmasi WA dulu. Bodi mesin ada baret tipis di bagian tray logam.',
  'Kalau bisa kompatibel sama adapter kapsul Nespresso pasti makin praktis pas lagi buru-buru berangkat kerja pagi.',
  'Saya sudah klaim unit pengganti karena bocor di seal karet bawah, proses verifikasi CS ramah dan dalam 4 hari unit baru sudah sampai.',
  'Aroma kopi keluar maksimal, tapi ukuran drip tray-nya agak pendek. Cangkir tinggi ukuran 300 ml tidak bisa masuk tanpa dimiringkan.',
  'Menurut saya worth it banget dengan garansi resmi 1 tahun. Lebih tenang dibanding beli mesin tanpa merek jelas.',
  'Getaran mesin cukup terasa saat ekstraksi, apalagi kalau ditaruh di meja kayu tipis. Mungkin perlu bantalan karet kaki yang lebih tebal.',
  'Baru sadar setelah beli ternyata tamper bawaannya berbahan plastik ringan dan terasa ringkih, akhirnya harus beli tamper stainless terpisah.',
  'Seandainya ada fitur pengingat jadwal descaling atau indikator lampu saat air hampir habis sebelum mesin bunyi kasar.',
  'Packing kayu tidak ditawarkan di halaman checkout padahal barang elektronik cukup mahal. Saran saya tambahkan opsi proteksi ekstra.',
  'Rasa espresso konsisten pahit-manis seimbang selama pakai gilingan medium-fine. Untuk pemula tidak bikin frustrasi.',
  'Admin membalas pesan saya malam-malam pas saya bingung kenapa air belum keluar di pemakaian perdana, ternyata belum dilepas karet sumbat tangkinya.',
  'Setelah 3 minggu pemakaian, suara pompa makin berisik dibanding hari pertama. Saya khawatir umurnya tidak akan sampai setahun.',
  'Harganya kompetitif, tapi biaya ongkir ke luar Jawa jadi terasa mahal karena berat dimensi kardusnya besar sekali.',
  'Portafilter sempat macet agak susah dilepas setelah dipakai bikin 2 shot beruntun, padahal sudah dicuci sesuai petunjuk.',
  'Kurangnya cuma belum ada mode seduh dingin atau cold brew cepat, padahal kompetitor seri terbaru sudah mulai kasih fitur itu.',
  'Hasil froth susu bagus tapi pegangan steam wand-nya agak panas kalau tidak hati-hati memegang bagian karet pelindungnya.',
  'Bentuknya estetik dan gampang dibersihkan, teman kantor yang mampir langsung tanya merek dan link belinya.',
  'Mohon sediakan suku cadang seperti seal karet group head dan keranjang filter di toko resmi supaya gampang beli kalau nanti aus.',
];

export function formatSampleReviewsText(): string {
  return SAMPLE_REVIEWS_LIST.map((review, index) => `${index + 1}. ${review}`).join('\n');
}
