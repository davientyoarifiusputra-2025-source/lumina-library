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

type Satuan = {
    id_satuan: number;
    wujud_fisik: string;
    status_penggunaan: string;
};

type Props = {
    satuan: Satuan[];
};

// Error kustom `db` berasal dari SIGNAL di stored procedure,
// jadi didaftarkan terpisah dari error field form.
type SatuanErrors = Partial<Record<'nama_satuan' | 'db', string>>;

function Badge({ teks, kelas }: { teks: string; kelas: string }) {
    return (
        <span
            className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset ${kelas}`}
        >
            {teks}
        </span>
    );
}

export default function Satuan({ satuan }: Props) {
    const [tambah, setTambah] = useState(false);

    // null = mode tambah, angka = sedang mengubah satuan dengan id tersebut
    const [editingId, setEditingId] = useState<number | null>(null);

    // Satuan yang menunggu konfirmasi hapus (null = dialog tertutup)
    const [hapusItem, setHapusItem] = useState<Satuan | null>(null);
    const [menghapus, setMenghapus] = useState(false);

    const form = useForm({
        nama_satuan: '',
    });

    const errors = form.errors as SatuanErrors;
    const pageErrors = usePage().props.errors as SatuanErrors;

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

    function mulaiEdit(item: Satuan) {
        form.clearErrors();
        form.setData({
            nama_satuan: item.wujud_fisik,
        });
        setEditingId(item.id_satuan);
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
            form.post('/master/satuan', opsi);
        } else {
            form.put(`/master/satuan/${editingId}`, opsi);
        }
    }

    function konfirmasiHapus() {
        if (!hapusItem) return;

        router.delete(`/master/satuan/${hapusItem.id_satuan}`, {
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
            <Head title="Data Satuan" />

            <div className="flex h-full flex-1 flex-col gap-4 p-4">
                {/* ===== HEADER ===== */}
                <div className="flex items-center justify-between gap-4">
                    <div>
                        <h1 className="text-2xl font-bold">Data Satuan</h1>
                        <p className="text-muted-foreground">
                            Kelola satuan atau wujud fisik koleksi Lumina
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
                                <Plus className="size-4" /> Tambah Satuan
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
                                ? 'Tambah Satuan'
                                : 'Ubah Satuan'}
                        </h2>

                        <form onSubmit={simpan} className="flex flex-col gap-4">
                            <div className="grid gap-2">
                                <Label htmlFor="nama_satuan">Nama Satuan</Label>

                                <Input
                                    id="nama_satuan"
                                    value={form.data.nama_satuan}
                                    onChange={(e) =>
                                        form.setData(
                                            'nama_satuan',
                                            e.target.value,
                                        )
                                    }
                                    placeholder="Contoh: Eksemplar"
                                />

                                {errors.nama_satuan && (
                                    <p className="text-sm text-red-500">
                                        {errors.nama_satuan}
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
                                          ? 'Simpan Satuan'
                                          : 'Update Satuan'}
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
                                <th className="p-3 text-left">Nama Satuan</th>
                                <th className="p-3 text-left">Status</th>
                                <th className="p-3 text-right">Aksi</th>
                            </tr>
                        </thead>

                        <tbody>
                            {satuan.map((item) => {
                                const aktif =
                                    item.status_penggunaan === 'Aktif';

                                return (
                                    <tr
                                        key={item.id_satuan}
                                        className={`border-t transition-colors hover:bg-muted/40 ${
                                            editingId === item.id_satuan
                                                ? 'bg-muted/60'
                                                : ''
                                        }`}
                                    >
                                        <td className="p-3 text-muted-foreground">
                                            {item.id_satuan}
                                        </td>
                                        <td className="p-3 font-medium">
                                            {item.wujud_fisik}
                                        </td>
                                        <td className="p-3">
                                            <Badge
                                                teks={item.status_penggunaan}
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

                            {satuan.length === 0 && (
                                <tr>
                                    <td
                                        colSpan={4}
                                        className="p-6 text-center text-muted-foreground"
                                    >
                                        Belum ada data satuan.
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
                        <DialogTitle>Hapus satuan?</DialogTitle>
                        <DialogDescription>
                            Satuan{' '}
                            <span className="font-semibold text-foreground">
                                {hapusItem?.wujud_fisik}
                            </span>{' '}
                            akan dinonaktifkan. Datanya tetap tersimpan di
                            daftar.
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
