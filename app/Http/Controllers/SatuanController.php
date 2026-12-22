<?php

namespace App\Http\Controllers;

use Illuminate\Database\QueryException;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;

class SatuanController extends Controller
{
    // READ: daftar satuan dibaca lewat stored procedure
    public function index()
    {
        return Inertia::render('master/satuan/index', [
            'satuan' => DB::connection('lumina')->select('CALL sp_satuan_read(?)', [null]),
        ]);
    }

    // CREATE
    public function store(Request $r)
    {
        $d = $r->validate([
            'nama_satuan' => 'required|string|max:45',
        ], [
            'nama_satuan.required' => 'Nama satuan wajib diisi.',
            'nama_satuan.max' => 'Nama satuan maksimal 45 karakter.',
        ]);

        return $this->jalankan('sp_satuan_create', [trim($d['nama_satuan'])]);
    }

    // UPDATE
    public function update(Request $r, int $id)
    {
        $d = $r->validate([
            'nama_satuan' => 'required|string|max:45',
        ], [
            'nama_satuan.required' => 'Nama satuan wajib diisi.',
            'nama_satuan.max' => 'Nama satuan maksimal 45 karakter.',
        ]);

        return $this->jalankan('sp_satuan_update', [$id, trim($d['nama_satuan'])]);
    }

    // DELETE: soft delete di dalam SP
    public function destroy(int $id)
    {
        return $this->jalankan('sp_satuan_delete', [$id]);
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
