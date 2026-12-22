import { Head } from '@inertiajs/react';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

type Stok = {
    id_koleksi: number;
    judul_koleksi: string;
    stok: number | string;
};
type Kartu = {
    id_kartu: number;
    tanggal: string;
    id_koleksi: number;
    judul_koleksi: string;
    jenis: string;
    id_transaksi: number;
    masuk: number;
    keluar: number;
    stok_akhir: number;
};
type Props = { stok: Stok[]; kartu: Kartu[] };

export default function StokIndex({ stok, kartu }: Props) {
    const [cari, setCari] = useState('');
    const [hanyaAda, setHanyaAda] = useState(false);
    const [pilih, setPilih] = useState<Stok | null>(null);

    const tampil = stok.filter(
        (s) =>
            s.judul_koleksi.toLowerCase().includes(cari.toLowerCase()) &&
            (!hanyaAda || Number(s.stok) > 0),
    );

    // Tanpa pilihan: 50 pergerakan terbaru. Dengan pilihan: semua milik koleksi itu.
    const riwayat = pilih
        ? kartu.filter((k) => k.id_koleksi === pilih.id_koleksi)
        : kartu.slice(0, 50);

    return (
        <>
            <Head title="Stok Barang" />

            <div className="flex h-full flex-1 flex-col gap-4 p-4">
                <div>
                    <h1 className="text-2xl font-bold">Stok Barang</h1>
                    <p className="text-muted-foreground">
                        Stok koleksi saat ini. Bertambah saat penerimaan,
                        berkurang saat penjualan.
                    </p>
                </div>

                <div className="flex flex-wrap items-center gap-4">
                    <Input
                        className="max-w-xs"
                        placeholder="Cari koleksi..."
                        value={cari}
                        onChange={(e) => setCari(e.target.value)}
                    />
                    <label className="flex items-center gap-2 text-sm">
                        <input
                            type="checkbox"
                            checked={hanyaAda}
                            onChange={(e) => setHanyaAda(e.target.checked)}
                        />
                        Hanya yang ada stok
                    </label>
                </div>

                <div className="rounded-xl border">
                    <table className="w-full text-left text-sm">
                        <thead>
                            <tr className="border-b">
                                <th className="p-3">ID</th>
                                <th className="p-3">Koleksi</th>
                                <th className="p-3">Stok</th>
                                <th className="p-3">Aksi</th>
                            </tr>
                        </thead>
                        <tbody>
                            {tampil.length === 0 && (
                                <tr>
                                    <td
                                        colSpan={4}
                                        className="p-6 text-center text-muted-foreground"
                                    >
                                        Tidak ada koleksi yang cocok.
                                    </td>
                                </tr>
                            )}
                            {tampil.map((s) => (
                                <tr key={s.id_koleksi} className="border-b">
                                    <td className="p-3">{s.id_koleksi}</td>
                                    <td className="p-3">{s.judul_koleksi}</td>
                                    <td className="p-3">
                                        <span
                                            className={`rounded-full px-2 py-0.5 text-xs ${
                                                Number(s.stok) > 0
                                                    ? 'bg-green-500/15 text-green-500'
                                                    : 'bg-red-500/15 text-red-500'
                                            }`}
                                        >
                                            {Number(s.stok)}
                                        </span>
                                    </td>
                                    <td className="p-3">
                                        <button
                                            className="text-blue-500 underline"
                                            onClick={() => setPilih(s)}
                                        >
                                            Riwayat
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>

                <div className="flex items-center justify-between">
                    <h2 className="text-lg font-semibold">
                        {pilih
                            ? `Riwayat: ${pilih.judul_koleksi}`
                            : 'Pergerakan stok terbaru'}
                    </h2>
                    {pilih && (
                        <Button
                            variant="outline"
                            onClick={() => setPilih(null)}
                        >
                            Tampilkan semua
                        </Button>
                    )}
                </div>

                <div className="rounded-xl border">
                    <table className="w-full text-left text-sm">
                        <thead>
                            <tr className="border-b">
                                <th className="p-3">Tanggal</th>
                                <th className="p-3">Koleksi</th>
                                <th className="p-3">Jenis</th>
                                <th className="p-3">ID Transaksi</th>
                                <th className="p-3">Masuk</th>
                                <th className="p-3">Keluar</th>
                                <th className="p-3">Stok Akhir</th>
                            </tr>
                        </thead>
                        <tbody>
                            {riwayat.length === 0 && (
                                <tr>
                                    <td
                                        colSpan={7}
                                        className="p-6 text-center text-muted-foreground"
                                    >
                                        Belum ada pergerakan stok.
                                    </td>
                                </tr>
                            )}
                            {riwayat.map((k) => (
                                <tr key={k.id_kartu} className="border-b">
                                    <td className="p-3">{k.tanggal}</td>
                                    <td className="p-3">{k.judul_koleksi}</td>
                                    <td className="p-3">{k.jenis}</td>
                                    <td className="p-3">{k.id_transaksi}</td>
                                    <td className="p-3 text-green-500">
                                        {k.masuk ? `+${k.masuk}` : ''}
                                    </td>
                                    <td className="p-3 text-red-500">
                                        {k.keluar ? `-${k.keluar}` : ''}
                                    </td>
                                    <td className="p-3 font-semibold">
                                        {k.stok_akhir}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </>
    );
}
