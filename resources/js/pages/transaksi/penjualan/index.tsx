import { Head, useForm, usePage } from '@inertiajs/react';
import { Fragment, useState } from 'react';
import type { FormEvent } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

type Penjualan = {
    id_penjualan: number;
    tanggal: string;
    kasir: string;
    margin_persen: number;
    subtotal: number;
    ppn: number;
    total: number;
};
type Detail = {
    id_detail: number;
    id_penjualan: number;
    judul_koleksi: string;
    harga_satuan: number;
    jumlah: number;
    subtotal: number;
};
type Koleksi = {
    id_koleksi: number;
    judul_koleksi: string;
    harga: number;
    stok: number | string;
    harga_jual: number | string;
};
type Item = { idbarang: string; jumlah: string };
type Props = {
    penjualan: Penjualan[];
    detail: Detail[];
    koleksi: Koleksi[];
    margin_aktif: number;
};

const TARIF_PPN = 0.12; // sama dengan fn_hitung_ppn di database
const rupiah = (n: number) => 'Rp ' + Number(n ?? 0).toLocaleString('id-ID');
const selectCls =
    'h-9 w-full rounded-md border bg-white px-3 text-sm text-black dark:bg-neutral-900 dark:text-white';
const barisKosong: Item = { idbarang: '', jumlah: '1' };

export default function PenjualanIndex({
    penjualan,
    detail,
    koleksi,
    margin_aktif,
}: Props) {
    const errors = usePage().props.errors as unknown as Record<string, string>;
    const [buka, setBuka] = useState(false);
    const [lihat, setLihat] = useState<number | null>(null);
    const form = useForm<{ items: Item[] }>({ items: [{ ...barisKosong }] });

    const cari = (id: string) =>
        koleksi.find((k) => String(k.id_koleksi) === id);
    const hargaItem = (it: Item) => Number(cari(it.idbarang)?.harga_jual ?? 0);
    const jumlahItem = (it: Item) => Math.max(0, Number(it.jumlah) || 0);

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

    // Estimasi tampilan saja. Angka resmi dihitung database saat disimpan.
    const subtotal = form.data.items.reduce(
        (s, it) => s + hargaItem(it) * jumlahItem(it),
        0,
    );
    const ppn = Math.round(subtotal * TARIF_PPN);

    const simpan = (e: FormEvent) => {
        e.preventDefault();
        // Harga tidak pernah dikirim; baris tanpa koleksi dibuang
        form.transform((data) => ({
            items: data.items
                .filter((it) => it.idbarang !== '')
                .map(({ idbarang, jumlah }) => ({ idbarang, jumlah })),
        }));
        form.post('/transaksi/penjualan', {
            preserveScroll: true,
            onSuccess: () => {
                form.reset();
                setBuka(false);
            },
        });
    };

    return (
        <>
            <Head title="Penjualan" />

            <div className="flex h-full flex-1 flex-col gap-4 p-4">
                <div className="flex items-start justify-between">
                    <div>
                        <h1 className="text-2xl font-bold">Penjualan</h1>
                        <p className="text-muted-foreground">
                            Penjualan koleksi ke pembeli.
                        </p>
                    </div>
                    <Button onClick={() => setBuka(!buka)}>
                        {buka ? 'Tutup Form' : 'Buat Penjualan'}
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
                        <div className="grid gap-2">
                            <Label>Item koleksi</Label>
                            {form.data.items.map((it, i) => {
                                const k = cari(it.idbarang);
                                return (
                                    <div
                                        key={i}
                                        className="grid gap-2 sm:grid-cols-[2fr_1fr_1fr_1fr_auto]"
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
                                            {koleksi.map((kk) => (
                                                <option
                                                    key={kk.id_koleksi}
                                                    value={kk.id_koleksi}
                                                >
                                                    {kk.judul_koleksi} (stok{' '}
                                                    {Number(kk.stok)})
                                                </option>
                                            ))}
                                        </select>
                                        <Input
                                            type="number"
                                            min={1}
                                            max={k ? Number(k.stok) : undefined}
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
                                        {/* Harga: hanya tampilan, otomatis dari database */}
                                        <div className="flex h-9 items-center rounded-md border bg-muted/40 px-3 text-sm text-muted-foreground">
                                            {k
                                                ? rupiah(hargaItem(it))
                                                : 'Harga otomatis'}
                                        </div>
                                        {/* Subtotal: hanya tampilan, otomatis dihitung */}
                                        <div className="flex h-9 items-center rounded-md border bg-muted/40 px-3 text-sm text-muted-foreground">
                                            {k
                                                ? rupiah(
                                                      hargaItem(it) *
                                                          jumlahItem(it),
                                                  )
                                                : 'Subtotal otomatis'}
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
                                Harga jual otomatis dari harga barang + margin
                                aktif ({Number(margin_aktif)}%) dan tidak bisa
                                diubah.
                            </p>
                        </div>

                        <div className="grid justify-end gap-1 text-right text-sm">
                            <div>Subtotal (estimasi): {rupiah(subtotal)}</div>
                            <div>PPN 12% (estimasi): {rupiah(ppn)}</div>
                            <div className="font-semibold">
                                Total (estimasi): {rupiah(subtotal + ppn)}
                            </div>
                        </div>

                        <div>
                            <Button type="submit" disabled={form.processing}>
                                Simpan Penjualan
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
                                <th className="p-3">Petugas</th>
                                <th className="p-3">Margin</th>
                                <th className="p-3">Total</th>
                                <th className="p-3">Aksi</th>
                            </tr>
                        </thead>
                        <tbody>
                            {penjualan.map((p) => (
                                <Fragment key={p.id_penjualan}>
                                    <tr className="border-b">
                                        <td className="p-3">
                                            {p.id_penjualan}
                                        </td>
                                        <td className="p-3">{p.tanggal}</td>
                                        <td className="p-3">{p.kasir}</td>
                                        <td className="p-3">
                                            {p.margin_persen}%
                                        </td>
                                        <td className="p-3">
                                            {rupiah(p.total)}
                                        </td>
                                        <td className="p-3">
                                            <button
                                                className="text-blue-500 underline"
                                                onClick={() =>
                                                    setLihat(
                                                        lihat === p.id_penjualan
                                                            ? null
                                                            : p.id_penjualan,
                                                    )
                                                }
                                            >
                                                {lihat === p.id_penjualan
                                                    ? 'Tutup'
                                                    : 'Detail'}
                                            </button>
                                        </td>
                                    </tr>

                                    {lihat === p.id_penjualan && (
                                        <tr className="border-b">
                                            <td colSpan={6} className="p-3">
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
                                                                    d.id_penjualan ===
                                                                    p.id_penjualan,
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
                                                                · PPN 12%{' '}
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
