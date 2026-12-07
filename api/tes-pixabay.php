<?php
require __DIR__ . '/providers/pixabay.php';

$config = require __DIR__ . '/config.php';

header('Content-Type: application/json; charset=utf-8');

try {
    $hasil = fotoPixabay($config['pixabay_key'], 'server');
    echo json_encode($hasil, JSON_PRETTY_PRINT | JSON_UNESCAPED_SLASHES);
} catch (Exception $e) {
    http_response_code(500);
    echo $e->getMessage();
}