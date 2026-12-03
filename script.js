/* =========================================================
   NONTON BARENG - script.js
   ========================================================= */

// ---------- F5: Data (array of object, 9 item, 3 kategori) ----------
const films = [
  { id: 1, judul: "Petualangan Nusantara", kelas: "Reguler", harga: 35000,  studio: "Studio 1", jam: "12:30", ikon: "🏝️" },
  { id: 2, judul: "Misteri Kota Tua",      kelas: "Reguler", harga: 40000,  studio: "Studio 2", jam: "15:00", ikon: "🕵️" },
  { id: 3, judul: "Komedi Kampus",         kelas: "Reguler", harga: 45000,  studio: "Studio 1", jam: "18:30", ikon: "😂" },
  { id: 4, judul: "Cinta di Ujung Senja",  kelas: "Sofa",    harga: 75000,  studio: "Studio 3", jam: "14:00", ikon: "💕" },
  { id: 5, judul: "Galaksi Terakhir",      kelas: "Sofa",    harga: 80000,  studio: "Studio 3", jam: "17:00", ikon: "🚀" },
  { id: 6, judul: "Balada Sang Dalang",    kelas: "Sofa",    harga: 85000,  studio: "Studio 4", jam: "19:30", ikon: "🎭" },
  { id: 7, judul: "Aksi Tanpa Batas",      kelas: "VIP",     harga: 120000, studio: "VIP 1",    jam: "16:00", ikon: "💥" },
  { id: 8, judul: "Horor Rumah Kosong",    kelas: "VIP",     harga: 125000, studio: "VIP 1",    jam: "19:00", ikon: "👻" },
  { id: 9, judul: "Konser Legenda",        kelas: "VIP",     harga: 150000, studio: "VIP 2",    jam: "20:00", ikon: "🎤" }
];

// ---------- State ----------
let pesanan = [];
try {
  pesanan = JSON.parse(localStorage.getItem("pesananNobar")) || [];   // fitur tambahan: localStorage
} catch (e) {
  pesanan = [];
}
let filterAktif = "Semua";
let kataCari = "";

// ---------- Helper ----------
const $ = (s) => document.querySelector(s);
const $$ = (s) => document.querySelectorAll(s);
const rupiah = (n) => "Rp " + Number(n).toLocaleString("id-ID");
const escapeHTML = (t) =>
  String(t).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

function simpan() {
  try {
    localStorage.setItem("pesananNobar", JSON.stringify(pesanan));
  } catch (e) { /* abaikan jika storage tidak tersedia */ }
}

/* =========================================================
   F2 + F3: Menu, submenu, tampilan HP
   ========================================================= */
const sidebar = $("#sidebar");
const overlay = $("#overlay");

// F2: submenu dibuka-tutup dengan JavaScript
$$(".toggle").forEach((btn) => {
  btn.addEventListener("click", () => {
    $("#" + btn.dataset.sub).classList.toggle("open");
    btn.classList.toggle("open");
  });
});

// F3: tombol ☰ untuk HP
function bukaPanel() { sidebar.classList.add("open"); overlay.classList.add("show"); }
function tutupPanel() { sidebar.classList.remove("open"); overlay.classList.remove("show"); }
$("#btnMenu").addEventListener("click", () => {
  sidebar.classList.contains("open") ? tutupPanel() : bukaPanel();
});
overlay.addEventListener("click", tutupPanel);

// Pindah halaman (view)
function tampilkanView(nama) {
  $$(".view").forEach((v) => v.classList.add("hidden"));
  $("#view-" + nama).classList.remove("hidden");

  $$(".menu-link[data-view]").forEach((l) => l.classList.toggle("active", l.dataset.view === nama));
  window.scrollTo({ top: 0, behavior: "smooth" });
  tutupPanel();
}

// Klik semua link menu/submenu
document.addEventListener("click", (e) => {
  const link = e.target.closest("a[data-view]");
  if (!link) return;
  e.preventDefault();

  if (link.dataset.filter) setFilter(link.dataset.filter);
  tampilkanView(link.dataset.view);

  $$(".submenu a").forEach((a) => a.classList.remove("active"));
  if (link.closest(".submenu")) link.classList.add("active");
});

/* =========================================================
   F4: Beranda dinamis (sapaan sesuai jam/tanggal)
   ========================================================= */
