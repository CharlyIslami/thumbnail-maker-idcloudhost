<?php
$lokasiConfig = file_exists(__DIR__ . '/config.php')
    ? __DIR__ . '/config.php'
    : dirname(__DIR__, 2) . '/thumbnail-maker-config.php';

$config = require $lokasiConfig;

header('Content-Type: application/json; charset=utf-8');

$unduh  = $_GET['unduh'] ?? '';
$bagian = parse_url($unduh);

$aman = ($bagian['scheme'] ?? '') === 'https'
     && ($bagian['host'] ?? '') === 'api.unsplash.com'
     && preg_match('#^/photos/[A-Za-z0-9_-]+/download$#', $bagian['path'] ?? '') === 1;

if (!$aman) {
    http_response_code(400);
    echo json_encode(['ok' => false, 'pesan' => 'Alamat tidak diizinkan.']);
    exit;
}

$curl = curl_init($unduh);
curl_setopt($curl, CURLOPT_RETURNTRANSFER, true);
curl_setopt($curl, CURLOPT_TIMEOUT, 10);
curl_setopt($curl, CURLOPT_HTTPHEADER, [
    'Authorization: Client-ID ' . $config['unsplash_key'],
    'Accept-Version: v1',
]);

curl_exec($curl);
$status = curl_getinfo($curl, CURLINFO_HTTP_CODE);

if ($status !== 200) {
    error_log('lapor-unsplash gagal: status ' . $status);
    http_response_code(502);
    echo json_encode(['ok' => false, 'pesan' => 'Gagal melapor ke Unsplash.']);
    exit;
}

echo json_encode(['ok' => true]);