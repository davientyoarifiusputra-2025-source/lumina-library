<?php

namespace App\Http\Controllers;

use Illuminate\Support\Facades\DB;
use Inertia\Inertia;
use Inertia\Response;

class DashboardController extends Controller
{
    public function index(): Response
    {
        $db = DB::connection('lumina');

        // Ringkasan angka utama, semua dibaca lewat VIEW
        $ringkasan = $db->select(
            "SELECT
                (SELECT COUNT(*) FROM view_barang) AS total_koleksi,
                (SELECT COUNT(*) FROM view_vendor WHERE status_kemitraan = 'Aktif Bekerja Sama') AS vendor_aktif,
                (SELECT COUNT(*) FROM view_penjualan) AS total_penjualan,
                (SELECT COALESCE(SUM(total), 0) FROM view_penjualan) AS omzet,
                (SELECT COALESCE(SUM(total), 0) FROM view_penjualan WHERE DATE(tanggal) = CURDATE()) AS omzet_hari_ini,
                (SELECT COUNT(*) FROM view_pengadaan WHERE status_pengadaan = 'Diproses') AS pengadaan_diproses"
        )[0];

        // Penjualan 7 hari terakhir (termasuk hari ini)
        $penjualanHarian = $db->select(
            'SELECT DATE(tanggal) AS tanggal, COUNT(*) AS jumlah, SUM(total) AS total
             FROM view_penjualan
             WHERE tanggal >= CURDATE() - INTERVAL 6 DAY
             GROUP BY DATE(tanggal)
             ORDER BY tanggal'
        );

        // Stok memakai function yang sama dengan validasi penjualan
        $stokMenipis = $db->select(
            'SELECT * FROM (
                SELECT v.id_koleksi, v.judul_koleksi, v.satuan, fn_stock_barang(v.id_koleksi) AS stok
                FROM view_barang v
             ) s
             WHERE s.stok <= 5
             ORDER BY s.stok, s.judul_koleksi
             LIMIT 8'
        );

        return Inertia::render('dashboard', [
            'ringkasan' => $ringkasan,
            'penjualanHarian' => $penjualanHarian,
            'stokMenipis' => $stokMenipis,
            'penjualanTerbaru' => $db->select(
                'SELECT * FROM view_penjualan ORDER BY id_penjualan DESC LIMIT 5'
            ),
            'pengadaanTerbaru' => $db->select(
                'SELECT * FROM view_pengadaan ORDER BY id_pengadaan DESC LIMIT 5'
            ),
            'mutasiTerbaru' => $db->select(
                'SELECT * FROM view_kartu_stok ORDER BY id_kartu DESC LIMIT 8'
            ),
        ]);
    }
}
