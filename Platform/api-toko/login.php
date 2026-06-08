<?php
include "koneksi.php";

header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Headers: Content-Type, Authorization");

$json_data = file_get_contents("php://input");
$data = json_decode($json_data, true);

if (isset($data['username']) && isset($data['password'])) {

    $username = mysqli_real_escape_string($koneksi, $data['username']);
    $password = mysqli_real_escape_string($koneksi, $data['password']);

    $query  = "SELECT * FROM users WHERE username='$username' AND password='$password'";
    $result = mysqli_query($koneksi, $query);

    if (mysqli_num_rows($result) > 0) {
        $user    = mysqli_fetch_assoc($result);
        $user_id = $user['id'];

        $token = md5(uniqid(rand(), true));
        mysqli_query($koneksi, "UPDATE users SET token='$token' WHERE id='$user_id'");

        echo json_encode([
            "status" => "success",
            "pesan"  => "Login berhasil! Selamat datang, " . $user['username'],
            "token"  => $token
        ]);
    } else {
        http_response_code(401);
        echo json_encode(["status" => "error", "pesan" => "Username atau Password Salah!"]);
    }

} else {
    http_response_code(400);
    echo json_encode(["status" => "error", "pesan" => "Akses Ditolak! Data tidak lengkap."]);
}
?>