function updateSapaan() {
  const now = new Date();
  const jam = now.getHours();
  let sapa = "Selamat malam";
  if (jam >= 4 && jam < 11) sapa = "Selamat pagi";
  else if (jam >= 11 && jam < 15) sapa = "Selamat siang";
  else if (jam >= 15 && jam < 18) sapa = "Selamat sore";

  $("#sapaan").textContent = sapa + "! Yuk pesan kursi nonton bareng 🍿";
  $("#tanggal").textContent =
    now.toLocaleDateString("id-ID", { weekday: "long", day: "numeric", month: "long", year: "numeric" }) +
    " | " + now.toLocaleTimeString("id-ID");
}
updateSapaan();
setInterval(updateSapaan, 1000);

/* =========================================================
   F5 + F6: Daftar film, filter kategori, keterangan jumlah
   ========================================================= */
function setFilter(kategori) {
  filterAktif = kategori;
  $$(".chip").forEach((c) => c.classList.toggle("active", c.dataset.filter === kategori));
  renderFilm();
}

$$(".chip").forEach((c) => c.addEventListener("click", () => setFilter(c.dataset.filter)));
$("#cari").addEventListener("input", (e) => {   // fitur tambahan: kotak pencarian
  kataCari = e.target.value.trim().toLowerCase();
  renderFilm();
});

function renderFilm() {
  const hasil = films.filter(
    (f) =>
      (filterAktif === "Semua" || f.kelas === filterAktif) &&
      f.judul.toLowerCase().includes(kataCari)
  );

  $("#infoJumlah").textContent =
    "Menampilkan " + hasil.length + " dari " + films.length + " film" +
    (filterAktif !== "Semua" ? " (kelas " + filterAktif + ")" : "") +
    (kataCari ? ' dengan kata "' + kataCari + '"' : "");

  const wadah = $("#daftarFilm");
  if (hasil.length === 0) {
    wadah.innerHTML = '<div class="empty card">Film tidak ditemukan.</div>';
    return;
  }

  wadah.innerHTML = hasil
    .map(
      (f) => `
      <div class="row">
        <div class="ikon">${f.ikon}</div>
        <div class="info">
          <h3>${escapeHTML(f.judul)}</h3>
          <p><span class="badge">${f.kelas}</span>${f.studio} &middot; Jam ${f.jam}</p>
        </div>
        <button type="button" class="harga" data-id="${f.id}">${rupiah(f.harga)} / kursi</button>
      </div>`
    )
    .join("");
}

// Klik harga -> buka form dengan film terpilih
$("#daftarFilm").addEventListener("click", (e) => {
  const btn = e.target.closest(".harga");
  if (!btn) return;
  $("#tayang").value = btn.dataset.id;
  hitungTotal();
  tampilkanView("pesan");
});

/* =========================================================
   Statistik beranda + F11: Ringkasan
   ========================================================= */
function renderStatistik() {
  const total = pesanan.reduce((a, p) => a + p.total, 0);

  $("#statFilm").textContent = films.length;
  $("#statPesanan").textContent = pesanan.length;
  $("#statUang").textContent = rupiah(total);

  // F11: jumlah, total, item terbanyak
  $("#sumJumlah").textContent = pesanan.length + " pesanan";
  $("#sumTotal").textContent = rupiah(total);

  const hitung = {};
  pesanan.forEach((p) => { hitung[p.judul] = (hitung[p.judul] || 0) + p.kursi; });
  let terbanyak = "-";
  let max = 0;
  for (const judul in hitung) {
    if (hitung[judul] > max) { max = hitung[judul]; terbanyak = judul + " (" + max + " kursi)"; }
  }
  $("#sumTerbanyak").textContent = terbanyak;
}

/* =========================================================
   F7: Form  |  F9: Perhitungan otomatis
   ========================================================= */
// isi pilihan film
$("#tayang").innerHTML =
  '<option value="">-- Pilih film --</option>' +
  films
    .map((f) => `<option value="${f.id}">${escapeHTML(f.judul)} - ${f.kelas} (${rupiah(f.harga)})</option>`)
    .join("");

// tanggal minimal hari ini
function hariIniISO() {
  const d = new Date();
  d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
  return d.toISOString().split("T")[0];
}
$("#tanggalNonton").min = hariIniISO();

function hitungTotal() {
  const film = films.find((f) => f.id === Number($("#tayang").value));
  const kursi = parseInt($("#jumlah").value) || 0;
  const makanan = Number($("#makanan").value);
  const harga = film ? film.harga : 0;

  const subtotal = harga * kursi;
  const diskon = $("#member").checked ? subtotal * 0.1 : 0;
  const total = subtotal + makanan - diskon;

  $("#rSubtotal").textContent = rupiah(subtotal);
  $("#rMakanan").textContent = rupiah(makanan);
  $("#rDiskon").textContent = "- " + rupiah(diskon);
  $("#rTotal").textContent = rupiah(total);
  return { subtotal, makanan, diskon, total };
}
["tayang", "jumlah", "makanan", "member"].forEach((id) => {
  $("#" + id).addEventListener("input", hitungTotal);
  $("#" + id).addEventListener("change", hitungTotal);
});

