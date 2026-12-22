import { Head, router, useForm, usePage } from '@inertiajs/react';
import { Fragment, useState } from 'react';
import type { FormEvent } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

type Pengadaan = {
    id_pengadaan: number;
    tanggal: string;
    nama_penerbit_donatur: string;
    petugas: string;
    subtotal: number;
    ppn: number;
    total: number;
    status_pengadaan: string;
};
type Detail = {
    id_detail: number;
    id_pengadaan: number;
    judul_koleksi: string;
    harga_satuan: number;
    jumlah: number;
    subtotal: number;
};
type Vendor = { id_sumber: number; nama_penerbit_donatur: string };
type Koleksi = { id_koleksi: number; judul_koleksi: string; harga: number };
type Item = { idbarang: string; jumlah: string; harga: string };
type Props = {
    pengadaan: Pengadaan[];
    detail: Detail[];
    vendor: Vendor[];
    koleksi: Koleksi[];
};

const rupiah = (n: number) => 'Rp ' + Number(n).toLocaleString('id-ID');
const selectCls =
    'h-9 w-full rounded-md border bg-white px-3 text-sm text-black dark:bg-neutral-900 dark:text-white';
const warna: Record<string, string> = {
    Diproses: 'bg-amber-500/15 text-amber-500',
    Selesai: 'bg-green-500/15 text-green-500',
    Dibatalkan: 'bg-red-500/15 text-red-500',
};
const barisKosong: Item = { idbarang: '', jumlah: '1', harga: '' };

