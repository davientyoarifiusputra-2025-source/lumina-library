import { Head, Link } from '@inertiajs/react';
import {
    AlertTriangle,
    BookOpen,
    Building2,
    ClipboardList,
    ShoppingCart,
    Wallet,
} from 'lucide-react';
import type { ComponentType, ReactNode } from 'react';
import { dashboard } from '@/routes';

type Ringkasan = {
    total_koleksi: number;
    vendor_aktif: number;
    total_penjualan: number;
    omzet: number | string;
    omzet_hari_ini: number | string;
    pengadaan_diproses: number;
};
type Harian = { tanggal: string; jumlah: number; total: number | string };
type Stok = {
    id_koleksi: number;
    judul_koleksi: string;
    satuan: string;
    stok: number | string;
};
type Penjualan = {
    id_penjualan: number;
    tanggal: string;
    kasir: string;
    total: number;
};
type Pengadaan = {
    id_pengadaan: number;
    tanggal: string;
    nama_penerbit_donatur: string;
    total: number;
    status_pengadaan: string;
};
type Mutasi = {
    id_kartu: number;
    tanggal: string;
    judul_koleksi: string;
    masuk: number;
    keluar: number;
    stok_akhir: number;
};
type Props = {
    ringkasan: Ringkasan;
    penjualanHarian: Harian[];
    stokMenipis: Stok[];
    penjualanTerbaru: Penjualan[];
    pengadaanTerbaru: Pengadaan[];
    mutasiTerbaru: Mutasi[];
};

const rupiah = (n: number | string) =>
    'Rp ' + Number(n ?? 0).toLocaleString('id-ID');
const tanggalPendek = (t: string) =>
    new Date(t.replace(' ', 'T')).toLocaleDateString('id-ID', {
        day: '2-digit',
        month: 'short',
    });
const jamTanggal = (t: string) =>
    new Date(t.replace(' ', 'T')).toLocaleString('id-ID', {
        day: '2-digit',
        month: 'short',
        hour: '2-digit',
        minute: '2-digit',
    });