/* =========================================================
   F8: Validasi dengan pesan di halaman (tanpa alert)
   ========================================================= */
function setError(id, pesan) {
  $("#err-" + id).textContent = pesan;
  $("#" + id).classList.toggle("invalid", pesan !== "");
}

function validasi() {
  let valid = true;
  const nama = $("#nama").value.trim();
  const email = $("#email").value.trim();
  const tanggal = $("#tanggalNonton").value;
  const tayang = $("#tayang").value;
  const jumlah = parseInt($("#jumlah").value);

  if (nama.length < 3) { setError("nama", "Nama minimal 3 karakter."); valid = false; }
  else setError("nama", "");

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { setError("email", "Format email tidak valid."); valid = false; }
  else setError("email", "");

  if (!tanggal) { setError("tanggalNonton", "Tanggal nonton wajib diisi."); valid = false; }
  else if (tanggal < hariIniISO()) { setError("tanggalNonton", "Tanggal tidak boleh sebelum hari ini."); valid = false; }
  else setError("tanggalNonton", "");

  if (!tayang) { setError("tayang", "Pilih film dan kelas kursi."); valid = false; }
  else setError("tayang", "");

  if (isNaN(jumlah) || jumlah < 1 || jumlah > 10) { setError("jumlah", "Jumlah kursi harus 1 sampai 10."); valid = false; }
  else setError("jumlah", "");

  return valid;
}

$("#formPesan").addEventListener("submit", (e) => {
  e.preventDefault();
  const status = $("#pesanStatus");

  if (!validasi()) {
    status.className = "status gagal";
    status.textContent = "Pemesanan gagal. Periksa kembali isian yang bertanda merah.";
    return;
  }

  const film = films.find((f) => f.id === Number($("#tayang").value));
  const hitung = hitungTotal();

  pesanan.push({
    id: Date.now(),
    nama: $("#nama").value.trim(),
    email: $("#email").value.trim(),
    tanggal: $("#tanggalNonton").value,
    judul: film.judul,
    kelas: film.kelas,
    kursi: parseInt($("#jumlah").value),
    bayar: document.querySelector('input[name="bayar"]:checked').value,
    total: hitung.total
  });
  simpan();

  status.className = "status sukses";
  status.textContent = "Pemesanan berhasil! Total bayar " + rupiah(hitung.total) + " untuk film " + film.judul + ".";

  $("#formPesan").reset();
  $("#jumlah").value = 1;
  hitungTotal();
  renderTabel();
  renderStatistik();
});

/* =========================================================
   F10: Tabel data dari array + tombol hapus
   ========================================================= */
function renderTabel() {
  const tbody = $("#tabelPesanan");
  $("#kosong").classList.toggle("hidden", pesanan.length > 0);

  tbody.innerHTML = pesanan
    .map(
      (p, i) => `
      <tr>
        <td>${i + 1}</td>
        <td>${escapeHTML(p.nama)}</td>
        <td>${escapeHTML(p.judul)}</td>
        <td>${p.kelas}</td>
        <td>${p.kursi}</td>
        <td>${p.tanggal}</td>
        <td>${p.bayar}</td>
        <td>${rupiah(p.total)}</td>
        <td><button type="button" class="btn-hapus" data-id="${p.id}">Hapus</button></td>
      </tr>`
    )
    .join("");
}

$("#tabelPesanan").addEventListener("click", (e) => {
  const btn = e.target.closest(".btn-hapus");
  if (!btn) return;
  pesanan = pesanan.filter((p) => p.id !== Number(btn.dataset.id));
  simpan();
  renderTabel();
  renderStatistik();
});

/* =========================================================
   Fitur tambahan: Mode gelap (disimpan di localStorage)
   ========================================================= */
function aturMode(gelap) {
  document.body.classList.toggle("dark", gelap);
  $("#btnMode").textContent = gelap ? "☀️" : "🌙";
  try { localStorage.setItem("modeGelapNobar", gelap ? "1" : "0"); } catch (e) {}
}
$("#btnMode").addEventListener("click", () => aturMode(!document.body.classList.contains("dark")));
try { aturMode(localStorage.getItem("modeGelapNobar") === "1"); } catch (e) {}

/* =========================================================
   F12: Footer tahun otomatis
   ========================================================= */
$("#tahun").textContent = new Date().getFullYear();

/* ---------- Jalankan pertama kali ---------- */
renderFilm();
renderTabel();
renderStatistik();
hitungTotal();