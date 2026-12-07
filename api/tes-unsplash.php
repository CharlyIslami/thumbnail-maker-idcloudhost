<?php
require __DIR__ . '/providers/unsplash.php';

$config = require __DIR__ . '/config.php';

header('Content-Type: application/json; charset=utf-8');

try {
    $hasil = fotoUnsplash($config['unsplash_key'], 'server');
    echo json_encode($hasil, JSON_PRETTY_PRINT | JSON_UNESCAPED_SLASHES);
} catch (Exception $e) {
    http_response_code(500);
    echo $e->getMessage();
}