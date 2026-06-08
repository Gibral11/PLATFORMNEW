// === GUARD: Cek token, kalau tidak ada → ke login ===
const myToken = localStorage.getItem('token_toko');
if (!myToken) {
    alert('Sesi habis! Silakan login terlebih dahulu.');
    window.location.href = 'login.html';
}

function logout() {
    if (confirm('Yakin ingin keluar dari sistem?')) {
        localStorage.removeItem('token_toko');
        window.location.href = 'login.html';
    }
}

function cekAksesError(status) {
    if (status === 401 || status === 403) {
        alert('Sesi tidak valid. Silakan login ulang.');
        localStorage.removeItem('token_toko');
        window.location.href = 'login.html';
    }
}

// === AMBIL DATA ===
async function ambilDataBarang() {
    try {
        const response = await fetch('http://localhost/platform/api-toko/get_barang.php');
        const hasil    = await response.json();
        let tabel      = document.getElementById('tabel-barang');

        if (hasil.status === 'success') {
            let barisHTML = '';
            hasil.data.forEach(barang => {
                barisHTML += `
                    <tr class="border-b text-center p-2 hover:bg-gray-50">
                        <td class="py-2">${barang.id}</td>
                        <td class="py-2">${barang.nama_barang}</td>
                        <td class="py-2">Rp ${parseInt(barang.harga).toLocaleString('id-ID')}</td>
                        <td class="py-2">
                            <div class="flex justify-center gap-2">
                                <button onclick="bukaModalEdit(${barang.id}, '${barang.nama_barang.replace(/'/g, "\\'")}', ${barang.harga})"
                                    aria-label="Edit" title="Edit"
                                    style="width:32px;height:32px;border-radius:6px;background:#FAEEDA;border:0.5px solid #FAC775;color:#854F0B;display:flex;align-items:center;justify-content:center;cursor:pointer;">
                                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                                        <path d="M7 7H6a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h9a2 2 0 0 0 2-2v-1"/><path d="M20.385 6.585a2.1 2.1 0 0 0-2.97-2.97L9 12v3h3l8.385-8.415z"/>
                                    </svg>
                                </button>
                                <button onclick="hapusBarang(${barang.id})"
                                    aria-label="Hapus" title="Hapus"
                                    style="width:32px;height:32px;border-radius:6px;background:#FCEBEB;border:0.5px solid #F7C1C1;color:#A32D2D;display:flex;align-items:center;justify-content:center;cursor:pointer;">
                                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                                        <path d="M4 7h16"/><path d="M5 7l1 12a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2l1-12"/><path d="M9 7V4h6v3"/>
                                    </svg>
                                </button>
                            </div>
                        </td>
                    </tr>`;
            });
            tabel.innerHTML = barisHTML || `<tr><td colspan="4" class="text-center text-gray-400 p-6">📭 Belum ada data barang.</td></tr>`;
        } else {
            tabel.innerHTML = `<tr><td colspan="4" class="text-center text-red-500 p-4">Data gagal dimuat</td></tr>`;
        }
    } catch (error) {
        document.getElementById('tabel-barang').innerHTML =
            `<tr><td colspan="4" class="text-center text-red-500 p-4">Error koneksi ke server</td></tr>`;
        console.error(error);
    }
}

// === TAMBAH BARANG ===
async function tambahBarang() {
    const nama  = document.getElementById("nama").value.trim();
    const harga = document.getElementById("harga").value.trim();
    if (!nama || !harga) { alert("Isi dulu semua!"); return; }

    try {
        const response = await fetch('http://localhost/platform/api-toko/tambah_barang.php', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': myToken          // ← TOKEN VIP
            },
            body: JSON.stringify({ nama_barang: nama, harga: harga })
        });
        const hasil = await response.json();
        if (hasil.status === 'success') {
            document.getElementById("nama").value  = "";
            document.getElementById("harga").value = "";
            ambilDataBarang();
        } else {
            alert(hasil.pesan || "Gagal tambah barang!");
            cekAksesError(response.status);
        }
    } catch (error) {
        console.error(error); alert("Gagal koneksi ke server");
    }
}

// === HAPUS BARANG ===
function hapusBarang(id_target) {
    const modal = document.getElementById('modal-konfirmasi');
    const btnOk = document.getElementById('konfirmasi-ok');
    modal.classList.remove('hidden');

    const btnBaru = btnOk.cloneNode(true);
    btnOk.parentNode.replaceChild(btnBaru, btnOk);

    btnBaru.addEventListener('click', async () => {
        tutupModalKonfirmasi();
        try {
            const response = await fetch('http://localhost/platform/api-toko/hapus_barang.php', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': myToken      // ← TOKEN VIP
                },
                body: JSON.stringify({ id: id_target })
            });
            const hasil = await response.json();
            if (hasil.status === 'success') {
                ambilDataBarang();
            } else {
                alert('Gagal: ' + hasil.pesan);
                cekAksesError(response.status);
            }
        } catch (error) {
            console.error(error); alert('Gagal terhubung ke server.');
        }
    });
}

function tutupModalKonfirmasi() {
    document.getElementById('modal-konfirmasi').classList.add('hidden');
}
document.getElementById('modal-konfirmasi').addEventListener('click', function(e) {
    if (e.target === this) tutupModalKonfirmasi();
});

// === EDIT BARANG ===
function bukaModalEdit(id, nama, harga) {
    document.getElementById('edit-id').value    = id;
    document.getElementById('edit-nama').value  = nama;
    document.getElementById('edit-harga').value = harga;
    document.getElementById('modal-edit').classList.remove('hidden');
}

function tutupModalEdit() {
    document.getElementById('modal-edit').classList.add('hidden');
}

async function simpanEdit() {
    const id    = document.getElementById('edit-id').value;
    const nama  = document.getElementById('edit-nama').value.trim();
    const harga = document.getElementById('edit-harga').value;
    if (!nama || !harga) { alert("Nama dan harga tidak boleh kosong!"); return; }

    try {
        const response = await fetch('http://localhost/platform/api-toko/Edit_barang.php', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': myToken          // ← TOKEN VIP
            },
            body: JSON.stringify({ id: id, nama_barang: nama, harga: harga })
        });
        const hasil = await response.json();
        if (hasil.status === 'success') {
            tutupModalEdit(); ambilDataBarang();
        } else {
            alert('Gagal edit: ' + hasil.pesan);
            cekAksesError(response.status);
        }
    } catch (error) {
        console.error(error); alert("Gagal koneksi ke server");
    }
}

document.getElementById('modal-edit').addEventListener('click', function(e) {
    if (e.target === this) tutupModalEdit();
});

// === INIT ===
ambilDataBarang();
setInterval(ambilDataBarang, 3000);

if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
        navigator.serviceWorker.register('sw.js')
            .then(reg => console.log('Service Worker Berhasil!', reg.scope))
            .catch(err => console.error('Service Worker Gagal:', err));
    });
}