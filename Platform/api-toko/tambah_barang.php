<?php
error_reporting(0);
ini_set('display_errors', 0);

header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: GET, POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type, Authorization");
header("Content-Type: application/json");

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') { http_response_code(200); exit(); }

include 'koneksi.php';

// === PENGUNCI TOKEN ===
$headers       = apache_request_headers();
$token_dikirim = isset($headers['Authorization']) ? trim($headers['Authorization']) : '';

if ($token_dikirim === '') {
    http_response_code(401);
    die(json_encode(["status" => "error", "pesan" => "Akses Ditolak! Token tidak disertakan."]));
}
$cek_token = mysqli_query($koneksi, "SELECT id FROM users WHERE token='$token_dikirim'");
if (mysqli_num_rows($cek_token) === 0) {
    http_response_code(403);
    die(json_encode(["status" => "error", "pesan" => "Akses Ditolak! Token Invalid."]));
}
// === LANJUT LOGIKA ===

$data  = json_decode(file_get_contents("php://input"), true);
$nama  = $data['nama_barang'] ?? '';
$harga = $data['harga'] ?? '';

if (!$nama || !$harga) {
    echo json_encode(["status" => "error", "pesan" => "Data tidak lengkap"]);
    exit;
}

$sql = "INSERT INTO barang (nama_barang, harga) VALUES ('$nama', '$harga')";
if (mysqli_query($koneksi, $sql)) {
    echo json_encode(["status" => "success", "pesan" => "Barang berhasil ditambahkan!"]);
} else {
    echo json_encode(["status" => "error", "pesan" => mysqli_error($koneksi)]);
}
?>