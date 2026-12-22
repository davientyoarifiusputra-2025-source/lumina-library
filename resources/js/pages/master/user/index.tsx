import { Head, router, useForm, usePage } from '@inertiajs/react';
import { Pencil, Plus, Search, Trash2, X } from 'lucide-react';
import { useState } from 'react';
import PasswordInput from '@/components/password-input';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

type Pengguna = {
    iduser: number;
    username: string;
    idrole: number | null;
    nama_role: string | null;
};

type Role = {
    idrole: number;
    nama_role: string;
};

type Props = {
    user: Pengguna[];
    role: Role[];
};

type UserErrors = Partial<
    Record<
        'username' | 'password' | 'password_confirmation' | 'idrole' | 'db',
        string
    >
>;

// Sama dengan User::isSuperAdmin()
const ID_SUPER_ADMIN = 5;

const selectCls =
    'h-9 w-full rounded-md border bg-white px-3 text-sm text-black dark:bg-neutral-900 dark:text-white';

export default function UserIndex({ user, role }: Props) {
    const page = usePage();
    const idSaya = page.props.auth.user.iduser;
    const pageErrors = page.props.errors as UserErrors;

    const [tambah, setTambah] = useState(false);

    // null = mode tambah, angka = sedang mengubah user dengan id tersebut
    const [editingId, setEditingId] = useState<number | null>(null);

    const [hapusItem, setHapusItem] = useState<Pengguna | null>(null);
    const [menghapus, setMenghapus] = useState(false);
    const [cari, setCari] = useState('');

    const form = useForm({
        username: '',
        password: '',
        password_confirmation: '',
        idrole: '',
    });

    const errors = form.errors as UserErrors;

    const daftar = user.filter((u) => {
        const kata = cari.trim().toLowerCase();

        return (
            kata === '' ||
            u.username.toLowerCase().includes(kata) ||
            (u.nama_role ?? '').toLowerCase().includes(kata)
        );
    });

    function tutupForm() {
        setTambah(false);
        setEditingId(null);
        form.reset();
        form.clearErrors();
    }

    function bukaTambah() {
        if (tambah && editingId === null) {
            tutupForm();
            return;
        }

        form.reset();
        form.clearErrors();
        setEditingId(null);
        setTambah(true);
    }

    function mulaiEdit(item: Pengguna) {
        form.clearErrors();
        form.setData({
            username: item.username,
            password: '',
            password_confirmation: '',
            idrole: item.idrole === null ? '' : String(item.idrole),
        });
        setEditingId(item.iduser);
        setTambah(true);
        window.scrollTo({ top: 0, behavior: 'smooth' });
    }

    function simpan(e: React.FormEvent) {
        e.preventDefault();

        const opsi = {
            preserveScroll: true,
            onSuccess: tutupForm,
            onError: () => form.reset('password', 'password_confirmation'),
        };

        if (editingId === null) {
            form.post('/master/user', opsi);
        } else {
            form.put(`/master/user/${editingId}`, opsi);
        }
    }

    function konfirmasiHapus() {
        if (!hapusItem) return;

        router.delete(`/master/user/${hapusItem.iduser}`, {
            preserveScroll: true,
            onStart: () => setMenghapus(true),
            onFinish: () => {
                setMenghapus(false);
                setHapusItem(null);
            },
        });
    }

    const editAkunSendiri = editingId === idSaya;

    return (
        <>
            <Head title="Data User" />

            <div className="flex h-full flex-1 flex-col gap-4 p-4">
                {/* ===== HEADER ===== */}
                <div className="flex items-center justify-between gap-4">
                    <div>
                        <h1 className="text-2xl font-bold">Data User</h1>
                        <p className="text-muted-foreground">
                            Kelola akun pengguna dan hak aksesnya.
                        </p>
                    </div>

                    <Button onClick={bukaTambah}>
                        {tambah && editingId === null ? (
                            <>
                                <X className="size-4" /> Tutup Form
                            </>
                        ) : (
                            <>
                                <Plus className="size-4" /> Tambah User
                            </>
                        )}
                    </Button>
                </div>

                {/* Error dari aksi hapus, tampil di luar form */}
                {!tambah && pageErrors.db && (
                    <div className="rounded-lg border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-400">
                        {pageErrors.db}
                    </div>
                )}

                {/* ===== FORM TAMBAH / UBAH ===== */}
                {tambah && (
                    <div className="rounded-xl border p-4">
                        <h2 className="mb-4 text-lg font-semibold">
                            {editingId === null ? 'Tambah User' : 'Ubah User'}
                        </h2>

                        <form onSubmit={simpan} className="flex flex-col gap-4">
                            <div className="grid gap-4 md:grid-cols-2">
                                <div className="grid gap-2">
                                    <Label htmlFor="username">Username</Label>
                                    <Input
                                        id="username"
                                        value={form.data.username}
                                        onChange={(e) =>
                                            form.setData(
                                                'username',
                                                e.target.value,
                                            )
                                        }
                                        placeholder="Contoh: elena_vance"
                                        maxLength={45}
                                        autoComplete="off"
                                    />
                                    {errors.username && (
                                        <p className="text-sm text-red-500">
                                            {errors.username}
                                        </p>
                                    )}
                                </div>

                                <div className="grid gap-2">
                                    <Label htmlFor="idrole">Role</Label>
                                    <select
                                        id="idrole"
                                        className={selectCls}
                                        value={form.data.idrole}
                                        disabled={editAkunSendiri}
                                        onChange={(e) =>
                                            form.setData(
                                                'idrole',
                                                e.target.value,
                                            )
                                        }
                                    >
                                        <option value="">Pilih role</option>
                                        {role.map((r) => (
                                            <option
                                                key={r.idrole}
                                                value={r.idrole}
                                            >
                                                {r.nama_role}
                                            </option>
                                        ))}
                                    </select>
                                    {editAkunSendiri && (
                                        <p className="text-xs text-muted-foreground">
                                            Role akun sendiri tidak dapat
                                            diubah.
                                        </p>
                                    )}
                                    {errors.idrole && (
                                        <p className="text-sm text-red-500">
                                            {errors.idrole}
                                        </p>
                                    )}
                                </div>

                                <div className="grid gap-2">
                                    <Label htmlFor="password">
                                        Password
                                        {editingId !== null && (
                                            <span className="font-normal text-muted-foreground">
                                                {' '}
                                                (kosongkan jika tidak diubah)
                                            </span>
                                        )}
                                    </Label>
                                    <PasswordInput
                                        id="password"
                                        value={form.data.password}
                                        onChange={(e) =>
                                            form.setData(
                                                'password',
                                                e.target.value,
                                            )
                                        }
                                        autoComplete="new-password"
                                    />
                                    {errors.password && (
                                        <p className="text-sm text-red-500">
                                            {errors.password}
                                        </p>
                                    )}
                                </div>

                                <div className="grid gap-2">
                                    <Label htmlFor="password_confirmation">
                                        Konfirmasi Password
                                    </Label>
                                    <PasswordInput
                                        id="password_confirmation"
                                        value={form.data.password_confirmation}
                                        onChange={(e) =>
                                            form.setData(
                                                'password_confirmation',
                                                e.target.value,
                                            )
                                        }
                                        autoComplete="new-password"
                                    />
                                    {errors.password_confirmation && (
                                        <p className="text-sm text-red-500">
                                            {errors.password_confirmation}
                                        </p>
                                    )}
                                </div>
                            </div>

                            {errors.db && (
                                <div className="rounded-lg border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-400">
                                    {errors.db}
                                </div>
                            )}

                            <div className="flex gap-2">
                                <Button
                                    type="submit"
                                    disabled={form.processing}
                                >
                                    {form.processing
                                        ? 'Menyimpan...'
                                        : editingId === null
                                          ? 'Simpan User'
                                          : 'Update User'}
                                </Button>

                                <Button
                                    type="button"
                                    variant="outline"
                                    onClick={tutupForm}
                                >
                                    Batal
                                </Button>
                            </div>
                        </form>
                    </div>
                )}

                {/* ===== PENCARIAN ===== */}
                <div className="relative max-w-sm">
                    <Search className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
                    <Input
                        value={cari}
                        onChange={(e) => setCari(e.target.value)}
                        placeholder="Cari username atau role..."
                        className="pl-9"
                    />
                </div>

                {/* ===== TABEL ===== */}
                <div className="overflow-x-auto rounded-xl border">
                    <table className="w-full text-sm">
                        <thead className="bg-muted">
                            <tr>
                                <th className="p-3 text-left">ID</th>
                                <th className="p-3 text-left">Username</th>
                                <th className="p-3 text-left">Role</th>
                                <th className="p-3 text-right">Aksi</th>
                            </tr>
                        </thead>

                        <tbody>
                            {daftar.map((item) => {
                                const akunSendiri = item.iduser === idSaya;

                                return (
                                    <tr
                                        key={item.iduser}
                                        className={`border-t transition-colors hover:bg-muted/40 ${
                                            editingId === item.iduser
                                                ? 'bg-muted/60'
                                                : ''
                                        }`}
                                    >
                                        <td className="p-3 text-muted-foreground">
                                            {item.iduser}
                                        </td>
                                        <td className="p-3 font-medium">
                                            <span className="flex items-center gap-2">
                                                {item.username}
                                                {akunSendiri && (
                                                    <span className="text-xs font-normal text-muted-foreground">
                                                        (Anda)
                                                    </span>
                                                )}
                                            </span>
                                        </td>
                                        <td className="p-3">
                                            {item.nama_role ? (
                                                <span
                                                    className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset ${
                                                        item.idrole ===
                                                        ID_SUPER_ADMIN
                                                            ? 'bg-violet-500/15 text-violet-400 ring-violet-500/30'
                                                            : 'bg-sky-500/15 text-sky-400 ring-sky-500/30'
                                                    }`}
                                                >
                                                    {item.nama_role}
                                                </span>
                                            ) : (
                                                <span className="text-muted-foreground">
                                                    Tanpa role
                                                </span>
                                            )}
                                        </td>
                                        <td className="p-3">
                                            <div className="flex justify-end gap-2">
                                                <Button
                                                    size="sm"
                                                    variant="outline"
                                                    onClick={() =>
                                                        mulaiEdit(item)
                                                    }
                                                    className="gap-1.5 hover:border-blue-500/50 hover:bg-blue-500/10 hover:text-blue-400"
                                                >
                                                    <Pencil className="size-3.5" />
                                                    Ubah
                                                </Button>

                                                <Button
                                                    size="sm"
                                                    variant="outline"
                                                    disabled={akunSendiri}
                                                    title={
                                                        akunSendiri
                                                            ? 'Tidak dapat menghapus akun sendiri'
                                                            : undefined
                                                    }
                                                    onClick={() =>
                                                        setHapusItem(item)
                                                    }
                                                    className="gap-1.5 hover:border-red-500/50 hover:bg-red-500/10 hover:text-red-400"
                                                >
                                                    <Trash2 className="size-3.5" />
                                                    Hapus
                                                </Button>
                                            </div>
                                        </td>
                                    </tr>
                                );
                            })}

                            {daftar.length === 0 && (
                                <tr>
                                    <td
                                        colSpan={4}
                                        className="p-6 text-center text-muted-foreground"
                                    >
                                        {user.length === 0
                                            ? 'Belum ada data user.'
                                            : 'Tidak ada user yang cocok.'}
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* ===== DIALOG KONFIRMASI HAPUS ===== */}
            <Dialog
                open={hapusItem !== null}
                onOpenChange={(buka) => {
                    if (!buka && !menghapus) setHapusItem(null);
                }}
            >
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Hapus user?</DialogTitle>
                        <DialogDescription>
                            Akun{' '}
                            <span className="font-semibold text-foreground">
                                {hapusItem?.username}
                            </span>{' '}
                            akan dihapus permanen. User yang punya riwayat
                            transaksi tidak dapat dihapus.
                        </DialogDescription>
                    </DialogHeader>

                    <DialogFooter className="gap-2">
                        <Button
                            variant="outline"
                            onClick={() => setHapusItem(null)}
                            disabled={menghapus}
                        >
                            Batal
                        </Button>
                        <Button
                            variant="destructive"
                            onClick={konfirmasiHapus}
                            disabled={menghapus}
                        >
                            {menghapus ? 'Memproses...' : 'Ya, Hapus'}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </>
    );
}
