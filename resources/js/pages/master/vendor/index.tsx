import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { Head, router, useForm, usePage } from '@inertiajs/react';
import { Pencil, Plus, Trash2, X } from 'lucide-react';
import { useState } from 'react';

type Vendor = {
    id_sumber: number;
    nama_penerbit_donatur: string;
    kategori_sumber: string;
    status_kemitraan: string;
};

type Props = {
    vendor: Vendor[];
};

// Error kustom `db` (dari SIGNAL di stored procedure) bukan field form,
// jadi didaftarkan di tipe terpisah supaya TypeScript tidak protes (ts2339).
type VendorErrors = Partial<Record<'nama' | 'badan' | 'db', string>>;

const BADAN: Record<string, string> = {
    P: 'Penerbit',
    I: 'Institusi',
    D: 'Donatur Pribadi',
    C: 'CV / Perusahaan',
};

// Warna badge per kategori (kunci = label, huruf kecil)
const WARNA_KATEGORI: Record<string, string> = {
    penerbit: 'bg-blue-500/15 text-blue-400 ring-blue-500/30',
    institusi: 'bg-purple-500/15 text-purple-400 ring-purple-500/30',
    'donatur pribadi': 'bg-amber-500/15 text-amber-400 ring-amber-500/30',
    'cv / perusahaan': 'bg-cyan-500/15 text-cyan-400 ring-cyan-500/30',
};
// kategori_sumber dari view bisa berupa kode (P) atau label (Penerbit).
function kodeBadan(kategori: string): string {
    if (kategori in BADAN) return kategori;

    const ketemu = Object.entries(BADAN).find(
        ([, label]) => label.toLowerCase() === kategori.toLowerCase(),
    );

    return ketemu ? ketemu[0] : 'P';
}

