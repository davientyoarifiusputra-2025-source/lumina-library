<?php

namespace App\Http\Controllers;

use Illuminate\Database\QueryException;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;

class BarangController extends Controller
{
    // READ: koleksi + harga jual + stok dibaca lewat stored procedure
    public function index()
    {
        $db = DB::connection('lumina');

        return Inertia::render('master/barang/index', [
            'barang' => $db->select('CALL sp_barang_read(?)', [null]),
            'satuan' => $db->select(
                "SELECT id_satuan AS idsatuan, wujud_fisik AS nama_satuan
                 FROM view_satuan
                 WHERE status_penggunaan = 'Aktif'
                 ORDER BY wujud_fisik"
            ),
        ]);
    }

    // CREATE: SP baru karena sebelumnya belum ada
    public function store(Request $r)
    {
        $d = $r->validate($this->aturan(), $this->pesan());

        return $this->jalankan('sp_barang_create', [
            $d['jenis'],
            trim($d['nama']),
            $d['idsatuan'],
            $d['harga'],
        ]);
    }

    // UPDATE: memakai SP yang sudah ada
    public function update(Request $r, int $id)
    {
        $d = $r->validate($this->aturan(), $this->pesan());

        return $this->jalankan('sp_barang_update', [
            $id,
            $d['jenis'],
            trim($d['nama']),
            $d['idsatuan'],
            $d['harga'],
        ]);
    }

    // DELETE: soft delete di dalam SP (ditolak jika stok masih ada)
    public function destroy(int $id)
    {
        return $this->jalankan('sp_barang_delete', [$id]);
    }

    private function aturan(): array
    {
        return [
            'jenis' => 'required|in:B,M',
            'nama' => 'required|string|max:45',
            'idsatuan' => 'required|integer',
            'harga' => 'required|integer|min:1',
        ];
    }

    private function pesan(): array
    {
        return [
            'jenis.required' => 'Jenis koleksi wajib dipilih.',
            'jenis.in' => 'Jenis koleksi harus B (Buku Fisik) atau M (Manuskrip).',
            'nama.required' => 'Judul koleksi wajib diisi.',
            'nama.max' => 'Judul koleksi maksimal 45 karakter.',
            'idsatuan.required' => 'Satuan wajib dipilih.',
            'idsatuan.integer' => 'Satuan tidak valid.',
            'harga.required' => 'Harga dasar wajib diisi.',
            'harga.integer' => 'Harga dasar harus berupa angka bulat.',
            'harga.min' => 'Harga dasar harus lebih dari 0.',
        ];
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
