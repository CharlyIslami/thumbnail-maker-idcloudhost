<?php
const UNSPLASH_UTM = '?utm_source=idcloudhost_blog_thumbnail_generator&utm_medium=referral';

function cariUnsplash(string $kunci, string $kata, int $halaman = 1, int $perHalaman = 12): array
{
    $parameter = http_build_query([
        'query'          => $kata,
        'page'           => $halaman,
        'per_page'       => $perHalaman,
        'content_filter' => 'high',
    ]);

    $url = 'https://api.unsplash.com/search/photos?' . $parameter;

    $curl = curl_init($url);
    curl_setopt($curl, CURLOPT_RETURNTRANSFER, true);
    curl_setopt($curl, CURLOPT_TIMEOUT, 10);
    curl_setopt($curl, CURLOPT_HTTPHEADER, [
        'Authorization: Client-ID ' . $kunci,
        'Accept-Version: v1',
    ]);

    $balasan = curl_exec($curl);
    $status  = curl_getinfo($curl, CURLINFO_HTTP_CODE);
    $galat   = curl_error($curl);

    if ($balasan === false || $status !== 200) {
        throw new Exception('Unsplash gagal dihubungi (status ' . $status . ') ' . $galat);
    }

    return json_decode($balasan, true);
}

function seragamkanUnsplash(array $foto): array
{
    return [
        'id'         => 'unsplash-' . $foto['id'],
        'sumber'     => 'Unsplash',
        'sumber_url' => 'https://unsplash.com/' . UNSPLASH_UTM,
        'kecil'      => $foto['urls']['small'],
        'besar'      => $foto['urls']['regular'],
        'halaman'    => $foto['links']['html'] . UNSPLASH_UTM,
        'fotografer' => $foto['user']['name'],
        'profil'     => $foto['user']['links']['html'] . UNSPLASH_UTM,
        'deskripsi'  => $foto['alt_description'] ?? ($foto['description'] ?? ''),
        'unduh'      => $foto['links']['download_location']
                        ?? ('https://api.unsplash.com/photos/' . $foto['id'] . '/download'),
    ];
}

function fotoUnsplash(string $kunci, string $kata, int $halaman = 1, int $perHalaman = 12): array
{
    $hasil = cariUnsplash($kunci, $kata, $halaman, $perHalaman);

    return array_map('seragamkanUnsplash', $hasil['results'] ?? []);
}