function Badge({ teks, kelas }: { teks: string; kelas: string }) {
    return (
        <span
            className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset ${kelas}`}
        >
            {teks}
        </span>
    );
}

export default function Vendor({ vendor }: Props) {
    const [tambah, setTambah] = useState(false);

    // null = mode tambah, angka = sedang mengedit vendor dengan id_sumber tersebut
    const [editingId, setEditingId] = useState<number | null>(null);

    // Vendor yang sedang menunggu konfirmasi hapus (null = dialog tertutup)
    const [hapusItem, setHapusItem] = useState<Vendor | null>(null);
    const [menghapus, setMenghapus] = useState(false);

    const form = useForm({
        nama: '',
        badan: 'P',
    });

    const errors = form.errors as VendorErrors;
    const pageErrors = usePage().props.errors as VendorErrors;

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

    function mulaiEdit(item: Vendor) {
        form.clearErrors();
        form.setData({
            nama: item.nama_penerbit_donatur,
            badan: kodeBadan(item.kategori_sumber),
        });
        setEditingId(item.id_sumber);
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
            form.post('/master/vendor', opsi);
        } else {
            form.put(`/master/vendor/${editingId}`, opsi);
        }
    }

    function konfirmasiHapus() {
        if (!hapusItem) return;

        router.delete(`/master/vendor/${hapusItem.id_sumber}`, {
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
            <Head title="Data Vendor" />

            <div className="flex h-full flex-1 flex-col gap-4 p-4">
                {/* ===== HEADER ===== */}
                <div className="flex items-center justify-between gap-4">
                    <div>
                        <h1 className="text-2xl font-bold">Data Vendor</h1>
                        <p className="text-muted-foreground">
                            Kelola data vendor Lumina Library.
                        </p>
                    </div>

                    <Button onClick={bukaTambah}>
                        {tambah && editingId === null ? (
                            <>
                                <X className="size-4" /> Tutup Form
                            </>
                        ) : (
                            <>
                                <Plus className="size-4" /> Tambah Vendor
                            </>
                        )}
                    </Button>
                </div>

                {/* Error dari aksi hapus (SIGNAL di SP), tampil di luar form */}
                {!tambah && pageErrors.db && (
                    <div className="rounded-lg border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-400">
                        {pageErrors.db}
                    </div>
                )}

                {/* ===== FORM TAMBAH / EDIT ===== */}
                {tambah && (
                    <div className="rounded-xl border p-4">
                        <h2 className="mb-4 text-lg font-semibold">
                            {editingId === null
                                ? 'Tambah Vendor'
                                : 'Edit Vendor'}
                        </h2>

                        <form onSubmit={simpan} className="flex flex-col gap-4">
                            <div>
                                <label className="mb-1 block text-sm">
                                    Nama Vendor
                                </label>

                                <input
                                    type="text"
                                    value={form.data.nama}
                                    onChange={(e) =>
                                        form.setData('nama', e.target.value)
                                    }
                                    className="w-full rounded-lg border bg-background px-3 py-2"
                                    placeholder="Masukkan nama vendor"
                                />

                                {errors.nama && (
                                    <p className="mt-1 text-sm text-red-500">
                                        {errors.nama}
                                    </p>
                                )}
                            </div>

                            <div>
                                <label className="mb-1 block text-sm">
                                    Kategori Vendor
                                </label>

                                <select
                                    value={form.data.badan}
                                    onChange={(e) =>
                                        form.setData('badan', e.target.value)
                                    }
                                    className="w-full rounded-lg border bg-background px-3 py-2"
                                >
                                    {Object.entries(BADAN).map(
                                        ([kode, label]) => (
                                            <option key={kode} value={kode}>
                                                {label}
                                            </option>
                                        ),
                                    )}
                                </select>

                                {errors.badan && (
                                    <p className="mt-1 text-sm text-red-500">
                                        {errors.badan}
                                    </p>
                                )}
                            </div>

                            {/* Pesan dari SIGNAL di stored procedure */}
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
                                          ? 'Simpan Vendor'
                                          : 'Update Vendor'}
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
                                <th className="p-3 text-left">Nama Vendor</th>
                                <th className="p-3 text-left">Kategori</th>
                                <th className="p-3 text-left">Status</th>
                                <th className="p-3 text-right">Aksi</th>
                            </tr>
                        </thead>

                        <tbody>
                            {vendor.map((item) => {
                                const aktif = item.status_kemitraan
                                    .toLowerCase()
                                    .startsWith('aktif');

                                return (
                                    <tr
                                        key={item.id_sumber}
                                        className={`border-t transition-colors hover:bg-muted/40 ${
                                            editingId === item.id_sumber
                                                ? 'bg-muted/60'
                                                : ''
                                        }`}
                                    >
                                        <td className="p-3 text-muted-foreground">
                                            {item.id_sumber}
                                        </td>
                                        <td className="p-3 font-medium">
                                            {item.nama_penerbit_donatur}
                                        </td>
                                        <td className="p-3">
                                            <Badge
                                                teks={item.kategori_sumber}
                                                kelas={
                                                    WARNA_KATEGORI[
                                                        item.kategori_sumber.toLowerCase()
                                                    ] ??
                                                    'bg-zinc-500/15 text-zinc-400 ring-zinc-500/30'
                                                }
                                            />
                                        </td>
                                        <td className="p-3">
                                            <Badge
                                                teks={item.status_kemitraan}
                                                kelas={
                                                    aktif
                                                        ? 'bg-emerald-500/15 text-emerald-400 ring-emerald-500/30'
                                                        : 'bg-zinc-500/15 text-zinc-400 ring-zinc-500/30'
                                                }
                                            />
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
                                                    Edit
                                                </Button>

                                                <Button
                                                    size="sm"
                                                    variant="outline"
                                                    disabled={!aktif}
                                                    onClick={() =>
                                                        setHapusItem(item)
                                                    }
                                                    className="gap-1.5 hover:border-red-500/50 hover:bg-red-500/10 hover:text-red-400"
                                                >
                                                    <Trash2 className="size-3.5" />
                                                    Nonaktifkan
                                                </Button>
                                            </div>
                                        </td>
                                    </tr>
                                );
                            })}

                            {vendor.length === 0 && (
                                <tr>
                                    <td
                                        colSpan={5}
                                        className="p-6 text-center text-muted-foreground"
                                    >
                                        Belum ada data vendor.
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
                        <DialogTitle>Nonaktifkan vendor?</DialogTitle>
                        <DialogDescription>
                            Vendor{' '}
                            <span className="font-semibold text-foreground">
                                {hapusItem?.nama_penerbit_donatur}
                            </span>{' '}
                            akan diubah menjadi Tidak Aktif. Datanya tetap
                            tersimpan di daftar.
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
                            {menghapus ? 'Memproses...' : 'Ya, Nonaktifkan'}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </>
    );
}
