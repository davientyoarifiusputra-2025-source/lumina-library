<?php

namespace App\Http\Controllers;

use Illuminate\Database\QueryException;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;

class MarginPenjualanController extends Controller
{
    // READ: riwayat margin + margin yang sedang aktif
    public function index()
    {
        $db = DB::connection('lumina');

        $marginAktif = $db->select(
            'SELECT id_aturan, persentase_aktif, tanggal_dibuat
             FROM view_margin_aktif
             LIMIT 1'
        );

        return Inertia::render('master/margin-penjualan/index', [
            'margin' => $db->select('CALL sp_margin_penjualan_read(?)', [null]),
            'margin_aktif' => $marginAktif[0] ?? null,
            'margin_aktif_persen' => (float) ($db->select('SELECT fn_margin_aktif() AS persen')[0]->persen ?? 0),
        ]);
    }

    // CREATE: margin baru otomatis menonaktifkan margin aktif sebelumnya
    public function store(Request $r)
    {
        $d = $r->validate([
            'persen' => 'required|numeric|min:0|max:100',
        ], [
            'persen.required' => 'Persentase margin wajib diisi.',
            'persen.numeric' => 'Persentase margin harus berupa angka.',
            'persen.min' => 'Persentase margin tidak boleh kurang dari 0.',
            'persen.max' => 'Persentase margin tidak boleh lebih dari 100.',
        ]);

        return $this->jalankan('sp_margin_penjualan_create', [
            $d['persen'],
            $r->user()->getAuthIdentifier(),
        ]);
    }

    // DELETE: soft delete (status = 0), riwayat tetap tersimpan
    public function destroy(int $id)
    {
        return $this->jalankan('sp_margin_penjualan_delete', [$id]);
    }

    // ACTIVATE: jadikan margin ini satu-satunya margin aktif
    public function activate(int $id)
    {
        return $this->jalankan('sp_margin_penjualan_activate', [$id]);
    }

    // Jalankan SP; kalau SP melempar SIGNAL, pesannya dikirim ke layar
    private function jalankan(string $sp, array $params)
    {
        try {
            $marks = implode(',', array_fill(0, count($params), '?'));
            DB::connection('lumina')->select("CALL {$sp}({$marks})", $params);
        } catch (QueryException $e) {
            return back()->withErrors(['db' => $e->errorInfo[2] ?? $e->getMessage()]);
        }

        return back();
    }
}
