<?php
function cariPixabay(string $kunci, string $kata, int $halaman = 1, int $perHalaman = 12, string $bahasa = 'en'): array
{
    $parameter = http_build_query([
        'key' => $kunci,
        'q' => $kata,
        'lang' => $bahasa,
        'image_type' => 'photo',
        'safesearch' => 'true',
        'page' => $halaman,
        'per_page' => $perHalaman,
    ]);

    $url = 'https://pixabay.com/api/?' . $parameter;

    $curl = curl_init($url);
    curl_setopt($curl, CURLOPT_RETURNTRANSFER, true);
    curl_setopt($curl, CURLOPT_TIMEOUT, 10);

    $balasan = curl_exec($curl);
    $status  = curl_getinfo($curl, CURLINFO_HTTP_CODE);
    $galat   = curl_error($curl);

    if ($balasan === false || $status !== 200) {
        throw new Exception('Pixabay gagal dihubungi (status ' . $status . ') ' . $galat);
    }

    return json_decode($balasan, true);
}

function seragamkanPixabay(array $foto): array
{
    return [
        'id'         => 'pixabay-' . $foto['id'],
        'sumber'     => 'Pixabay',
        'sumber_url' => 'https://pixabay.com/',
        'kecil'      => $foto['webformatURL'],
        'besar'      => $foto['largeImageURL'],
        'halaman'    => $foto['pageURL'],
        'fotografer' => $foto['user'],
        'profil'     => 'https://pixabay.com/users/' . $foto['user'] . '-' . $foto['user_id'] . '/',
        'deskripsi'  => $foto['tags'],
    ];
}

function fotoPixabay(string $kunci, string $kata, int $halaman = 1, int $perHalaman = 12, string $bahasa = 'en'): array
{
    $hasil = cariPixabay($kunci, $kata, $halaman, $perHalaman, $bahasa);

    return array_map('seragamkanPixabay', $hasil['hits'] ?? []);
}
?>