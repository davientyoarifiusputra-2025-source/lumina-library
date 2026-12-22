<?php

namespace App\Http\Controllers;

use Illuminate\Database\QueryException;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;

class PenerimaanController extends Controller
{
    // READ: data penerimaan dan pengadaan yang masih diproses
    public function index()
    {
        $db = DB::connection('lumina');

        return Inertia::render('transaksi/penerimaan/index', [
            'penerimaan' => $db->select(
                'SELECT * FROM view_penerimaan ORDER BY id_penerimaan DESC'
            ),

            'detail' => $db->select(
                'SELECT * FROM view_detail_penerimaan ORDER BY id_penerimaan, id_detail'
            ),

            'pengadaanSisa' => $db->select(
                'SELECT s.*
                FROM view_pengadaan_sisa s
                INNER JOIN view_pengadaan p
                    ON p.id_pengadaan = s.id_pengadaan
                WHERE s.sisa > 0
                AND p.status_pengadaan = "Diproses"
                ORDER BY s.id_pengadaan, s.judul_koleksi'
            ),
        ]);
    }

    // CREATE: membuat header penerimaan
    public function store(Request $r)
    {
        $d = $r->validate([
            'id_pengadaan' => 'required|integer',
        ]);

        try {
            DB::connection('lumina')->select('CALL sp_penerimaan_create(?, ?)', [
                $d['id_pengadaan'],
                Auth::id(),
            ]);
        } catch (QueryException $e) {
            return back()->withErrors([
                'db' => $e->errorInfo[2] ?? $e->getMessage(),
            ]);
        }

        return back();
    }

    // CREATE: menambahkan barang ke penerimaan
    public function tambahDetail(Request $r, int $id)
    {
        $d = $r->validate([
            'idbarang' => 'required|integer',
            'jumlah' => 'required|integer|min:1',
        ]);

        try {
            DB::connection('lumina')->select('CALL sp_detail_penerimaan_add(?, ?, ?)', [
                $id,
                $d['idbarang'],
                $d['jumlah'],
            ]);
        } catch (QueryException $e) {
            return back()->withErrors([
                'db' => $e->errorInfo[2] ?? $e->getMessage(),
            ]);
        }

        return back();
    }
}
