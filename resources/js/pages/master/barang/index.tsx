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

type Barang = {
    id_koleksi: number;
    jenis: string; // 'B' atau 'M'
    jenis_koleksi: string;
    judul_koleksi: string;
    idsatuan: number;
    satuan: string;
    status: string; // 'Ada Buku' / 'Tidak Ada Buku'
    status_aktif: number; // 1 = aktif, 0 = nonaktif
    harga_dasar: number;
    harga_jual: number;
    stok: number;
};

type SatuanOption = {
    idsatuan: number;
    nama_satuan: string;
};

type Props = {
    barang: Barang[];
    satuan: SatuanOption[];
};

// Error kustom `db` berasal dari SIGNAL di stored procedure.
type BarangErrors = Partial<
    Record<'jenis' | 'nama' | 'idsatuan' | 'harga' | 'db', string>
>;

const selectCls =
    'h-9 w-full rounded-md border bg-white px-3 text-sm text-black dark:bg-neutral-900 dark:text-white';

const rupiah = (nilai: number) =>
    new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR',
        maximumFractionDigits: 0,
    }).format(nilai);

function Badge({ teks, kelas }: { teks: string; kelas: string }) {
    return (
        <span
            className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset ${kelas}`}
        >
            {teks}
        </span>
    );
}

export default function Barang({ barang, satuan }: Props) {
    const [tambah, setTambah] = useState(false);

    // null = mode tambah, angka = sedang mengubah koleksi dengan id tersebut
    const [editingId, setEditingId] = useState<number | null>(null);

    // Koleksi yang menunggu konfirmasi hapus (null = dialog tertutup)
    const [hapusItem, setHapusItem] = useState<Barang | null>(null);
    const [menghapus, setMenghapus] = useState(false);

    const form = useForm({
        jenis: 'B',
        nama: '',
        idsatuan: satuan[0]?.idsatuan ?? 0,
        harga: 0,
    });

    const errors = form.errors as BarangErrors;
    const pageErrors = usePage().props.errors as BarangErrors;

    // Data read-only yang ditampilkan saat mengubah koleksi
    const itemEdit =
        editingId === null
            ? null
            : (barang.find((item) => item.id_koleksi === editingId) ?? null);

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

    function mulaiEdit(item: Barang) {
        form.clearErrors();
        form.setData({
            jenis: item.jenis,
            nama: item.judul_koleksi,
            idsatuan: item.idsatuan,
            harga: item.harga_dasar,
        });
        setEditingId(item.id_koleksi);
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
            form.post('/master/barang', opsi);
        } else {
            form.put(`/master/barang/${editingId}`, opsi);
        }
    }

    function konfirmasiHapus() {
        if (!hapusItem) return;

        router.delete(`/master/barang/${hapusItem.id_koleksi}`, {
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
            <Head title="Data Barang" />

            <div className="flex h-full flex-1 flex-col gap-4 p-4">
                {/* ===== HEADER ===== */}
                <div className="flex items-center justify-between gap-4">
                    <div>
                        <h1 className="text-2xl font-bold">Data Barang</h1>
                        <p className="text-muted-foreground">
                            Kelola koleksi Lumina Library. Stok hanya berubah
                            lewat penerimaan dan penjualan.
                        </p>
                    </div>

                    <Button onClick={bukaTambah}>
                        {tambah && editingId === null ? (
                            <>
                                <X className="size-4" /> Tutup Form
                            </>
                        ) : (
                            <>
                                <Plus className="size-4" /> Tambah Barang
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

                {/* ===== FORM TAMBAH / UBAH ===== */}
                {tambah && (
                    <div className="rounded-xl border p-4">
                        <h2 className="mb-4 text-lg font-semibold">
                            {editingId === null
                                ? 'Tambah Barang'
                                : 'Ubah Barang'}
                        </h2>

                        <form onSubmit={simpan} className="flex flex-col gap-4">
                            <div className="grid gap-4 md:grid-cols-2">
                                <div className="grid gap-2">
                                    <Label htmlFor="jenis">Jenis</Label>

                                    <select
                                        id="jenis"
                                        value={form.data.jenis}
                                        onChange={(e) =>
                                            form.setData(
                                                'jenis',
                                                e.target.value,
                                            )
                                        }
                                        className={selectCls}
                                    >
                                        <option value="B">Buku Fisik</option>
                                        <option value="M">Manuskrip</option>
                                    </select>

                                    {errors.jenis && (
                                        <p className="text-sm text-red-500">
                                            {errors.jenis}
                                        </p>
                                    )}
                                </div>

                                <div className="grid gap-2">
                                    <Label htmlFor="idsatuan">Satuan</Label>

                                    <select
                                        id="idsatuan"
                                        value={form.data.idsatuan}
                                        onChange={(e) =>
                                            form.setData(
                                                'idsatuan',
                                                Number(e.target.value),
                                            )
                                        }
                                        className={selectCls}
                                    >
                                        {satuan.map((item) => (
                                            <option
                                                key={item.idsatuan}
                                                value={item.idsatuan}
                                            >
                                                {item.nama_satuan}
                                            </option>
                                        ))}
                                    </select>

                                    {errors.idsatuan && (
                                        <p className="text-sm text-red-500">
                                            {errors.idsatuan}
                                        </p>
                                    )}
                                </div>
                            </div>

                            <div className="grid gap-2">
                                <Label htmlFor="nama">Judul Koleksi</Label>

                                <Input
                                    id="nama"
                                    value={form.data.nama}
                                    onChange={(e) =>
                                        form.setData('nama', e.target.value)
                                    }
                                    placeholder="Contoh: The Architecture of Solitude"
                                />

                                {errors.nama && (
                                    <p className="text-sm text-red-500">
                                        {errors.nama}
                                    </p>
                                )}
                            </div>

                            <div className="grid gap-2">
                                <Label htmlFor="harga">Harga Dasar</Label>

                                <Input
                                    id="harga"
                                    type="number"
                                    min={1}
                                    value={form.data.harga}
                                    onChange={(e) =>
                                        form.setData(
                                            'harga',
                                            Number(e.target.value),
                                        )
                                    }
                                    placeholder="Contoh: 450000"
                                />

                                {errors.harga && (
                                    <p className="text-sm text-red-500">
                                        {errors.harga}
                                    </p>
                                )}
                            </div>

                            {/* Info read-only saat mengubah koleksi */}
                            {itemEdit && (
                                <div className="rounded-lg border bg-muted/40 p-3 text-sm">
                                    <p>
                                        Harga jual (otomatis, termasuk margin
                                        aktif):{' '}
                                        <span className="font-semibold">
                                            {rupiah(itemEdit.harga_jual)}
                                        </span>
                                    </p>
                                    <p>
                                        Stok saat ini:{' '}
                                        <span className="font-semibold">
                                            {itemEdit.stok}
                                        </span>{' '}
                                        (tidak dapat diubah di sini)
                                    </p>
                                </div>
                            )}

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
                                          ? 'Simpan Barang'
                                          : 'Update Barang'}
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
                                <th className="p-3 text-left">Judul</th>
                                <th className="p-3 text-left">Jenis</th>
                                <th className="p-3 text-left">Satuan</th>
                                <th className="p-3 text-right">Harga Dasar</th>
                                <th className="p-3 text-right">Harga Jual</th>
                                <th className="p-3 text-right">Stok</th>
                                <th className="p-3 text-left">Status</th>
                                <th className="p-3 text-right">Aksi</th>
                            </tr>
                        </thead>

                        <tbody>
                            {barang.map((item) => {
                                const aktif = item.status_aktif === 1;
                                const adaStok = item.status === 'Ada Buku';

                                return (
                                    <tr
                                        key={item.id_koleksi}
                                        className={`border-t transition-colors hover:bg-muted/40 ${
                                            editingId === item.id_koleksi
                                                ? 'bg-muted/60'
                                                : ''
                                        }`}
                                    >
                                        <td className="p-3 text-muted-foreground">
                                            {item.id_koleksi}
                                        </td>
                                        <td className="p-3 font-medium">
                                            {item.judul_koleksi}
                                        </td>
                                        <td className="p-3">
                                            {item.jenis_koleksi}
                                        </td>
                                        <td className="p-3">{item.satuan}</td>
                                        <td className="p-3 text-right">
                                            {rupiah(item.harga_dasar)}
                                        </td>
                                        <td className="p-3 text-right">
                                            {rupiah(item.harga_jual)}
                                        </td>
                                        <td className="p-3 text-right">
                                            {item.stok}
                                        </td>
                                        <td className="p-3">
                                            <Badge
                                                teks={item.status}
                                                kelas={
                                                    adaStok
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
                                                    Ubah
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
                                                    Hapus
                                                </Button>
                                            </div>
                                        </td>
                                    </tr>
                                );
                            })}

                            {barang.length === 0 && (
                                <tr>
                                    <td
                                        colSpan={9}
                                        className="p-6 text-center text-muted-foreground"
                                    >
                                        Belum ada data barang.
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
                        <DialogTitle>Hapus koleksi?</DialogTitle>
                        <DialogDescription>
                            Koleksi{' '}
                            <span className="font-semibold text-foreground">
                                {hapusItem?.judul_koleksi}
                            </span>{' '}
                            akan dinonaktifkan. Koleksi yang masih memiliki stok
                            tidak dapat dihapus.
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
