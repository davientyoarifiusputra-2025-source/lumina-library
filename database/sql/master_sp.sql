-- ============================================================
-- LUMINA LIBRARY - STORED PROCEDURE MASTER DATA
-- Dijalankan manual di MySQL Workbench.
-- Database: lumina_library
-- ============================================================

USE lumina_library;

-- ============================================================
-- 1. SATUAN
-- ============================================================

DROP PROCEDURE IF EXISTS sp_satuan_read;

DELIMITER //

CREATE PROCEDURE sp_satuan_read(IN p_id INT)
BEGIN
    SELECT id_satuan, wujud_fisik, status_penggunaan
    FROM view_satuan
    WHERE p_id IS NULL
       OR id_satuan = p_id
    ORDER BY id_satuan;
END //

DELIMITER ;

DROP PROCEDURE IF EXISTS sp_satuan_create;

DELIMITER //

CREATE PROCEDURE sp_satuan_create(IN p_nama VARCHAR(45))
BEGIN
    IF p_nama IS NULL OR TRIM(p_nama) = '' THEN
        SIGNAL SQLSTATE '45000'
        SET MESSAGE_TEXT = 'Nama satuan tidak boleh kosong!';
    END IF;

    IF EXISTS (SELECT 1 FROM satuan WHERE nama_satuan = TRIM(p_nama)) THEN
        SIGNAL SQLSTATE '45000'
        SET MESSAGE_TEXT = 'Nama satuan sudah digunakan!';
    END IF;

    INSERT INTO satuan (nama_satuan, status)
    VALUES (TRIM(p_nama), 1);
END //

DELIMITER ;

DROP PROCEDURE IF EXISTS sp_satuan_update;

DELIMITER //

CREATE PROCEDURE sp_satuan_update(IN p_id INT, IN p_nama VARCHAR(45))
BEGIN
    IF NOT EXISTS (SELECT 1 FROM satuan WHERE idsatuan = p_id) THEN
        SIGNAL SQLSTATE '45000'
        SET MESSAGE_TEXT = 'Satuan tidak ditemukan!';
    END IF;

    IF p_nama IS NULL OR TRIM(p_nama) = '' THEN
        SIGNAL SQLSTATE '45000'
        SET MESSAGE_TEXT = 'Nama satuan tidak boleh kosong!';
    END IF;

    IF EXISTS (
        SELECT 1 FROM satuan
        WHERE nama_satuan = TRIM(p_nama)
          AND idsatuan <> p_id
    ) THEN
        SIGNAL SQLSTATE '45000'
        SET MESSAGE_TEXT = 'Nama satuan sudah digunakan!';
    END IF;

    UPDATE satuan
    SET nama_satuan = TRIM(p_nama)
    WHERE idsatuan = p_id;
END //

DELIMITER ;

DROP PROCEDURE IF EXISTS sp_satuan_delete;

DELIMITER //

CREATE PROCEDURE sp_satuan_delete(IN p_id INT)
BEGIN
    IF NOT EXISTS (SELECT 1 FROM satuan WHERE idsatuan = p_id) THEN
        SIGNAL SQLSTATE '45000'
        SET MESSAGE_TEXT = 'Satuan tidak ditemukan!';
    END IF;

    IF EXISTS (SELECT 1 FROM satuan WHERE idsatuan = p_id AND status <> 1) THEN
        SIGNAL SQLSTATE '45000'
        SET MESSAGE_TEXT = 'Satuan sudah tidak aktif!';
    END IF;

    -- Satuan yang masih dipakai barang tidak boleh dihapus
    IF EXISTS (SELECT 1 FROM barang WHERE idsatuan = p_id) THEN
        SIGNAL SQLSTATE '45000'
        SET MESSAGE_TEXT = 'Satuan masih dipakai koleksi, tidak dapat dihapus!';
    END IF;

    UPDATE satuan SET status = 0 WHERE idsatuan = p_id;
END //

DELIMITER ;

-- ============================================================
-- 2. BARANG / KOLEKSI
-- CATATAN: sp_barang_update dan sp_barang_delete SUDAH ADA,
-- jadi TIDAK ditimpa di file ini.
-- ============================================================

DROP PROCEDURE IF EXISTS sp_barang_read;

DELIMITER //

CREATE PROCEDURE sp_barang_read(IN p_id INT)
BEGIN
    SELECT
        v.id_koleksi,
        b.jenis,
        v.jenis_koleksi,
        v.judul_koleksi,
        b.idsatuan,
        v.satuan,
        v.status,
        b.status AS status_aktif,
        v.nilai_ganti_rugi AS harga_dasar,
        fn_harga_jual(v.id_koleksi) AS harga_jual,
        fn_stock_barang(v.id_koleksi) AS stok
    FROM view_barang v
    INNER JOIN barang b ON v.id_koleksi = b.idbarang
    WHERE p_id IS NULL
       OR v.id_koleksi = p_id
    ORDER BY v.id_koleksi;
END //

DELIMITER ;

DROP PROCEDURE IF EXISTS sp_barang_create;

DELIMITER //

