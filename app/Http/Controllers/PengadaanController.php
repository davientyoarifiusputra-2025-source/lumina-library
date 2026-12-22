<?php

namespace App\Http\Controllers;

use Illuminate\Database\QueryException;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;

class PengadaanController extends Controller
{
    // READ: semua data dibaca lewat VIEW
    public function index()
    {
        $db = DB::connection('lumina');

        return Inertia::render('transaksi/pengadaan/index', [
            'pengadaan' => $db->select('SELECT * FROM view_pengadaan ORDER BY id_pengadaan DESC'),
            'detail' => $db->select('SELECT * FROM view_detail_pengadaan ORDER BY id_pengadaan, id_detail'),
            'vendor' => $db->select(
                "SELECT id_sumber, nama_penerbit_donatur FROM view_vendor
                 WHERE status_kemitraan = 'Aktif Bekerja Sama' ORDER BY nama_penerbit_donatur"
            ),
            'koleksi' => $db->select(
                "SELECT id_koleksi, judul_koleksi, nilai_ganti_rugi AS harga FROM view_barang
                 WHERE status = 'Ada Buku' ORDER BY judul_koleksi"
            ),
        ]);
    }

    // CREATE: header + semua item dalam satu transaksi
    public function store(Request $r)
    {
        $d = $r->validate([
            'vendor' => 'required|integer',
            'items' => 'required|array|min:1',
            'items.*.idbarang' => 'required|integer|distinct',
            'items.*.jumlah' => 'required|integer|min:1',
            'items.*.harga' => 'nullable|integer|min:1',   // kosong = pakai harga barang
        ]);

        try {
            DB::connection('lumina')->transaction(function () use ($d) {
                // petugas = akun yang sedang login
                $created = DB::connection('lumina')->select(
                    'CALL sp_pengadaan_create(?, ?)',
                    [Auth::id(), $d['vendor']]
                );
                $id = (int) $created[0]->idpengadaan;

                foreach ($d['items'] as $it) {
                    DB::connection('lumina')->select(
                        'CALL sp_detail_pengadaan_add(?, ?, ?, ?)',
                        [
                            $id, $it['idbarang'], $it['jumlah'], $it['harga'] ?? null,
                        ]
                    );
                }
            });
        } catch (QueryException $e) {
            return back()->withErrors(['db' => $e->errorInfo[2] ?? $e->getMessage()]);
        }

        return back();
    }

    // "DELETE": pengadaan dibatalkan (status D), bukan dihapus
    public function batal(int $id)
    {
        try {
            DB::connection('lumina')->select('CALL sp_pengadaan_batal(?)', [$id]);
        } catch (QueryException $e) {
            return back()->withErrors(['db' => $e->errorInfo[2] ?? $e->getMessage()]);
        }

        return back();
    }
}
