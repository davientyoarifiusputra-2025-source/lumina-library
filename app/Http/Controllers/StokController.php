<?php

namespace App\Http\Controllers;

use Illuminate\Support\Facades\DB;
use Inertia\Inertia;

class StokController extends Controller
{
    public function index()
    {
        $db = DB::connection('lumina');

        // Stok memakai function yang sama dengan validasi penjualan
        $stok = $db->select(
            'SELECT v.id_koleksi,
                    v.judul_koleksi,
                    fn_stock_barang(v.id_koleksi) AS stok
             FROM view_barang v
             ORDER BY v.judul_koleksi'
        );

        // Riwayat pergerakan (masuk dari penerimaan, keluar dari penjualan)
        $kartu = $db->select(
            'SELECT * FROM view_kartu_stok ORDER BY id_kartu DESC LIMIT 500'
        );

        return Inertia::render('transaksi/stok/index', [
            'stok' => $stok,
            'kartu' => $kartu,
        ]);
    }
}
