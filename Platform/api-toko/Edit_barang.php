<?php
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type, Authorization");
header("Content-Type: application/json; charset=UTF-8");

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

$input       = json_decode(file_get_contents("php://input"), true);
$id          = isset($input['id'])          ? intval($input['id']) : 0;
$nama_barang = isset($input['nama_barang']) ? mysqli_real_escape_string($koneksi, $input['nama_barang']) : '';
$harga       = isset($input['harga'])       ? intval($input['harga']) : 0;

if (!$id || !$nama_barang || !$harga) {
    echo json_encode(["status" => "error", "pesan" => "Data tidak lengkap!"]); exit();
}

$query = "UPDATE barang SET nama_barang='$nama_barang', harga=$harga WHERE id=$id";
if (mysqli_query($koneksi, $query)) {
    echo json_encode(["status" => "success", "pesan" => "Barang berhasil diperbarui!"]);
} else {
    echo json_encode(["status" => "error", "pesan" => "Gagal memperbarui: " . mysqli_error($koneksi)]);
}
mysqli_close($koneksi);
?>