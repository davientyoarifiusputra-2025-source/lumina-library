
<?php

use App\Http\Controllers\BarangController;
use App\Http\Controllers\DashboardController;
use App\Http\Controllers\MarginPenjualanController;
use App\Http\Controllers\PenerimaanController;
use App\Http\Controllers\PengadaanController;
use App\Http\Controllers\PenjualanController;
use App\Http\Controllers\RoleController;
use App\Http\Controllers\SatuanController;
use App\Http\Controllers\StokController;
use App\Http\Controllers\UserController;
use App\Http\Controllers\VendorController;
use Illuminate\Support\Facades\Route;

Route::middleware(['auth', 'verified'])->group(function () {

    // Dashboard: Super Admin dan User Biasa
    Route::get('dashboard', [DashboardController::class, 'index'])->name('dashboard');

    // Fitur khusus Super Admin
    Route::middleware(['superadmin'])->group(function () {

        // Vendor
        Route::get('master/vendor', [VendorController::class, 'index'])
            ->name('master.vendor');

        Route::post('master/vendor', [VendorController::class, 'store'])
            ->name('master.vendor.store');

        Route::put('master/vendor/{id}', [VendorController::class, 'update'])
            ->name('master.vendor.update');

        Route::delete('master/vendor/{id}', [VendorController::class, 'destroy'])
            ->name('master.vendor.destroy');

        // Role
        Route::get('master/role', [RoleController::class, 'index'])
            ->name('master.role');

        Route::post('master/role', [RoleController::class, 'store'])
            ->name('master.role.store');

        Route::put('master/role/{id}', [RoleController::class, 'update'])
            ->name('master.role.update');

        Route::delete('master/role/{id}', [RoleController::class, 'destroy'])
            ->name('master.role.destroy');

        // User
        Route::get('master/user', [UserController::class, 'index'])
            ->name('master.user');

        Route::post('master/user', [UserController::class, 'store'])
            ->name('master.user.store');

        Route::put('master/user/{id}', [UserController::class, 'update'])
            ->name('master.user.update');

        Route::delete('master/user/{id}', [UserController::class, 'destroy'])
            ->name('master.user.destroy');

        // Barang / Koleksi
        Route::get('master/barang', [BarangController::class, 'index'])
            ->name('master.barang');

        Route::post('master/barang', [BarangController::class, 'store'])
            ->name('master.barang.store');

        Route::put('master/barang/{id}', [BarangController::class, 'update'])
            ->name('master.barang.update');

        Route::delete('master/barang/{id}', [BarangController::class, 'destroy'])
            ->name('master.barang.destroy');

        // Satuan
        Route::get('master/satuan', [SatuanController::class, 'index'])
            ->name('master.satuan');

        Route::post('master/satuan', [SatuanController::class, 'store'])
            ->name('master.satuan.store');

        Route::put('master/satuan/{id}', [SatuanController::class, 'update'])
            ->name('master.satuan.update');

        Route::delete('master/satuan/{id}', [SatuanController::class, 'destroy'])
            ->name('master.satuan.destroy');

        // Margin Penjualan
        Route::get('master/margin-penjualan', [MarginPenjualanController::class, 'index'])
            ->name('master.margin');

        Route::post('master/margin-penjualan', [MarginPenjualanController::class, 'store'])
            ->name('master.margin.store');

        Route::post('master/margin-penjualan/{id}/aktifkan', [MarginPenjualanController::class, 'activate'])
            ->name('master.margin.activate');

        Route::delete('master/margin-penjualan/{id}', [MarginPenjualanController::class, 'destroy'])
            ->name('master.margin.destroy');

        // Pengadaan
        Route::get('transaksi/pengadaan', [PengadaanController::class, 'index'])
            ->name('transaksi.pengadaan');

        Route::post('transaksi/pengadaan', [PengadaanController::class, 'store'])
            ->name('transaksi.pengadaan.store');

        Route::post('transaksi/pengadaan/{id}/batal', [PengadaanController::class, 'batal'])
            ->name('transaksi.pengadaan.batal');

        // Penerimaan
        Route::get('transaksi/penerimaan', [PenerimaanController::class, 'index'])
            ->name('transaksi.penerimaan');

        Route::post('transaksi/penerimaan', [PenerimaanController::class, 'store'])
            ->name('transaksi.penerimaan.store');

        Route::post('transaksi/penerimaan/{id}/detail', [PenerimaanController::class, 'tambahDetail'])
            ->name('transaksi.penerimaan.detail');

        // Penjualan
        Route::get('transaksi/penjualan', [PenjualanController::class, 'index'])
            ->name('transaksi.penjualan');

        Route::post('transaksi/penjualan', [PenjualanController::class, 'store'])
            ->name('transaksi.penjualan.store');

        // Stok Barang
        Route::get('transaksi/stok', [StokController::class, 'index'])
            ->name('transaksi.stok');
    });
});

require __DIR__.'/settings.php';
