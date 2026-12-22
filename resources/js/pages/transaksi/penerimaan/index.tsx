import { Head, useForm, usePage } from '@inertiajs/react';
import { Fragment, useState } from 'react';
import type { FormEvent } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

type Penerimaan = {
    id_penerimaan: number;
    tanggal_terima: string;
    id_pengadaan: number;
    penerima: string;
    status_penerimaan: string;
};

type Detail = {
    id_detail: number;
    id_penerimaan: number;
    judul_koleksi: string;
    jumlah_diterima: number;
    harga_satuan: number;
    subtotal: number;
};

type PengadaanSisa = {
    id_pengadaan: number;
    id_koleksi: number;
    judul_koleksi: string;
    harga_satuan: number;
    jumlah_dipesan: number;
    jumlah_diterima: number;
    sisa: number;
};

type Props = {
    penerimaan: Penerimaan[];
    detail: Detail[];
    pengadaanSisa: PengadaanSisa[];
};

const rupiah = (n: number) => 'Rp ' + Number(n).toLocaleString('id-ID');

const selectCls =
    'h-9 w-full rounded-md border bg-white px-3 text-sm text-black dark:bg-neutral-900 dark:text-white';

const barisStatus: Record<string, string> = {
    Diproses: 'bg-amber-500/15 text-amber-500',
    Selesai: 'bg-green-500/15 text-green-500',
};

