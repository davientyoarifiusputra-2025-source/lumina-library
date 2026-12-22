import { Head, router, useForm, usePage } from '@inertiajs/react';
import { Pencil, Plus, Trash2, X } from 'lucide-react';
import { useState } from 'react';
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

type Role = {
    idrole: number;
    nama_role: string;
    jumlah_user: number;
};

type Props = {
    role: Role[];
};

type RoleErrors = Partial<Record<'nama_role' | 'db', string>>;

// Sama dengan User::isSuperAdmin()
const ID_SUPER_ADMIN = 5;

export default function RoleIndex({ role }: Props) {
    const [tambah, setTambah] = useState(false);

    // null = mode tambah, angka = sedang mengubah role dengan id tersebut
    const [editingId, setEditingId] = useState<number | null>(null);

    const [hapusItem, setHapusItem] = useState<Role | null>(null);
    const [menghapus, setMenghapus] = useState(false);

    const form = useForm({
        nama_role: '',
    });

    const errors = form.errors as RoleErrors;
    const pageErrors = usePage().props.errors as RoleErrors;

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

    function mulaiEdit(item: Role) {
        form.clearErrors();
        form.setData({
            nama_role: item.nama_role ?? '',
        });
        setEditingId(item.idrole);
        setTambah(true);
        window.scrollTo({ top: 0, behavior: 'smooth' });
    }

    function simpan(e: React.FormEvent) {
        e.preventDefault();

        const opsi = {
            preserveScroll: true,
            onSuccess: tutupForm,
        };

        if (editingId === null) {
            form.post('/master/role', opsi);
        } else {
            form.put(`/master/role/${editingId}`, opsi);
        }
    }

    function konfirmasiHapus() {
        if (!hapusItem) return;

        router.delete(`/master/role/${hapusItem.idrole}`, {
            preserveScroll: true,
            onStart: () => setMenghapus(true),
            onFinish: () => {
                setMenghapus(false);
                setHapusItem(null);
            },
        });
    }

    return (
        <>
            <Head title="Data Role" />

            <div className="flex h-full flex-1 flex-col gap-4 p-4">
                {/* ===== HEADER ===== */}
                <div className="flex items-center justify-between gap-4">
                    <div>
                        <h1 className="text-2xl font-bold">Data Role</h1>
                        <p className="text-muted-foreground">
                            Kelola peran atau hak akses pengguna Lumina
                            Library.
                        </p>
                    </div>

                    <Button onClick={bukaTambah}>
                        {tambah && editingId === null ? (
                            <>
                                <X className="size-4" /> Tutup Form
                            </>
                        ) : (
                            <>
                                <Plus className="size-4" /> Tambah Role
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
                            {editingId === null ? 'Tambah Role' : 'Ubah Role'}
                        </h2>

                        <form onSubmit={simpan} className="flex flex-col gap-4">
                            <div className="grid gap-2">
                                <Label htmlFor="nama_role">Nama Role</Label>

                                <Input
                                    id="nama_role"
                                    value={form.data.nama_role}
                                    onChange={(e) =>
                                        form.setData(
                                            'nama_role',
                                            e.target.value,
                                        )
                                    }
                                    placeholder="Contoh: Pustakawan Utama"
                                    maxLength={100}
                                />

                                {errors.nama_role && (
                                    <p className="text-sm text-red-500">
                                        {errors.nama_role}
                                    </p>
                                )}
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
                                          ? 'Simpan Role'
                                          : 'Update Role'}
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

                {/* ===== TABEL ===== */}
                <div className="overflow-x-auto rounded-xl border">
                    <table className="w-full text-sm">
                        <thead className="bg-muted">
                            <tr>
                                <th className="p-3 text-left">ID</th>
                                <th className="p-3 text-left">Nama Role</th>
                                <th className="p-3 text-left">Pengguna</th>
                                <th className="p-3 text-right">Aksi</th>
                            </tr>
                        </thead>

                        <tbody>
                            {role.map((item) => {
                                const superAdmin =
                                    item.idrole === ID_SUPER_ADMIN;
                                const dipakai = Number(item.jumlah_user) > 0;

                                return (
                                    <tr
                                        key={item.idrole}
                                        className={`border-t transition-colors hover:bg-muted/40 ${
                                            editingId === item.idrole
                                                ? 'bg-muted/60'
                                                : ''
                                        }`}
                                    >
                                        <td className="p-3 text-muted-foreground">
                                            {item.idrole}
                                        </td>
                                        <td className="p-3 font-medium">
                                            <span className="flex items-center gap-2">
                                                {item.nama_role}
                                                {superAdmin && (
                                                    <span className="inline-flex items-center rounded-full bg-violet-500/15 px-2.5 py-0.5 text-xs font-medium text-violet-400 ring-1 ring-violet-500/30 ring-inset">
                                                        Super Admin
                                                    </span>
                                                )}
                                            </span>
                                        </td>
                                        <td className="p-3 text-muted-foreground">
                                            {Number(item.jumlah_user)} pengguna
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
                                                    disabled={
                                                        superAdmin || dipakai
                                                    }
                                                    title={
                                                        superAdmin
                                                            ? 'Role Super Admin tidak dapat dihapus'
                                                            : dipakai
                                                              ? 'Role masih dipakai pengguna'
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

                            {role.length === 0 && (
                                <tr>
                                    <td
                                        colSpan={4}
                                        className="p-6 text-center text-muted-foreground"
                                    >
                                        Belum ada data role.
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
                        <DialogTitle>Hapus role?</DialogTitle>
                        <DialogDescription>
                            Role{' '}
                            <span className="font-semibold text-foreground">
                                {hapusItem?.nama_role}
                            </span>{' '}
                            akan dihapus permanen.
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
