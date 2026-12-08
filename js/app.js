const canvas = document.getElementById("preview-canvas");
const ctx = canvas.getContext("2d");

const LEBAR = 1280;
const TINGGI = 720;

const WARNA_JUDUL = {
  white: "#ffffff",
  navy: "#191E35",
};
const WARNA_DESKRIPSI = {
  grey: "#d1d2d8",
  darkgrey: "#3e465d",
};

let warnaJudul = "white";
let warnaDeskripsi = "grey";

const TEKS_X = 80;
const LEBAR_TEKS = 560;
const JARAK_JUDUL = 64;
const JARAK_SUB = 40;

const AREA_FOTO_X = LEBAR * 0.55;
const AREA_FOTO_LEBAR = LEBAR - AREA_FOTO_X;

const kanvasFoto = document.createElement("canvas");
kanvasFoto.width = AREA_FOTO_LEBAR;
kanvasFoto.height = TINGGI;
const ctxFoto = kanvasFoto.getContext("2d");

let foto = null;

const sliderImgX = document.getElementById("img-x");
const sliderImgY = document.getElementById("img-y");
const sliderZoom = document.getElementById("img-zoom");
const inputFoto = document.getElementById("upload-foto");

const inputJudul = document.getElementById("judul");
const infoHashtag = document.getElementById("hashtag-info");
const sliderTeksY = document.getElementById("text-y");

const btnCariFoto = document.getElementById('btn-cari-foto');
const statusFoto = document.getElementById('foto-status');
const galeri = document.getElementById('galeri');
const btnFotoLainnya = document.getElementById('btn-foto-lainnya');
const idDiGaleri = new Set();
const JUMLAH_TAMPIL = 12;
let antrean = []; 

let kataCari = '';
let halamanSekarang = 0;
let sedangMencari = false;

const kreditFoto = document.getElementById('kredit-foto');

let idTerpilih = '';
let tokenPilih = 0;