export default function PenerimaanIndex({
    penerimaan,
    detail,
    pengadaanSisa,
}: Props) {
    const errors = usePage().props.errors as unknown as Record<string, string>;

    const [buka, setBuka] = useState(false);
    const [lihat, setLihat] = useState<number | null>(null);
    const [tambah, setTambah] = useState<number | null>(null);

    const form = useForm<{ id_pengadaan: string }>({
        id_pengadaan: '',
    });

    const formDetail = useForm<{
        idbarang: string;
        jumlah: string;
    }>({
        idbarang: '',
        jumlah: '1',
    });

    const daftarPengadaan = Array.from(
        new Map(
            pengadaanSisa.map((item) => [item.id_pengadaan, item.id_pengadaan]),
        ).values(),
    );

    const penerimaanAktif = penerimaan.find(
        (item) => item.id_penerimaan === tambah,
    );

    const sisaAktif = pengadaanSisa.filter(
        (item) => item.id_pengadaan === penerimaanAktif?.id_pengadaan,
    );

    const simpan = (e: FormEvent) => {
        e.preventDefault();

        form.post('/transaksi/penerimaan', {
            preserveScroll: true,
            onSuccess: () => {
                form.reset();
                setBuka(false);
            },
        });
    };

    const simpanDetail = (e: FormEvent) => {
        e.preventDefault();

        if (tambah === null) return;

        formDetail.post(`/transaksi/penerimaan/${tambah}/detail`, {
            onSuccess: () => {
                formDetail.reset();
                formDetail.setData('jumlah', '1');
                setTambah(null);
            },
        });
    };

    return (
        <>
            <Head title="Penerimaan" />

            <div className="flex h-full flex-1 flex-col gap-4 p-4">
                <div className="flex items-start justify-between">
                    <div>
                        <h1 className="text-2xl font-bold">Penerimaan</h1>
                        <p className="text-muted-foreground">
                            Pencatatan penerimaan koleksi dari pengadaan.
                        </p>
                    </div>

                    <Button onClick={() => setBuka(!buka)}>
                        {buka ? 'Tutup Form' : 'Buat Penerimaan'}
                    </Button>
                </div>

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
                            <Label>Nomor Pengadaan</Label>

                            <select
                                className={selectCls}
                                value={form.data.id_pengadaan}
                                onChange={(e) =>
                                    form.setData('id_pengadaan', e.target.value)
                                }
                            >
                                <option value="">Pilih pengadaan</option>

                                {daftarPengadaan.map((id) => (
                                    <option key={id} value={id}>
                                        Pengadaan #{id}
                                    </option>
                                ))}
                            </select>

                            {daftarPengadaan.length === 0 && (
                                <p className="text-xs text-muted-foreground">
                                    Tidak ada pengadaan dengan sisa koleksi.
                                </p>
                            )}
                        </div>

                        <div>
                            <Button
                                type="submit"
                                disabled={
                                    form.processing ||
                                    daftarPengadaan.length === 0
                                }
                            >
                                Buat Penerimaan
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
                                <th className="p-3">Pengadaan</th>
                                <th className="p-3">Penerima</th>
                                <th className="p-3">Status</th>
                                <th className="p-3">Aksi</th>
                            </tr>
                        </thead>

                        <tbody>
                            {penerimaan.map((p) => {
                                const sisa = pengadaanSisa.filter(
                                    (item) =>
                                        item.id_pengadaan === p.id_pengadaan,
                                );

                                return (
                                    <Fragment key={p.id_penerimaan}>
                                        <tr className="border-b">
                                            <td className="p-3">
                                                {p.id_penerimaan}
                                            </td>
                                            <td className="p-3">
                                                {p.tanggal_terima}
                                            </td>
                                            <td className="p-3">
                                                #{p.id_pengadaan}
                                            </td>
                                            <td className="p-3">
                                                {p.penerima}
                                            </td>
                                            <td className="p-3">
                                                <span
                                                    className={`rounded-full px-2 py-0.5 text-xs ${
                                                        barisStatus[
                                                            p.status_penerimaan
                                                        ] ?? ''
                                                    }`}
                                                >
                                                    {p.status_penerimaan}
                                                </span>
                                            </td>
                                            <td className="space-x-3 p-3">
                                                <button
                                                    className="text-blue-500 underline"
                                                    onClick={() =>
                                                        setLihat(
                                                            lihat ===
                                                                p.id_penerimaan
                                                                ? null
                                                                : p.id_penerimaan,
                                                        )
                                                    }
                                                >
                                                    {lihat === p.id_penerimaan
                                                        ? 'Tutup'
                                                        : 'Detail'}
                                                </button>

                                                {sisa.length > 0 && (
                                                    <button
                                                        className="text-green-600 underline"
                                                        onClick={() => {
                                                            setTambah(
                                                                tambah ===
                                                                    p.id_penerimaan
                                                                    ? null
                                                                    : p.id_penerimaan,
                                                            );
                                                            formDetail.reset();
                                                            formDetail.setData(
                                                                'jumlah',
                                                                '1',
                                                            );
                                                        }}
                                                    >
                                                        Tambah Koleksi
                                                    </button>
                                                )}
                                            </td>
                                        </tr>

                                        {lihat === p.id_penerimaan && (
                                            <tr className="border-b">
                                                <td colSpan={6} className="p-3">
                                                    <table className="w-full text-sm">
                                                        <thead>
                                                            <tr className="text-muted-foreground">
                                                                <th className="p-1 text-left">
                                                                    Koleksi
                                                                </th>
                                                                <th className="p-1 text-left">
                                                                    Harga Satuan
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
                                                                        d.id_penerimaan ===
                                                                        p.id_penerimaan,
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
                                                                                d.jumlah_diterima
                                                                            }
                                                                        </td>
                                                                        <td className="p-1">
                                                                            {rupiah(
                                                                                d.subtotal,
                                                                            )}
                                                                        </td>
                                                                    </tr>
                                                                ))}

                                                            {detail.filter(
                                                                (d) =>
                                                                    d.id_penerimaan ===
                                                                    p.id_penerimaan,
                                                            ).length === 0 && (
                                                                <tr>
                                                                    <td
                                                                        colSpan={
                                                                            4
                                                                        }
                                                                        className="p-2 text-muted-foreground"
                                                                    >
                                                                        Belum
                                                                        ada
                                                                        koleksi
                                                                        yang
                                                                        diterima.
                                                                    </td>
                                                                </tr>
                                                            )}
                                                        </tbody>
                                                    </table>
                                                </td>
                                            </tr>
                                        )}

                                        {tambah === p.id_penerimaan && (
                                            <tr className="border-b">
                                                <td colSpan={6} className="p-3">
                                                    <form
                                                        onSubmit={simpanDetail}
                                                        className="grid gap-3"
                                                    >
                                                        <h3 className="font-semibold">
                                                            Tambah Koleksi
                                                            Pengadaan #
                                                            {p.id_pengadaan}
                                                        </h3>

                                                        <div className="grid gap-2 sm:grid-cols-[2fr_1fr_auto]">
                                                            <select
                                                                className={
                                                                    selectCls
                                                                }
                                                                value={
                                                                    formDetail
                                                                        .data
                                                                        .idbarang
                                                                }
                                                                onChange={(e) =>
                                                                    formDetail.setData(
                                                                        'idbarang',
                                                                        e.target
                                                                            .value,
                                                                    )
                                                                }
                                                            >
                                                                <option value="">
                                                                    Pilih
                                                                    koleksi
                                                                </option>

                                                                {sisaAktif.map(
                                                                    (item) => (
                                                                        <option
                                                                            key={
                                                                                item.id_koleksi
                                                                            }
                                                                            value={
                                                                                item.id_koleksi
                                                                            }
                                                                        >
                                                                            {
                                                                                item.judul_koleksi
                                                                            }{' '}
                                                                            (Sisa:{' '}
                                                                            {
                                                                                item.sisa
                                                                            }
                                                                            )
                                                                        </option>
                                                                    ),
                                                                )}
                                                            </select>

                                                            <Input
                                                                type="number"
                                                                min={1}
                                                                placeholder="Jumlah"
                                                                value={
                                                                    formDetail
                                                                        .data
                                                                        .jumlah
                                                                }
                                                                onChange={(e) =>
                                                                    formDetail.setData(
                                                                        'jumlah',
                                                                        e.target
                                                                            .value,
                                                                    )
                                                                }
                                                            />

                                                            <Button
                                                                type="submit"
                                                                disabled={
                                                                    formDetail.processing
                                                                }
                                                            >
                                                                Simpan
                                                            </Button>
                                                        </div>

                                                        <Button
                                                            type="button"
                                                            variant="outline"
                                                            onClick={() =>
                                                                setTambah(null)
                                                            }
                                                        >
                                                            Tutup
                                                        </Button>
                                                    </form>
                                                </td>
                                            </tr>
                                        )}
                                    </Fragment>
                                );
                            })}

                            {penerimaan.length === 0 && (
                                <tr>
                                    <td
                                        colSpan={6}
                                        className="p-6 text-center text-muted-foreground"
                                    >
                                        Belum ada data penerimaan.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </>
    );
}
