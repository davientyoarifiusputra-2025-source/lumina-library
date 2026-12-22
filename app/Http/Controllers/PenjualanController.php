<?php

namespace App\Http\Controllers;

use Illuminate\Database\QueryException;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;

class PenjualanController extends Controller
{
    public function index()
    {
        $db = DB::connection('lumina');

        // 50 penjualan terbaru
        $penjualan = $db->select(
            'SELECT * FROM view_penjualan ORDER BY id_penjualan DESC LIMIT 50'
        );

        // Detail dikirim flat, difilter di React (sama seperti Pengadaan)
        $ids = array_column($penjualan, 'id_penjualan');
        $detail = [];

        if ($ids !== []) {
            $marks = implode(',', array_fill(0, count($ids), '?'));
            $detail = $db->select(
                "SELECT * FROM view_detail_penjualan WHERE id_penjualan IN ({$marks})",
                $ids
            );
        }

        // Koleksi aktif + stok + harga jual (harga barang + margin aktif) dari function DB
        $koleksi = $db->select(
            'SELECT v.*,
                    fn_stock_barang(v.id_koleksi) AS stok,
                    fn_harga_jual(v.id_koleksi)   AS harga_jual
             FROM view_barang v
             JOIN barang b ON b.idbarang = v.id_koleksi
             WHERE b.status = 1'
        );

        $marginAktif = $db->select('SELECT fn_margin_aktif() AS persen');

        return Inertia::render('transaksi/penjualan/index', [
            'penjualan' => $penjualan,
            'detail' => $detail,
            'koleksi' => $koleksi,
            'margin_aktif' => $marginAktif[0]->persen ?? null,
        ]);
    }

    public function store(Request $request)
    {
        $data = $request->validate([
            'items' => ['required', 'array', 'min:1'],
            'items.*.idbarang' => ['required', 'integer'],
            'items.*.jumlah' => ['required', 'integer', 'min:1'],
        ], [
            'items.required' => 'Pilih minimal satu barang.',
            'items.min' => 'Pilih minimal satu barang.',
        ]);

        try {
            DB::connection('lumina')->transaction(function () use ($data, $request) {
                // Margin yang aktif saat transaksi (logika sama dengan fn_margin_aktif)
                $margin = DB::connection('lumina')->select(
                    'SELECT idmargin_penjualan
                     FROM margin_penjualan
                     WHERE status = 1
                     ORDER BY idmargin_penjualan DESC
                     LIMIT 1'
                );
                $idMargin = $margin[0]->idmargin_penjualan ?? null;

                // Header: petugas = akun yang sedang login
                DB::connection('lumina')->insert(
                    'INSERT INTO penjualan (created_at, iduser, idmargin_penjualan)
                     VALUES (?, ?, ?)',
                    [
                        now(),
                        $request->user()->getAuthIdentifier(),
                        $idMargin,
                    ]
                );

                $inserted = DB::connection('lumina')->select('SELECT LAST_INSERT_ID() AS id');
                $idPenjualan = (int) $inserted[0]->id;

                // Detail: SP cek stok, hitung harga jual, trigger update kartu stok
                foreach ($data['items'] as $item) {
                    DB::connection('lumina')->select(
                        'CALL sp_detail_penjualan_add(?, ?, ?)',
                        [
                            $idPenjualan,
                            $item['idbarang'],
                            $item['jumlah'],
                        ]
                    );
                }

                // Total: subtotal + PPN + total
                DB::connection('lumina')->select(
                    'CALL sp_hitung_total_penjualan(?)',
                    [$idPenjualan]
                );
            });
        } catch (QueryException $e) {
            // Pesan dari SIGNAL di SP ada di errorInfo[2]
            return back()->withErrors(['db' => $e->errorInfo[2] ?? $e->getMessage()]);
        }

        return back()->with('success', 'Penjualan berhasil disimpan.');
    }
}
