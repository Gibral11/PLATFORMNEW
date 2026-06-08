<?php
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type, Authorization");
header("Content-Type: application/json");

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') { http_response_code(200); exit(); }

include "koneksi.php";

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

$data      = json_decode(file_get_contents("php://input"), true);
if (isset($data['id'])) {
    $id_barang = mysqli_real_escape_string($koneksi, $data['id']);
    $query     = "DELETE FROM barang WHERE id = '$id_barang'";
    if (mysqli_query($koneksi, $query)) {
        echo json_encode(["status" => "success", "pesan" => "Data barang terhapus!"]);
    } else {
        echo json_encode(["status" => "error", "pesan" => "Gagal menghapus: " . mysqli_error($koneksi)]);
    }
} else {
    echo json_encode(["status" => "error", "pesan" => "ID Barang wajib dikirim!"]);
}
?>