CREATE PROCEDURE sp_barang_create(
    IN p_jenis    CHAR(1),
    IN p_nama     VARCHAR(45),
    IN p_idsatuan INT,
    IN p_harga    INT
)
BEGIN
    IF p_jenis IS NULL OR p_jenis NOT IN ('B', 'M') THEN
        SIGNAL SQLSTATE '45000'
        SET MESSAGE_TEXT = 'Jenis harus B (Buku Fisik) atau M (Manuskrip)!';
    END IF;

    IF p_nama IS NULL OR TRIM(p_nama) = '' THEN
        SIGNAL SQLSTATE '45000'
        SET MESSAGE_TEXT = 'Judul koleksi wajib diisi!';
    END IF;

    IF p_harga IS NULL OR p_harga <= 0 THEN
        SIGNAL SQLSTATE '45000'
        SET MESSAGE_TEXT = 'Harga harus lebih dari 0!';
    END IF;

    IF NOT EXISTS (
        SELECT 1 FROM satuan
        WHERE idsatuan = p_idsatuan
          AND status = 1
    ) THEN
        SIGNAL SQLSTATE '45000'
        SET MESSAGE_TEXT = 'Satuan tidak ditemukan atau tidak aktif!';
    END IF;

    INSERT INTO barang (jenis, nama, idsatuan, status, harga)
    VALUES (p_jenis, TRIM(p_nama), p_idsatuan, 1, p_harga);
END //

DELIMITER ;

-- ============================================================
-- 3. MARGIN PENJUALAN
-- Aturan: hanya boleh ada SATU margin aktif.
-- Persen margin lama TIDAK pernah diubah dan TIDAK dihapus permanen.
-- ============================================================

DROP PROCEDURE IF EXISTS sp_margin_penjualan_read;

DELIMITER //

CREATE PROCEDURE sp_margin_penjualan_read(IN p_id INT)
BEGIN
    SELECT
        id_aturan,
        tanggal_dibuat,
        persentase_aturan,
        status_aturan,
        diterapkan_pada_anggota,
        tanggal_diperbarui
    FROM view_margin_penjualan
    WHERE p_id IS NULL
       OR id_aturan = p_id
    ORDER BY id_aturan DESC;
END //

DELIMITER ;

DROP PROCEDURE IF EXISTS sp_margin_penjualan_create;

DELIMITER //

CREATE PROCEDURE sp_margin_penjualan_create(
    IN p_persen DOUBLE,
    IN p_iduser INT
)
BEGIN
    IF p_persen IS NULL OR p_persen < 0 OR p_persen > 100 THEN
        SIGNAL SQLSTATE '45000'
        SET MESSAGE_TEXT = 'Persentase margin harus antara 0 sampai 100!';
    END IF;

    IF NOT EXISTS (SELECT 1 FROM user WHERE iduser = p_iduser) THEN
        SIGNAL SQLSTATE '45000'
        SET MESSAGE_TEXT = 'Anggota tidak ditemukan!';
    END IF;

    -- Satu transaksi: margin lama dinonaktifkan, margin baru diaktifkan.
    START TRANSACTION;

    UPDATE margin_penjualan
    SET status = 0,
        updated_at = NOW()
    WHERE status = 1;

    INSERT INTO margin_penjualan (created_at, persen, status, iduser, updated_at)
    VALUES (NOW(), p_persen, 1, p_iduser, NOW());

    COMMIT;
END //

DELIMITER ;

DROP PROCEDURE IF EXISTS sp_margin_penjualan_delete;

DELIMITER //

CREATE PROCEDURE sp_margin_penjualan_delete(IN p_id INT)
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM margin_penjualan WHERE idmargin_penjualan = p_id
    ) THEN
        SIGNAL SQLSTATE '45000'
        SET MESSAGE_TEXT = 'Aturan margin tidak ditemukan!';
    END IF;

    IF EXISTS (
        SELECT 1 FROM margin_penjualan
        WHERE idmargin_penjualan = p_id
          AND status <> 1
    ) THEN
        SIGNAL SQLSTATE '45000'
        SET MESSAGE_TEXT = 'Aturan margin sudah tidak aktif!';
    END IF;

    -- Soft delete: riwayat tetap tersimpan, hanya statusnya dimatikan.
    UPDATE margin_penjualan
    SET status = 0,
        updated_at = NOW()
    WHERE idmargin_penjualan = p_id;
END //

DELIMITER ;

DROP PROCEDURE IF EXISTS sp_margin_penjualan_activate;

DELIMITER //

CREATE PROCEDURE sp_margin_penjualan_activate(IN p_id INT)
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM margin_penjualan WHERE idmargin_penjualan = p_id
    ) THEN
        SIGNAL SQLSTATE '45000'
        SET MESSAGE_TEXT = 'Aturan margin tidak ditemukan!';
    END IF;

    IF EXISTS (
        SELECT 1 FROM margin_penjualan
        WHERE idmargin_penjualan = p_id
          AND status = 1
    ) THEN
        SIGNAL SQLSTATE '45000'
        SET MESSAGE_TEXT = 'Aturan margin sudah aktif!';
    END IF;

    -- Aktifkan margin pilihan, margin lain otomatis nonaktif.
    -- Persentase tidak diubah, hanya status dan waktu pembaruan.
    START TRANSACTION;

    UPDATE margin_penjualan
    SET status = 0,
        updated_at = NOW()
    WHERE status = 1;

    UPDATE margin_penjualan
    SET status = 1,
        updated_at = NOW()
    WHERE idmargin_penjualan = p_id;

    COMMIT;
END //

DELIMITER ;

-- Rapikan data lama: kalau ada lebih dari satu margin aktif,
-- sisakan hanya margin terbaru. Aman dijalankan berulang kali.
UPDATE margin_penjualan
SET status = 0,
    updated_at = NOW()
WHERE status = 1
  AND idmargin_penjualan <> (
      SELECT id_terbaru FROM (
          SELECT MAX(idmargin_penjualan) AS id_terbaru
          FROM margin_penjualan
          WHERE status = 1
      ) AS aktif
  );

