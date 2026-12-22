import { Head, router, useForm, usePage } from '@inertiajs/react';
import { Check, Plus, Trash2, X } from 'lucide-react';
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

type Margin = {
    id_aturan: number;
    tanggal_dibuat: string | null;
    persentase_aturan: number | string;
    status_aturan: string; // 'Aktif' / 'Tidak Aktif'
    diterapkan_pada_anggota: string;
    tanggal_diperbarui: string | null;
};

type MarginAktif = {
    id_aturan: number;
    persentase_aktif: number | string;
    tanggal_dibuat: string | null;
};

type Props = {
    margin: Margin[];
    margin_aktif: MarginAktif | null;
    margin_aktif_persen: number;
};

// Error kustom `db` berasal dari SIGNAL di stored procedure.
type MarginErrors = Partial<Record<'persen' | 'db', string>>;

function Badge({ teks, kelas }: { teks: string; kelas: string }) {
    return (
        <span
            className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset ${kelas}`}
        >
            {teks}
        </span>
    );
}

const persen = (nilai: number | string) => `${Number(nilai ?? 0)}%`;

const tanggal = (nilai: string | null) => nilai ?? '—';

export default function MarginPenjualan({
    margin,
    margin_aktif,
    margin_aktif_persen,
}: Props) {
    const [tambah, setTambah] = useState(false);

    // Margin yang menunggu konfirmasi nonaktif (null = dialog tertutup)
    const [hapusItem, setHapusItem] = useState<Margin | null>(null);
    const [menghapus, setMenghapus] = useState(false);

    // Margin yang menunggu konfirmasi aktifkan (null = dialog tertutup)
    const [aktifkanItem, setAktifkanItem] = useState<Margin | null>(null);
    const [mengaktifkan, setMengaktifkan] = useState(false);

    const form = useForm({
        persen: '',
    });

    const errors = form.errors as MarginErrors;
    const pageErrors = usePage().props.errors as MarginErrors;

    function tutupForm() {
        setTambah(false);
        form.reset();
        form.clearErrors();
    }

    function bukaTambah() {
        if (tambah) {
            tutupForm();
            return;
        }

        form.reset();
        form.clearErrors();
        setTambah(true);
    }

    function simpan(e: React.FormEvent) {
        e.preventDefault();

        form.post('/master/margin-penjualan', {
            preserveScroll: true,
            onSuccess: tutupForm,
        });
    }

    function konfirmasiHapus() {
        if (!hapusItem) return;

        router.delete(`/master/margin-penjualan/${hapusItem.id_aturan}`, {
            preserveScroll: true,
            onStart: () => setMenghapus(true),
            onFinish: () => {
                setMenghapus(false);
                setHapusItem(null);
            },
        });
    }

    function konfirmasiAktifkan() {
        if (!aktifkanItem) return;

        router.post(
            `/master/margin-penjualan/${aktifkanItem.id_aturan}/aktifkan`,
            {},
            {
                preserveScroll: true,
                onStart: () => setMengaktifkan(true),
                onFinish: () => {
                    setMengaktifkan(false);
                    setAktifkanItem(null);
                },
            },
        );
    }

    return (
        <>
            <Head title="Margin Penjualan" />

            <div className="flex h-full flex-1 flex-col gap-4 p-4">
                {/* ===== HEADER ===== */}
                <div className="flex items-center justify-between gap-4">
                    <div>
                        <h1 className="text-2xl font-bold">Margin Penjualan</h1>
                        <p className="text-muted-foreground">
                            Atur persentase margin harga jual koleksi. Hanya
                            satu margin yang boleh aktif.
                        </p>
                    </div>

                    <Button onClick={bukaTambah}>
                        {tambah ? (
                            <>
                                <X className="size-4" /> Tutup Form
                            </>
                        ) : (
                            <>
                                <Plus className="size-4" /> Tambah Margin
                            </>
                        )}
                    </Button>
                </div>

                {/* ===== INFO MARGIN AKTIF ===== */}
                <div className="rounded-xl border bg-muted/30 p-4">
                    <p className="text-sm text-muted-foreground">
                        Margin yang sedang aktif
                    </p>

                    {margin_aktif ? (
                        <p className="mt-1 text-lg font-semibold">
                            {persen(margin_aktif.persentase_aktif)}
                            <span className="ml-2 text-sm font-normal text-muted-foreground">
                                berlaku sejak{' '}
                                {tanggal(margin_aktif.tanggal_dibuat)}
                            </span>
                        </p>
                    ) : (
                        <p className="mt-1 text-lg font-semibold">
                            0%{' '}
                            <span className="text-sm font-normal text-muted-foreground">
                                (belum ada margin aktif, harga jual sama dengan
                                harga dasar)
                            </span>
                        </p>
                    )}

                    <p className="mt-2 text-xs text-muted-foreground">
                        Harga jual dihitung otomatis: harga dasar + (harga dasar
                        × {margin_aktif_persen}%). Persentase margin lama tidak
                        pernah diubah.
                    </p>
                </div>

                {/* Error dari aksi nonaktifkan (SIGNAL di SP), di luar form */}
                {!tambah && pageErrors.db && (
                    <div className="rounded-lg border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-400">
                        {pageErrors.db}
                    </div>
                )}

                {/* ===== FORM TAMBAH MARGIN ===== */}
                {tambah && (
                    <div className="rounded-xl border p-4">
                        <h2 className="mb-4 text-lg font-semibold">
                            Tambah Margin
                        </h2>

                        <form onSubmit={simpan} className="flex flex-col gap-4">
                            <div className="grid gap-2">
                                <Label htmlFor="persen">
                                    Persentase Margin (%)
                                </Label>

                                <Input
                                    id="persen"
                                    type="number"
                                    step="0.01"
                                    min={0}
                                    max={100}
                                    value={form.data.persen}
                                    onChange={(e) =>
                                        form.setData('persen', e.target.value)
                                    }
                                    placeholder="Contoh: 25"
                                />

                                {errors.persen && (
                                    <p className="text-sm text-red-500">
                                        {errors.persen}
                                    </p>
                                )}
                            </div>

                            <div className="rounded-lg border border-amber-500/30 bg-amber-500/10 p-3 text-sm text-amber-500">
                                Menyimpan margin baru akan otomatis
                                menonaktifkan margin yang sedang aktif. Margin
                                lama tetap tersimpan sebagai riwayat dan
                                persentasenya tidak berubah.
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
                                        : 'Simpan Margin'}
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

                {/* ===== TABEL RIWAYAT ===== */}
                <div className="overflow-x-auto rounded-xl border">
                    <table className="w-full text-sm">
                        <thead className="bg-muted">
                            <tr>
                                <th className="p-3 text-left">ID</th>
                                <th className="p-3 text-left">Dibuat</th>
                                <th className="p-3 text-right">Margin</th>
                                <th className="p-3 text-left">Status</th>
                                <th className="p-3 text-left">
                                    Diterapkan Oleh
                                </th>
                                <th className="p-3 text-left">Diperbarui</th>
                                <th className="p-3 text-right">Aksi</th>
                            </tr>
                        </thead>

                        <tbody>
                            {margin.map((item) => {
                                const aktif = item.status_aturan === 'Aktif';

                                return (
                                    <tr
                                        key={item.id_aturan}
                                        className="border-t transition-colors hover:bg-muted/40"
                                    >
                                        <td className="p-3 text-muted-foreground">
                                            {item.id_aturan}
                                        </td>
                                        <td className="p-3">
                                            {tanggal(item.tanggal_dibuat)}
                                        </td>
                                        <td className="p-3 text-right font-medium">
                                            {persen(item.persentase_aturan)}
                                        </td>
                                        <td className="p-3">
                                            <Badge
                                                teks={item.status_aturan}
                                                kelas={
                                                    aktif
                                                        ? 'bg-emerald-500/15 text-emerald-400 ring-emerald-500/30'
                                                        : 'bg-zinc-500/15 text-zinc-400 ring-zinc-500/30'
                                                }
                                            />
                                        </td>
                                        <td className="p-3">
                                            {item.diterapkan_pada_anggota}
                                        </td>
                                        <td className="p-3 text-muted-foreground">
                                            {tanggal(item.tanggal_diperbarui)}
                                        </td>
                                        <td className="p-3">
                                            <div className="flex justify-end gap-2">
                                                {aktif ? (
                                                    <Button
                                                        size="sm"
                                                        variant="outline"
                                                        onClick={() =>
                                                            setHapusItem(item)
                                                        }
                                                        className="gap-1.5 hover:border-red-500/50 hover:bg-red-500/10 hover:text-red-400"
                                                    >
                                                        <Trash2 className="size-3.5" />
                                                        Nonaktifkan
                                                    </Button>
                                                ) : (
                                                    <Button
                                                        size="sm"
                                                        variant="outline"
                                                        onClick={() =>
                                                            setAktifkanItem(
                                                                item,
                                                            )
                                                        }
                                                        className="gap-1.5 hover:border-emerald-500/50 hover:bg-emerald-500/10 hover:text-emerald-400"
                                                    >
                                                        <Check className="size-3.5" />
                                                        Aktifkan
                                                    </Button>
                                                )}
                                            </div>
                                        </td>
                                    </tr>
                                );
                            })}

                            {margin.length === 0 && (
                                <tr>
                                    <td
                                        colSpan={7}
                                        className="p-6 text-center text-muted-foreground"
                                    >
                                        Belum ada data margin.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* ===== DIALOG KONFIRMASI NONAKTIFKAN ===== */}
            <Dialog
                open={hapusItem !== null}
                onOpenChange={(buka) => {
                    if (!buka && !menghapus) setHapusItem(null);
                }}
            >
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Nonaktifkan margin ini?</DialogTitle>
                        <DialogDescription>
                            Margin{' '}
                            <span className="font-semibold text-foreground">
                                {hapusItem
                                    ? persen(hapusItem.persentase_aturan)
                                    : ''}
                            </span>{' '}
                            akan dinonaktifkan. Riwayatnya tetap tersimpan dan
                            persentasenya tidak berubah. Setelah ini tidak ada
                            margin aktif sampai kamu menambahkan margin baru,
                            sehingga harga jual kembali ke harga dasar.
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

            {/* ===== DIALOG KONFIRMASI AKTIFKAN ===== */}
            <Dialog
                open={aktifkanItem !== null}
                onOpenChange={(buka) => {
                    if (!buka && !mengaktifkan) setAktifkanItem(null);
                }}
            >
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Aktifkan margin ini?</DialogTitle>
                        <DialogDescription>
                            Margin{' '}
                            <span className="font-semibold text-foreground">
                                {aktifkanItem
                                    ? persen(aktifkanItem.persentase_aturan)
                                    : ''}
                            </span>{' '}
                            akan dijadikan satu-satunya margin aktif. Margin
                            yang sedang aktif otomatis dinonaktifkan dan
                            persentasenya tidak berubah.
                        </DialogDescription>
                    </DialogHeader>

                    <DialogFooter className="gap-2">
                        <Button
                            variant="outline"
                            onClick={() => setAktifkanItem(null)}
                            disabled={mengaktifkan}
                        >
                            Batal
                        </Button>
                        <Button
                            onClick={konfirmasiAktifkan}
                            disabled={mengaktifkan}
                        >
                            {mengaktifkan ? 'Memproses...' : 'Ya, Aktifkan'}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </>
    );
}
