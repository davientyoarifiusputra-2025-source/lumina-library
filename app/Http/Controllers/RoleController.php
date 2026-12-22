<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;

class RoleController extends Controller
{
    // READ: daftar role dibaca lewat VIEW
    public function index()
    {
        return Inertia::render('master/role/index', [
            'role' => DB::connection('lumina')->select(
                'SELECT v.id_peran AS idrole,
                        v.nama_peran AS nama_role,
                        (SELECT COUNT(*) FROM user u WHERE u.idrole = v.id_peran) AS jumlah_user
                 FROM view_role v
                 ORDER BY v.id_peran'
            ),
        ]);
    }

    // CREATE
    public function store(Request $r)
    {
        $d = $r->validate([
            'nama_role' => 'required|string|max:100',
        ]);

        $nama = trim($d['nama_role']);

        if ($this->namaDipakai($nama)) {
            return back()->withErrors(['nama_role' => 'Nama role sudah digunakan.']);
        }

        DB::connection('lumina')->insert(
            'INSERT INTO role (nama_role) VALUES (?)',
            [$nama]
        );

        return back();
    }

    // UPDATE
    public function update(Request $r, int $id)
    {
        $d = $r->validate([
            'nama_role' => 'required|string|max:100',
        ]);

        $db = DB::connection('lumina');

        if ($db->select('SELECT 1 FROM role WHERE idrole = ? LIMIT 1', [$id]) === []) {
            return back()->withErrors(['db' => 'Role tidak ditemukan.']);
        }

        $nama = trim($d['nama_role']);

        if ($this->namaDipakai($nama, $id)) {
            return back()->withErrors(['nama_role' => 'Nama role sudah digunakan.']);
        }

        $db->update(
            'UPDATE role SET nama_role = ? WHERE idrole = ?',
            [$nama, $id]
        );

        return back();
    }

    // DELETE: role yang masih dipakai user tidak boleh dihapus
    public function destroy(int $id)
    {
        $db = DB::connection('lumina');

        if ($db->select('SELECT 1 FROM role WHERE idrole = ? LIMIT 1', [$id]) === []) {
            return back()->withErrors(['db' => 'Role tidak ditemukan.']);
        }

        // Role Super Admin dipakai untuk hak akses (User::isSuperAdmin)
        if ($id === 5) {
            return back()->withErrors(['db' => 'Role Super Admin tidak dapat dihapus.']);
        }

        if ($db->select('SELECT 1 FROM user WHERE idrole = ? LIMIT 1', [$id]) !== []) {
            return back()->withErrors(['db' => 'Role masih dipakai pengguna, tidak dapat dihapus.']);
        }

        $db->update('DELETE FROM role WHERE idrole = ?', [$id]);

        return back();
    }

    private function namaDipakai(string $nama, ?int $kecuali = null): bool
    {
        $sql = 'SELECT 1 FROM role WHERE nama_role = ?';
        $bindings = [$nama];

        if ($kecuali !== null) {
            $sql .= ' AND idrole <> ?';
            $bindings[] = $kecuali;
        }

        return DB::connection('lumina')->select($sql.' LIMIT 1', $bindings) !== [];
    }
}
