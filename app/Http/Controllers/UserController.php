<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\Rules\Password;
use Inertia\Inertia;

class UserController extends Controller
{
    // READ: view_user tidak menyimpan idrole, jadi join langsung ke tabel
    public function index()
    {
        $db = DB::connection('lumina');

        return Inertia::render('master/user/index', [
            'user' => $db->select(
                'SELECT u.iduser,
                        u.username,
                        u.idrole,
                        r.nama_role
                 FROM user u
                 LEFT JOIN role r ON u.idrole = r.idrole
                 ORDER BY u.iduser'
            ),
            'role' => $db->select(
                'SELECT idrole, nama_role FROM role ORDER BY nama_role'
            ),
        ]);
    }

    // CREATE
    public function store(Request $r)
    {
        $d = $r->validate([
            'username' => 'required|string|max:45',
            'password' => ['required', 'string', Password::default(), 'confirmed'],
            'idrole' => 'required|integer',
        ]);

        $username = trim($d['username']);

        if ($this->usernameDipakai($username)) {
            return back()->withErrors(['username' => 'Username sudah digunakan.']);
        }

        if (! $this->roleAda($d['idrole'])) {
            return back()->withErrors(['idrole' => 'Role tidak ditemukan.']);
        }

        DB::connection('lumina')->insert(
            'INSERT INTO user (username, password, idrole) VALUES (?, ?, ?)',
            [$username, Hash::make($d['password']), $d['idrole']]
        );

        return back();
    }

    // UPDATE: password hanya diubah kalau diisi
    public function update(Request $r, int $id)
    {
        $d = $r->validate([
            'username' => 'required|string|max:45',
            'password' => ['nullable', 'string', Password::default(), 'confirmed'],
            'idrole' => 'required|integer',
        ]);

        $db = DB::connection('lumina');

        if ($db->select('SELECT 1 FROM user WHERE iduser = ? LIMIT 1', [$id]) === []) {
            return back()->withErrors(['db' => 'Pengguna tidak ditemukan.']);
        }

        $username = trim($d['username']);

        if ($this->usernameDipakai($username, $id)) {
            return back()->withErrors(['username' => 'Username sudah digunakan.']);
        }

        if (! $this->roleAda($d['idrole'])) {
            return back()->withErrors(['idrole' => 'Role tidak ditemukan.']);
        }

        // Cegah admin mengunci dirinya sendiri dari menu Super Admin
        if ($id === (int) $r->user()->getAuthIdentifier() && (int) $d['idrole'] !== 5) {
            return back()->withErrors(['idrole' => 'Anda tidak dapat mengubah role akun sendiri.']);
        }

        $sql = 'UPDATE user SET username = ?, idrole = ?';
        $bindings = [$username, $d['idrole']];

        if (! empty($d['password'])) {
            $sql .= ', password = ?';
            $bindings[] = Hash::make($d['password']);
        }

        $sql .= ' WHERE iduser = ?';
        $bindings[] = $id;

        $db->update($sql, $bindings);

        return back();
    }

    // DELETE: tolak hapus akun sendiri dan akun yang punya riwayat transaksi
    public function destroy(Request $r, int $id)
    {
        $db = DB::connection('lumina');

        if ($id === (int) $r->user()->getAuthIdentifier()) {
            return back()->withErrors(['db' => 'Anda tidak dapat menghapus akun sendiri.']);
        }

        if ($db->select('SELECT 1 FROM user WHERE iduser = ? LIMIT 1', [$id]) === []) {
            return back()->withErrors(['db' => 'Pengguna tidak ditemukan.']);
        }

        $refs = $db->select(
            'SELECT
                (SELECT COUNT(*) FROM margin_penjualan WHERE iduser = ?) +
                (SELECT COUNT(*) FROM penerimaan WHERE iduser = ?) +
                (SELECT COUNT(*) FROM pengadaan WHERE user_iduser = ?) +
                (SELECT COUNT(*) FROM penjualan WHERE iduser = ?) +
                (SELECT COUNT(*) FROM retur WHERE iduser = ?) AS total',
            [$id, $id, $id, $id, $id]
        );

        if ((int) $refs[0]->total > 0) {
            return back()->withErrors([
                'db' => 'Pengguna masih memiliki riwayat transaksi, tidak dapat dihapus.',
            ]);
        }

        $db->update('DELETE FROM user WHERE iduser = ?', [$id]);

        return back();
    }

    private function usernameDipakai(string $username, ?int $kecuali = null): bool
    {
        $sql = 'SELECT 1 FROM user WHERE username = ?';
        $bindings = [$username];

        if ($kecuali !== null) {
            $sql .= ' AND iduser <> ?';
            $bindings[] = $kecuali;
        }

        return DB::connection('lumina')->select($sql.' LIMIT 1', $bindings) !== [];
    }

    private function roleAda(int $idrole): bool
    {
        return DB::connection('lumina')->select(
            'SELECT 1 FROM role WHERE idrole = ? LIMIT 1',
            [$idrole]
        ) !== [];
    }
}
