<?php
require __DIR__ . '/providers/pixabay.php';
require __DIR__ . '/providers/unsplash.php';
require __DIR__ . '/cache.php';

$lokasiConfig = file_exists(__DIR__ . '/config.php')
    ? __DIR__ . '/config.php'
    : dirname(__DIR__, 2) . '/thumbnail-maker-config.php';

$config = require $lokasiConfig;
const FOTO_PIXABAY  = 40;
const FOTO_UNSPLASH = 30;

header('Content-Type: application/json; charset=utf-8');

$kata    = trim($_GET['q'] ?? '');
$halaman = max(1, (int) ($_GET['halaman'] ?? 1));

if ($kata === '' || mb_strlen($kata) > 100) {
    http_response_code(400);
    echo json_encode(['kesalahan' => ['Kata kunci kosong atau lebih dari 100 karakter.']]);
    exit;
}

$kunciCache = 'q=' . mb_strtolower($kata) . '|halaman=' . $halaman . '|v2';

$tersimpan = bacaCache($kunciCache);

if ($tersimpan !== null) {
    $tersimpan['dari_cache'] = true;
    echo json_encode($tersimpan, JSON_UNESCAPED_SLASHES);
    exit;
}

function selangSeling(array $daftar): array
{
    $hasil = [];
    $paling = $daftar ? max(array_map('count', $daftar)) : 0;

    for ($i = 0; $i < $paling; $i++) {
        foreach ($daftar as $satu) {
            if (isset($satu[$i])) {
                $hasil[] = $satu[$i];
            }
        }
    }

    return $hasil;
}

$daftar    = [];
$kesalahan = [];

try {
    $daftar[] = fotoPixabay($config['pixabay_key'], $kata, $halaman, FOTO_PIXABAY);
} catch (Exception $e) {
    error_log($e->getMessage());
    $kesalahan[] = 'Pixabay tidak dapat dihubungi.';
}

try {
    $daftar[] = fotoUnsplash($config['unsplash_key'], $kata, $halaman, FOTO_UNSPLASH);
} catch (Exception $e) {
    error_log($e->getMessage());
    $kesalahan[] = 'Unsplash tidak dapat dihubungi.';
}

if (count($kesalahan) === 2) {
    http_response_code(502);
}

$jawaban = [
    'foto'       => selangSeling($daftar),
    'halaman'    => $halaman,
    'kesalahan'  => $kesalahan,
    'dari_cache' => false,
];

if (!$kesalahan) {
    simpanCache($kunciCache, $jawaban);
}

echo json_encode($jawaban, JSON_UNESCAPED_SLASHES);