const isoLokal = (d: Date) =>
    `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

const warnaStatus: Record<string, string> = {
    Selesai:
        'bg-green-100 text-green-700 dark:bg-green-900/40 dark:text-green-300',
    Diproses:
        'bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-300',
    Dibatalkan: 'bg-red-100 text-red-700 dark:bg-red-900/40 dark:text-red-300',
};

function KartuAngka({
    judul,
    nilai,
    keterangan,
    icon: Icon,
}: {
    judul: string;
    nilai: ReactNode;
    keterangan?: string;
    icon: ComponentType<{ className?: string }>;
}) {
    return (
        <div className="rounded-xl border p-4">
            <div className="flex items-center justify-between text-sm text-muted-foreground">
                {judul}
                <Icon className="size-4" />
            </div>
            <div className="mt-2 text-2xl font-bold">{nilai}</div>
            {keterangan && (
                <p className="mt-1 text-xs text-muted-foreground">
                    {keterangan}
                </p>
            )}
        </div>
    );
}

function Panel({
    judul,
    href,
    children,
}: {
    judul: string;
    href?: string;
    children: ReactNode;
}) {
    return (
        <div className="flex flex-col rounded-xl border">
            <div className="flex items-center justify-between border-b p-4">
                <h2 className="font-semibold">{judul}</h2>
                {href && (
                    <Link
                        href={href}
                        className="text-sm text-blue-500 underline"
                    >
                        Lihat semua
                    </Link>
                )}
            </div>
            <div className="flex-1 p-4">{children}</div>
        </div>
    );
}

const Kosong = ({ teks }: { teks: string }) => (
    <p className="py-6 text-center text-sm text-muted-foreground">{teks}</p>
);

export default function Dashboard({
    ringkasan,
    penjualanHarian,
    stokMenipis,
    penjualanTerbaru,
    pengadaanTerbaru,
    mutasiTerbaru,
}: Props) {
    // Lengkapi 7 hari terakhir, hari tanpa penjualan bernilai 0
    const grafik = Array.from({ length: 7 }, (_, i) => {
        const d = new Date();
        d.setDate(d.getDate() - (6 - i));
        const key = isoLokal(d);
        const data = penjualanHarian.find((h) => h.tanggal === key);
        return {
            tanggal: key,
            jumlah: Number(data?.jumlah ?? 0),
            total: Number(data?.total ?? 0),
        };
    });
    const tertinggi = Math.max(1, ...grafik.map((g) => g.total));
    const totalMingguIni = grafik.reduce((s, g) => s + g.total, 0);

    return (
        <>
            <Head title="Dashboard" />

            <div className="flex h-full flex-1 flex-col gap-4 p-4">
                <div>
                    <h1 className="text-2xl font-bold">Dashboard</h1>
                    <p className="text-muted-foreground">
                        Ringkasan koleksi, transaksi, dan stok Lumina Library.
                    </p>
                </div>

                <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                    <KartuAngka
                        judul="Omzet Hari Ini"
                        nilai={rupiah(ringkasan.omzet_hari_ini)}
                        keterangan={`Total keseluruhan ${rupiah(ringkasan.omzet)}`}
                        icon={Wallet}
                    />
                    <KartuAngka
                        judul="Total Penjualan"
                        nilai={ringkasan.total_penjualan}
                        keterangan="Transaksi penjualan tercatat"
                        icon={ShoppingCart}
                    />
                    <KartuAngka
                        judul="Koleksi"
                        nilai={ringkasan.total_koleksi}
                        keterangan={`${ringkasan.vendor_aktif} vendor aktif bekerja sama`}
                        icon={BookOpen}
                    />
                    <KartuAngka
                        judul="Pengadaan Diproses"
                        nilai={ringkasan.pengadaan_diproses}
                        keterangan="Menunggu penerimaan barang"
                        icon={ClipboardList}
                    />
                </div>

                <div className="grid gap-4 lg:grid-cols-3">
                    <div className="lg:col-span-2">
                        <Panel
                            judul="Penjualan 7 Hari Terakhir"
                            href="/transaksi/penjualan"
                        >
                            <p className="mb-4 text-sm text-muted-foreground">
                                Total {rupiah(totalMingguIni)}
                            </p>
                            <div className="flex h-48 items-end gap-2">
                                {grafik.map((g) => (
                                    <div
                                        key={g.tanggal}
                                        className="group flex h-full flex-1 flex-col items-center justify-end gap-1"
                                        title={`${g.jumlah} transaksi · ${rupiah(g.total)}`}
                                    >
                                        <span className="text-[10px] text-muted-foreground opacity-0 group-hover:opacity-100">
                                            {g.jumlah}x
                                        </span>
                                        <div
                                            className="w-full rounded-t-md bg-primary/80 transition-all group-hover:bg-primary"
                                            style={{
                                                height: `${Math.max(2, (g.total / tertinggi) * 100)}%`,
                                            }}
                                        />
                                        <span className="text-xs text-muted-foreground">
                                            {tanggalPendek(g.tanggal)}
                                        </span>
                                    </div>
                                ))}
                            </div>
                        </Panel>
                    </div>

                    <Panel judul="Stok Menipis" href="/transaksi/stok">
                        {stokMenipis.length === 0 ? (
                            <Kosong teks="Semua stok aman." />
                        ) : (
                            <ul className="grid gap-2 text-sm">
                                {stokMenipis.map((s) => (
                                    <li
                                        key={s.id_koleksi}
                                        className="flex items-center justify-between gap-2"
                                    >
                                        <span className="flex items-center gap-2">
                                            <AlertTriangle
                                                className={`size-4 shrink-0 ${Number(s.stok) === 0 ? 'text-red-500' : 'text-amber-500'}`}
                                            />
                                            {s.judul_koleksi}
                                        </span>
                                        <span
                                            className={`shrink-0 font-semibold ${Number(s.stok) === 0 ? 'text-red-500' : ''}`}
                                        >
                                            {Number(s.stok)} {s.satuan}
                                        </span>
                                    </li>
                                ))}
                            </ul>
                        )}
                    </Panel>
                </div>

                <div className="grid gap-4 lg:grid-cols-3">
                    <Panel
                        judul="Penjualan Terbaru"
                        href="/transaksi/penjualan"
                    >
                        {penjualanTerbaru.length === 0 ? (
                            <Kosong teks="Belum ada penjualan." />
                        ) : (
                            <ul className="grid gap-3 text-sm">
                                {penjualanTerbaru.map((p) => (
                                    <li
                                        key={p.id_penjualan}
                                        className="flex justify-between gap-2"
                                    >
                                        <div>
                                            <div className="font-medium">
                                                #{p.id_penjualan} · {p.kasir}
                                            </div>
                                            <div className="text-xs text-muted-foreground">
                                                {jamTanggal(p.tanggal)}
                                            </div>
                                        </div>
                                        <span className="font-semibold">
                                            {rupiah(p.total)}
                                        </span>
                                    </li>
                                ))}
                            </ul>
                        )}
                    </Panel>

                    <Panel
                        judul="Pengadaan Terbaru"
                        href="/transaksi/pengadaan"
                    >
                        {pengadaanTerbaru.length === 0 ? (
                            <Kosong teks="Belum ada pengadaan." />
                        ) : (
                            <ul className="grid gap-3 text-sm">
                                {pengadaanTerbaru.map((p) => (
                                    <li
                                        key={p.id_pengadaan}
                                        className="flex justify-between gap-2"
                                    >
                                        <div>
                                            <div className="font-medium">
                                                #{p.id_pengadaan} ·{' '}
                                                {p.nama_penerbit_donatur}
                                            </div>
                                            <div className="text-xs text-muted-foreground">
                                                {rupiah(p.total)}
                                            </div>
                                        </div>
                                        <span
                                            className={`h-fit shrink-0 rounded-full px-2 py-0.5 text-xs ${warnaStatus[p.status_pengadaan] ?? 'bg-muted'}`}
                                        >
                                            {p.status_pengadaan}
                                        </span>
                                    </li>
                                ))}
                            </ul>
                        )}
                    </Panel>

                    <Panel judul="Mutasi Stok Terbaru" href="/transaksi/stok">
                        {mutasiTerbaru.length === 0 ? (
                            <Kosong teks="Belum ada mutasi stok." />
                        ) : (
                            <ul className="grid gap-3 text-sm">
                                {mutasiTerbaru.map((m) => (
                                    <li
                                        key={m.id_kartu}
                                        className="flex justify-between gap-2"
                                    >
                                        <div>
                                            <div className="font-medium">
                                                {m.judul_koleksi}
                                            </div>
                                            <div className="text-xs text-muted-foreground">
                                                {jamTanggal(m.tanggal)} · stok
                                                akhir {m.stok_akhir}
                                            </div>
                                        </div>
                                        {m.masuk > 0 ? (
                                            <span className="shrink-0 font-semibold text-green-600">
                                                +{m.masuk}
                                            </span>
                                        ) : (
                                            <span className="shrink-0 font-semibold text-red-500">
                                                -{m.keluar}
                                            </span>
                                        )}
                                    </li>
                                ))}
                            </ul>
                        )}
                    </Panel>
                </div>
            </div>
        </>
    );
}

Dashboard.layout = {
    breadcrumbs: [
        {
            title: 'Dashboard',
            href: dashboard(),
        },
    ],
};