function bacaJudul() {
  const teks = inputJudul.value.replace(/#\w+/g, "").replace(/\s+/g, " ");

  const bagian = teks.split("|");

  return {
    judul: bagian[0].trim(),
    subjudul: (bagian[1] || "").trim(),
  };
}

function ambilHashtag() {
  const daftar = inputJudul.value.match(/#\w+/g) || [];
  return daftar.map(function (h) { return h.slice(1); });
}

function perbaruiHashtag() {
  const kata = ambilHashtag();
  infoHashtag.textContent = 'Hashtag ditemukan: ' + (kata.length ? kata.join(', ') : '-');
}

function amanUrl(url) {
  return typeof url === 'string' && url.indexOf('https://') === 0 ? url : '#';
}

function tampilkanRangka(jumlah) {
  galeri.innerHTML = '';

  for (let i = 0; i < jumlah; i++) {
    const kotak = document.createElement('div');
    kotak.className = 'thumb-rangka';
    galeri.appendChild(kotak);
  }
}

function buatThumb(foto, urutan) {
  const figure = document.createElement('figure');
  figure.className = 'thumb';
  figure.style.setProperty('--i', urutan);

  const tombol = document.createElement('button');
  tombol.type = 'button';
  tombol.className = 'thumb-btn';
  tombol.setAttribute('aria-label', 'Pilih foto oleh ' + foto.fotografer + ' dari ' + foto.sumber);

  const gambar = document.createElement('img');
  gambar.alt = foto.deskripsi || 'Foto dari ' + foto.sumber;
  gambar.addEventListener('load', function () { gambar.classList.add('siap'); });
  gambar.addEventListener('error', function () { figure.remove(); });
  gambar.src = amanUrl(foto.kecil);
  tombol.appendChild(gambar);
  tombol.addEventListener('click', function () {
    pilihFoto(foto, figure);
  });

  const kredit = document.createElement('figcaption');
  kredit.className = 'thumb-kredit';

  const linkNama = document.createElement('a');
  linkNama.href = amanUrl(foto.profil);
  linkNama.textContent = foto.fotografer;

  const pemisah = document.createElement('span');
  pemisah.textContent = '·';
  pemisah.setAttribute('aria-hidden', 'true');

  const linkSumber = document.createElement('a');
  linkSumber.href = amanUrl(foto.sumber_url);
  linkSumber.textContent = foto.sumber;

  [linkNama, linkSumber].forEach(function (a) {
    a.target = '_blank';
    a.rel = 'noopener';
  });

  kredit.append(linkNama, pemisah, linkSumber);
  figure.append(tombol, kredit);

  return figure;
}

function buatLink(teks, url) {
  const a = document.createElement('a');
  a.href = amanUrl(url);
  a.textContent = teks;
  a.target = '_blank';
  a.rel = 'noopener';
  return a;
}

function hapusPilihan() {
  galeri.querySelectorAll('.thumb.dipilih').forEach(function (f) {
    f.classList.remove('dipilih');
  });
  kreditFoto.textContent = '';
  idTerpilih = '';
}

function tulisKredit(dataFoto) {
  kreditFoto.textContent = '';
  kreditFoto.append(
    'Photo by ',
    buatLink(dataFoto.fotografer, dataFoto.profil),
    ' on ',
    buatLink(dataFoto.sumber, dataFoto.sumber_url)
  );
}

function laporUnsplash(alamat) {
  if (!alamat) return;

  fetch('api/lapor-unsplash.php?unduh=' + encodeURIComponent(alamat))
    .then(function (respons) {
      if (!respons.ok) console.warn('Laporan ke Unsplash ditolak, status ' + respons.status);
    })
    .catch(function (galat) {
      console.warn('Laporan ke Unsplash gagal', galat);
    });
}

function pilihFoto(dataFoto, figure) {
  const fotoBaru = dataFoto.id !== idTerpilih;

  tokenPilih++;
  const token = tokenPilih;

  statusFoto.textContent = 'Memuat foto…';

  const alamat = dataFoto.sumber === 'Pixabay'
    ? 'api/image.php?url=' + encodeURIComponent(dataFoto.besar)
    : dataFoto.besar;

  const gambarBaru = new Image();
  gambarBaru.crossOrigin = 'anonymous';

  gambarBaru.onload = function () {
    if (token !== tokenPilih) return;

    foto = gambarBaru;

    sliderImgX.value = 50;
    sliderImgY.value = 50;
    sliderZoom.value = 100;

    hapusPilihan();
    figure.classList.add('dipilih');
    idTerpilih = dataFoto.id;
    tulisKredit(dataFoto);

    gambarThumbnail();
    statusFoto.textContent = 'Foto dipakai di thumbnail.';

    if (fotoBaru && dataFoto.sumber === 'Unsplash') {
      laporUnsplash(dataFoto.unduh);
    }
  };

  gambarBaru.onerror = function () {
    if (token !== tokenPilih) return;
    statusFoto.textContent = 'Foto tidak dapat dimuat. Coba foto lain.';
  };

  gambarBaru.src = alamat;
}

async function ambilHalaman(kata, halaman) {
  const respons = await fetch('api/search.php?q=' + encodeURIComponent(kata) + '&halaman=' + halaman);
  const data = await respons.json();

  if (!respons.ok) {
    throw new Error(data.kesalahan.join(' '));
  }

  return data;
}

function tambahkanKeGaleri(daftar) {
  let jumlah = 0;
  let pertama = null;

  daftar.forEach(function (dataFoto) {
    if (idDiGaleri.has(dataFoto.id)) return;
    idDiGaleri.add(dataFoto.id);

    const thumb = buatThumb(dataFoto, jumlah);
    if (!pertama) pertama = thumb;
    galeri.appendChild(thumb);
    jumlah++;
  });

  return { jumlah: jumlah, pertama: pertama };
}

function acak(daftar) {
  const salinan = daftar.slice();

  for (let i = salinan.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    const sementara = salinan[i];
    salinan[i] = salinan[j];
    salinan[j] = sementara;
  }

  return salinan;
}

function tampilkanDariAntrean() {
  const bagian = antrean.splice(0, JUMLAH_TAMPIL);
  return tambahkanKeGaleri(bagian);
}

async function muatKumpulan(kata, halaman) {
  const data = await ambilHalaman(kata, halaman);
  antrean = acak(data.foto);
  return data;
}

async function cariFoto() {
  if (sedangMencari) return;

  const kata = ambilHashtag().join(' ');

  if (!kata) {
    statusFoto.textContent = 'Tambahkan #hashtag dulu, misalnya #server.';
    return;
  }

  sedangMencari = true;
  btnFotoLainnya.hidden = true;
  statusFoto.textContent = 'Mencari foto…';
  tampilkanRangka(JUMLAH_TAMPIL);
  idDiGaleri.clear();
  antrean = [];

  try {
    const data = await muatKumpulan(kata, 1);

    galeri.innerHTML = '';
    const hasil = tampilkanDariAntrean();

    if (hasil.jumlah === 0) {
      statusFoto.textContent = 'Tidak ada foto untuk "' + kata + '". Coba kata kunci lain.';
      return;
    }

    kataCari = kata;
    halamanSekarang = 1;
    btnFotoLainnya.hidden = false;

    const total = hasil.jumlah + antrean.length;
    const catatan = data.kesalahan.length ? ' ' + data.kesalahan.join(' ') : '';
    statusFoto.textContent = hasil.jumlah + ' dari ' + total + ' foto ditampilkan.' + catatan;
  } catch (galat) {
    galeri.innerHTML = '';
    statusFoto.textContent = 'Gagal mencari foto. Coba lagi sebentar lagi.';
    console.error(galat);
  } finally {
    sedangMencari = false;
  }
}

async function fotoLainnya() {
  if (sedangMencari || !kataCari) return;

  sedangMencari = true;
  btnFotoLainnya.disabled = true;
  statusFoto.textContent = 'Memuat foto lainnya…';

  try {
    if (antrean.length === 0) {
      const data = await muatKumpulan(kataCari, halamanSekarang + 1);

      if (data.foto.length === 0) {
        btnFotoLainnya.hidden = true;
        statusFoto.textContent = 'Tidak ada foto lagi untuk "' + kataCari + '".';
        return;
      }

      halamanSekarang++;
    }

    const hasil = tampilkanDariAntrean();

    if (hasil.pertama) {
      hasil.pertama.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      statusFoto.textContent = 'Menampilkan ' + galeri.children.length + ' foto.';
    } else {
      statusFoto.textContent = 'Foto di bagian ini sudah tampil semua. Tekan lagi untuk melanjutkan.';
    }
  } catch (galat) {
    statusFoto.textContent = 'Gagal memuat foto lainnya. Coba lagi.';
    console.error(galat);
  } finally {
    btnFotoLainnya.disabled = false;
    sedangMencari = false;
  }
}

function buatNamaFile() {
  const { judul } = bacaJudul();

  const slug = judul
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60);

  return (slug || "thumbnail") + ".jpg";
}

function pecahBaris(teks, lebarMaks, maksBaris) {
  const kata = teks.split(" ").filter(function (k) {
    return k !== "";
  });
  const baris = [];
  let barisSekarang = "";

  for (const k of kata) {
    const coba = barisSekarang ? barisSekarang + " " + k : k;

    if (ctx.measureText(coba).width > lebarMaks && barisSekarang) {
      baris.push(barisSekarang);
      barisSekarang = k;
    } else {
      barisSekarang = coba;
    }
  }

  if (barisSekarang) baris.push(barisSekarang);

  if (baris.length > maksBaris) {
    const dipotong = baris.slice(0, maksBaris);
    let akhir = dipotong[maksBaris - 1];

    while (
      akhir.length > 0 &&
      ctx.measureText(akhir + "...").width > lebarMaks
    ) {
      akhir = akhir.slice(0, -1);
    }

    dipotong[maksBaris - 1] = akhir.trimEnd() + "...";
    return dipotong;
  }

  return baris;
}

function gambarFoto() {
  if (!foto) return;

  const zoom = Number(sliderZoom.value) / 100;
  const skala =
    Math.max(AREA_FOTO_LEBAR / foto.width, TINGGI / foto.height) * zoom;
  const lebar = foto.width * skala;
  const tinggi = foto.height * skala;

  const x = -(lebar - AREA_FOTO_LEBAR) * (Number(sliderImgX.value) / 100);
  const y = -(tinggi - TINGGI) * (Number(sliderImgY.value) / 100);

  ctxFoto.globalCompositeOperation = "source-over";
  ctxFoto.clearRect(0, 0, AREA_FOTO_LEBAR, TINGGI);
  ctxFoto.drawImage(foto, x, y, lebar, tinggi);

  const gradasi = ctxFoto.createLinearGradient(0, 0, AREA_FOTO_LEBAR, 0);
  gradasi.addColorStop(0, "rgba(0, 0, 0, 0)");
  gradasi.addColorStop(0.4, "rgba(0, 0, 0, 1)");

  ctxFoto.globalCompositeOperation = "destination-in";
  ctxFoto.fillStyle = gradasi;
  ctxFoto.fillRect(0, 0, AREA_FOTO_LEBAR, TINGGI);

  ctx.drawImage(kanvasFoto, AREA_FOTO_X, 0);
}

function gambarThumbnail() {
  ctx.clearRect(0, 0, LEBAR, TINGGI);
  ctx.drawImage(latar, 0, 0, LEBAR, TINGGI);
  gambarFoto();

  const { judul, subjudul } = bacaJudul();

  ctx.textAlign = "left";
  ctx.textBaseline = "top";

  ctx.font = "800 56px Figtree, Arial, sans-serif";
  const barisJudul = pecahBaris(judul, LEBAR_TEKS, 2);

  ctx.font = "600 32px Figtree, Arial, sans-serif";
  const barisSub = pecahBaris(subjudul, LEBAR_TEKS, 3);

  const tinggiBlok =
    barisJudul.length * JARAK_JUDUL + 8 + barisSub.length * JARAK_SUB;
  const posisi = Number(sliderTeksY.value) / 100;
  let y = posisi * (TINGGI - tinggiBlok);

  ctx.fillStyle = WARNA_JUDUL[warnaJudul];
  ctx.font = "800 56px Figtree, Arial, sans-serif";
  for (const baris of barisJudul) {
    ctx.fillText(baris, TEKS_X, y);
    y += JARAK_JUDUL;
  }

  y += 8;

  ctx.fillStyle = WARNA_DESKRIPSI[warnaDeskripsi];
  ctx.font = "600 32px Figtree, Arial, sans-serif";
  for (const baris of barisSub) {
    ctx.fillText(baris, TEKS_X, y);
    y += JARAK_SUB;
  }
}

const latar = new Image();

latar.onload = gambarThumbnail;
latar.onerror = function () {
  console.error("Background tidak ditemukan. Cek nama file di folder assets.");
};

latar.src = "assets/background.jpg";

inputJudul.addEventListener("input", gambarThumbnail);
sliderTeksY.addEventListener("input", gambarThumbnail);
inputJudul.addEventListener("input", perbaruiHashtag);
btnCariFoto.addEventListener('click', cariFoto);
btnFotoLainnya.addEventListener('click', fotoLainnya);
inputFoto.addEventListener("change", function () {
  const berkas = inputFoto.files[0];
  if (!berkas) return;

  const url = URL.createObjectURL(berkas);
  const gambar = new Image();

  gambar.onload = function () {
    foto = gambar;
    hapusPilihan();
    URL.revokeObjectURL(url);
    gambarThumbnail();
  };

  gambar.src = url;
});

const tombolDownload = document.getElementById("btn-download");

tombolDownload.addEventListener("click", function () {
  canvas.toBlob(
    function (blob) {
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");

      link.href = url;
      link.download = buatNamaFile();

      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

      URL.revokeObjectURL(url);
    },
    "image/jpeg",
    0.95,
  );
});

[sliderImgX, sliderImgY, sliderZoom].forEach(function (slider) {
  slider.addEventListener("input", gambarThumbnail);
});

const tombolWarna = document.querySelectorAll(".color-option");

tombolWarna.forEach(function (tombol) {
  tombol.addEventListener("click", function () {
    const target = tombol.dataset.target;
    const warna = tombol.dataset.color;

    if (target === "title") {
      warnaJudul = warna;
    } else {
      warnaDeskripsi = warna;
    }

    const kelompok = tombol.parentElement.querySelectorAll(".color-option");
    kelompok.forEach(function (t) {
      t.classList.remove("active");
    });
    tombol.classList.add("active");

    gambarThumbnail();
  });
});

Promise.all([
  document.fonts.load("800 56px Figtree"),
  document.fonts.load("600 32px Figtree"),
]).then(gambarThumbnail);
