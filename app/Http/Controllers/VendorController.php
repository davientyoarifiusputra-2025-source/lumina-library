<?php

namespace App\Http\Controllers;

use Illuminate\Database\QueryException;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;

class VendorController extends Controller
{
    // READ: daftar vendor dibaca lewat SP, yang membaca dari view_vendor
    public function index()
    {
        return Inertia::render('master/vendor/index', [
            'vendor' => DB::connection('lumina')->select('CALL sp_vendor_read(?)', [null]),
        ]);
    }

    // CREATE
    public function store(Request $r)
    {
        $d = $r->validate($this->aturan());

        return $this->jalankan('sp_vendor_create', [$d['nama'], $d['badan']]);
    }

    // UPDATE
    public function update(Request $r, int $id)
    {
        $d = $r->validate($this->aturan());

        return $this->jalankan('sp_vendor_update', [$id, $d['nama'], $d['badan']]);
    }

    // DELETE (soft delete di dalam SP)
    public function destroy(int $id)
    {
        return $this->jalankan('sp_vendor_delete', [$id]);
    }

    // Validasi lapis pertama (cepat, di sisi Laravel). Pagar terakhir tetap di SP.
    private function aturan(): array
    {
        return [
            'nama' => 'required|string|max:100',
            'badan' => 'required|in:P,I,D,C',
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