export default function PengadaanIndex({
    pengadaan,
    detail,
    vendor,
    koleksi,
}: Props) {
    const errors = usePage().props.errors as unknown as Record<string, string>;
    const [buka, setBuka] = useState(false);
    const [lihat, setLihat] = useState<number | null>(null);
    const form = useForm<{ vendor: string; items: Item[] }>({
        vendor: '',
        items: [{ ...barisKosong }],
    });

    const ubahItem = (i: number, kolom: keyof Item, nilai: string) =>
        form.setData(
            'items',
            form.data.items.map((it, idx) =>
                idx === i ? { ...it, [kolom]: nilai } : it,
            ),
        );
    const tambahBaris = () =>
        form.setData('items', [...form.data.items, { ...barisKosong }]);
    const hapusBaris = (i: number) =>
        form.setData(
            'items',
            form.data.items.filter((_, idx) => idx !== i),
        );

    const simpan = (e: FormEvent) => {
        e.preventDefault();
        form.post('/transaksi/pengadaan', {
            preserveScroll: true,
            onSuccess: () => {
                form.reset();
                setBuka(false);
            },
        });
    };

    const batal = (id: number) => {
        if (confirm('Batalkan pengadaan ini?')) {
            router.post(
                `/transaksi/pengadaan/${id}/batal`,
                {},
                { preserveScroll: true },
            );
        }
    };

    return (
        <>
            <Head title="Pengadaan" />

            <div className="flex h-full flex-1 flex-col gap-4 p-4">
                <div className="flex items-start justify-between">
                    <div>
                        <h1 className="text-2xl font-bold">Pengadaan</h1>
                        <p className="text-muted-foreground">
                            Pemesanan koleksi ke vendor.
                        </p>
                    </div>
                    <Button onClick={() => setBuka(!buka)}>
                        {buka ? 'Tutup Form' : 'Buat Pengadaan'}
                    </Button>
                </div>

                {/* pesan dari stored procedure muncul di sini */}
                {errors.db && (
                    <div className="rounded-xl border border-red-300 bg-red-50 p-3 text-red-700">
                        {errors.db}
                    </div>
                )}
                {Object.entries(errors)
                    .filter(([k]) => k !== 'db')
                    .map(([k, v]) => (
                        <p key={k} className="text-sm text-red-500">
                            {v}
                        </p>
                    ))}

                {buka && (
                    <form
                        onSubmit={simpan}
                        className="grid gap-4 rounded-xl border p-4"
                    >
                        <div className="grid max-w-md gap-2">
                            <Label>Vendor</Label>
                            <select
                                className={selectCls}
                                value={form.data.vendor}
                                onChange={(e) =>
                                    form.setData('vendor', e.target.value)
                                }
                            >
                                <option value="">Pilih vendor</option>
                                {vendor.map((v) => (
                                    <option
                                        key={v.id_sumber}
                                        value={v.id_sumber}
                                    >
                                        {v.nama_penerbit_donatur}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div className="grid gap-2">
                            <Label>Item koleksi</Label>
                            {form.data.items.map((it, i) => {
                                const hargaBarang = koleksi.find(
                                    (k) => String(k.id_koleksi) === it.idbarang,
                                )?.harga;
                                return (
                                    <div
                                        key={i}
                                        className="grid gap-2 sm:grid-cols-[2fr_1fr_1fr_auto]"
                                    >
                                        <select
                                            className={selectCls}
                                            value={it.idbarang}
                                            onChange={(e) =>
                                                ubahItem(
                                                    i,
                                                    'idbarang',
                                                    e.target.value,
                                                )
                                            }
                                        >
                                            <option value="">
                                                Pilih koleksi
                                            </option>
                                            {koleksi.map((k) => (
                                                <option
                                                    key={k.id_koleksi}
                                                    value={k.id_koleksi}
                                                >
                                                    {k.judul_koleksi}
                                                </option>
                                            ))}
                                        </select>
                                        <Input
                                            type="number"
                                            min={1}
                                            placeholder="Jumlah"
                                            value={it.jumlah}
                                            onChange={(e) =>
                                                ubahItem(
                                                    i,
                                                    'jumlah',
                                                    e.target.value,
                                                )
                                            }
                                        />
                                        <div className="flex h-9 items-center rounded-md border bg-muted/40 px-3 text-sm text-muted-foreground select-none">
                                            {hargaBarang
                                                ? rupiah(hargaBarang)
                                                : 'Harga otomatis'}
                                        </div>
                                        <Button
                                            type="button"
                                            variant="outline"
                                            disabled={
                                                form.data.items.length === 1
                                            }
                                            onClick={() => hapusBaris(i)}
                                        >
                                            Hapus
                                        </Button>
                                    </div>
                                );
                            })}
                            <div>
                                <Button
                                    type="button"
                                    variant="outline"
                                    onClick={tambahBaris}
                                >
                                    + Tambah item
                                </Button>
                            </div>
                            <p className="text-xs text-muted-foreground">
                                Harga otomatis mengikuti harga barang dan tidak
                                bisa diubah.
                            </p>
                        </div>

                        <div>
                            <Button type="submit" disabled={form.processing}>
                                Simpan Pengadaan
                            </Button>
                        </div>
                    </form>
                )}

                <div className="rounded-xl border">
                    <table className="w-full text-left text-sm">
                        <thead>
                            <tr className="border-b">
                                <th className="p-3">ID</th>
                                <th className="p-3">Tanggal</th>
                                <th className="p-3">Vendor</th>
                                <th className="p-3">Petugas</th>
                                <th className="p-3">Total</th>
                                <th className="p-3">Status</th>
                                <th className="p-3">Aksi</th>
                            </tr>
                        </thead>
                        <tbody>
                            {pengadaan.map((p) => (
                                <Fragment key={p.id_pengadaan}>
                                    <tr className="border-b">
                                        <td className="p-3">
                                            {p.id_pengadaan}
                                        </td>
                                        <td className="p-3">{p.tanggal}</td>
                                        <td className="p-3">
                                            {p.nama_penerbit_donatur}
                                        </td>
                                        <td className="p-3">{p.petugas}</td>
                                        <td className="p-3">
                                            {rupiah(p.total)}
                                        </td>
                                        <td className="p-3">
                                            <span
                                                className={`rounded-full px-2 py-0.5 text-xs ${warna[p.status_pengadaan] ?? ''}`}
                                            >
                                                {p.status_pengadaan}
                                            </span>
                                        </td>
                                        <td className="space-x-3 p-3">
                                            <button
                                                className="text-blue-500 underline"
                                                onClick={() =>
                                                    setLihat(
                                                        lihat === p.id_pengadaan
                                                            ? null
                                                            : p.id_pengadaan,
                                                    )
                                                }
                                            >
                                                {lihat === p.id_pengadaan
                                                    ? 'Tutup'
                                                    : 'Detail'}
                                            </button>
                                            {p.status_pengadaan ===
                                                'Diproses' && (
                                                <button
                                                    className="text-red-500 underline"
                                                    onClick={() =>
                                                        batal(p.id_pengadaan)
                                                    }
                                                >
                                                    Batalkan
                                                </button>
                                            )}
                                        </td>
                                    </tr>

                                    {lihat === p.id_pengadaan && (
                                        <tr className="border-b">
                                            <td colSpan={7} className="p-3">
                                                <table className="w-full text-sm">
                                                    <thead>
                                                        <tr className="text-muted-foreground">
                                                            <th className="p-1 text-left">
                                                                Koleksi
                                                            </th>
                                                            <th className="p-1 text-left">
                                                                Harga
                                                            </th>
                                                            <th className="p-1 text-left">
                                                                Jumlah
                                                            </th>
                                                            <th className="p-1 text-left">
                                                                Subtotal
                                                            </th>
                                                        </tr>
                                                    </thead>
                                                    <tbody>
                                                        {detail
                                                            .filter(
                                                                (d) =>
                                                                    d.id_pengadaan ===
                                                                    p.id_pengadaan,
                                                            )
                                                            .map((d) => (
                                                                <tr
                                                                    key={
                                                                        d.id_detail
                                                                    }
                                                                >
                                                                    <td className="p-1">
                                                                        {
                                                                            d.judul_koleksi
                                                                        }
                                                                    </td>
                                                                    <td className="p-1">
                                                                        {rupiah(
                                                                            d.harga_satuan,
                                                                        )}
                                                                    </td>
                                                                    <td className="p-1">
                                                                        {
                                                                            d.jumlah
                                                                        }
                                                                    </td>
                                                                    <td className="p-1">
                                                                        {rupiah(
                                                                            d.subtotal,
                                                                        )}
                                                                    </td>
                                                                </tr>
                                                            ))}
                                                        <tr className="text-muted-foreground">
                                                            <td
                                                                className="p-1"
                                                                colSpan={3}
                                                            >
                                                                Subtotal{' '}
                                                                {rupiah(
                                                                    p.subtotal,
                                                                )}{' '}
                                                                · PPN 11%{' '}
                                                                {rupiah(p.ppn)}
                                                            </td>
                                                            <td className="p-1 font-semibold text-foreground">
                                                                {rupiah(
                                                                    p.total,
                                                                )}
                                                            </td>
                                                        </tr>
                                                    </tbody>
                                                </table>
                                            </td>
                                        </tr>
                                    )}
                                </Fragment>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </>
    );
}
