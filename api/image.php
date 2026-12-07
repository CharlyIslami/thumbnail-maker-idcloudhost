<?php

$url    = $_GET['url'] ?? '';
$bagian = parse_url($url);
$host   = $bagian['host'] ?? '';

$aman = ($bagian['scheme'] ?? '') === 'https'
     && preg_match('/(^|\.)pixabay\.com$/i', $host) === 1;

if (!$aman) {
    http_response_code(400);
    exit('Alamat gambar tidak diizinkan.');
}

$curl = curl_init($url);
curl_setopt($curl, CURLOPT_RETURNTRANSFER, true);
curl_setopt($curl, CURLOPT_FOLLOWLOCATION, true);
curl_setopt($curl, CURLOPT_MAXREDIRS, 3);
curl_setopt($curl, CURLOPT_TIMEOUT, 20);
curl_setopt($curl, CURLOPT_MAXFILESIZE, 15 * 1024 * 1024);

$gambar = curl_exec($curl);
$status = curl_getinfo($curl, CURLINFO_HTTP_CODE);
$jenis  = (string) curl_getinfo($curl, CURLINFO_CONTENT_TYPE);

if ($gambar === false || $status !== 200 || strpos($jenis, 'image/') !== 0) {
    error_log('image.php gagal: status ' . $status . ', jenis ' . $jenis);
    http_response_code(502);
    exit('Gambar tidak dapat diambil.');
}

header('Content-Type: ' . $jenis);
header('Cache-Control: public, max-age=3600');
echo $gambar;