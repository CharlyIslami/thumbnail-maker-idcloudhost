<?php

$cacheLuar = dirname(__DIR__, 2) . '/thumbnail-maker-cache';
define('FOLDER_CACHE', is_dir($cacheLuar) ? $cacheLuar : __DIR__ . '/../cache');
const MASA_CACHE   = 86400;

function jalurCache(string $kunci): string
{
    return FOLDER_CACHE . '/' . md5($kunci) . '.json';
}

function bacaCache(string $kunci): ?array
{
    $jalur = jalurCache($kunci);

    if (!is_file($jalur) || time() - filemtime($jalur) > MASA_CACHE) {
        return null;
    }

    $data = json_decode(file_get_contents($jalur), true);

    return is_array($data) ? $data : null;
}

function simpanCache(string $kunci, array $data): void
{
    if (!is_dir(FOLDER_CACHE)) {
        mkdir(FOLDER_CACHE, 0775, true);
    }

    file_put_contents(jalurCache($kunci), json_encode($data, JSON_UNESCAPED_SLASHES), LOCK_EX);
}