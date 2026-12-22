USE lumina_library;


USE lumina_library;
SHOW TABLES LIKE '%user%';
SELECT TABLE_NAME
FROM INFORMATION_SCHEMA.TABLES
WHERE TABLE_SCHEMA = 'lumina_library'
AND TABLE_NAME LIKE '%user%';
DESCRIBE user;
SELECT iduser, username, idrole
FROM user;
SELECT
    username,
    LENGTH(password) AS panjang_hash,
    LEFT(password, 4) AS prefix
FROM user
WHERE username = 'clara_ravenswood';

ALTER TABLE `user`
ADD COLUMN `remember_token` VARCHAR(100) NULL;

SHOW PROCEDURE STATUS
WHERE Db = 'lumina_library';

DESCRIBE vendor;
SHOW FULL TABLES
WHERE Table_type = 'VIEW';

SHOW CREATE VIEW view_vendor;
SELECT * FROM view_vendor;
SHOW COLUMNS FROM view_vendor;
-- -------------- CREATE TABLE -- --------------


CREATE SCHEMA IF NOT EXISTS Lumina_Library;
USE Lumina_Library;

CREATE TABLE role (
    idrole INT PRIMARY KEY,
    nama_role VARCHAR(100)
);


CREATE TABLE satuan (
    idsatuan INT PRIMARY KEY,
    nama_satuan VARCHAR(45),
    status TINYINT
);


CREATE TABLE vendor (
    idvendor INT PRIMARY KEY,
    nama_vendor VARCHAR(100),
    badan_hukum CHAR(1),
    status CHAR(1)
);

      
CREATE TABLE user (
    iduser INT PRIMARY KEY,
    username VARCHAR(45),
    password VARCHAR(100),
    idrole INT,
    FOREIGN KEY (idrole) REFERENCES role(idrole)
);


CREATE TABLE barang (
    idbarang INT PRIMARY KEY,
    jenis CHAR(1),
    nama VARCHAR(45),
    idsatuan INT,
    status TINYINT,
    harga INT,
    FOREIGN KEY (idsatuan) REFERENCES satuan(idsatuan)
);


CREATE TABLE margin_penjualan (
    idmargin_penjualan INT PRIMARY KEY,
    created_at TIMESTAMP,
    persen DOUBLE,
    status TINYINT,
    iduser INT,
    updated_at TIMESTAMP,
    FOREIGN KEY (iduser) REFERENCES user(iduser)
);


CREATE TABLE penjualan (
    idpenjualan INT PRIMARY KEY,
    created_at TIMESTAMP,
    subtotal_nilai INT,
    ppn INT,
    total_nilai INT,
    iduser INT,
    idmargin_penjualan INT,
    FOREIGN KEY (iduser) REFERENCES user(iduser),
    FOREIGN KEY (idmargin_penjualan) REFERENCES margin_penjualan(idmargin_penjualan)
);


CREATE TABLE detail_penjualan (
    iddetail_penjualan BIGINT PRIMARY KEY,
    harga_satuan INT,
    jumlah INT,
    subtotal INT,
    penjualan_idpenjualan INT,
    idbarang INT,
    FOREIGN KEY (penjualan_idpenjualan) REFERENCES penjualan(idpenjualan),
    FOREIGN KEY (idbarang) REFERENCES barang(idbarang)
);


CREATE TABLE pengadaan (
    idpengadaan BIGINT PRIMARY KEY,
    timestamp TIMESTAMP,
    user_iduser INT,
    status CHAR(1),
    vendor_idvendor INT,
    subtotal_nilai INT,
    ppn INT,
    total_nilai INT,
    FOREIGN KEY (user_iduser) REFERENCES user(iduser),
    FOREIGN KEY (vendor_idvendor) REFERENCES vendor(idvendor)
);


CREATE TABLE detail_pengadaan (
    iddetail_pengadaan BIGINT PRIMARY KEY,
    harga_satuan INT,
    jumlah INT,
    sub_total INT,
    idbarang INT,
    idpengadaan BIGINT, 
    FOREIGN KEY (idbarang) REFERENCES barang(idbarang),
    FOREIGN KEY (idpengadaan) REFERENCES pengadaan(idpengadaan)
);


CREATE TABLE penerimaan (
    idpenerimaan BIGINT PRIMARY KEY,
    created_at TIMESTAMP,
    status CHAR(1),
    idpengadaan BIGINT,
    iduser INT,
    FOREIGN KEY (idpengadaan) REFERENCES pengadaan(idpengadaan),
    FOREIGN KEY (iduser) REFERENCES user(iduser)
);


CREATE TABLE detail_penerimaan (
    iddetail_penerimaan BIGINT PRIMARY KEY,
    idpenerimaan BIGINT,
    barang_idbarang INT,
    jumlah_terima INT,
    harga_satuan_terima INT,
    sub_total_terima INT,
    FOREIGN KEY (idpenerimaan) REFERENCES penerimaan(idpenerimaan),
    FOREIGN KEY (barang_idbarang) REFERENCES barang(idbarang)
);


CREATE TABLE `retur` (
    idretur BIGINT PRIMARY KEY,
    created_at TIMESTAMP,
    idpenerimaan BIGINT,
    iduser INT,
    FOREIGN KEY (idpenerimaan) REFERENCES penerimaan(idpenerimaan),
    FOREIGN KEY (iduser) REFERENCES user(iduser)
);


CREATE TABLE detail_retur (
    iddetail_retur INT PRIMARY KEY,
    jumlah INT,
    alasan VARCHAR(200),
    idretur BIGINT,
    iddetail_penerimaan BIGINT,
    FOREIGN KEY (idretur) REFERENCES `retur`(idretur),
    FOREIGN KEY (iddetail_penerimaan) REFERENCES detail_penerimaan(iddetail_penerimaan)
);


CREATE TABLE kartu_stok (
    idkartu_stok BIGINT PRIMARY KEY,
    jenis_transaksi CHAR(1),
    masuk INT,
    keluar INT,
    stock INT,
    created_at TIMESTAMP,
    idtransaksi INT,
    idbarang INT,
    FOREIGN KEY (idbarang) REFERENCES barang(idbarang)
);


-- -------------- CREATE TABLE -- --------------




-- -------------- INSERT  -- --------------

INSERT INTO `role` (idrole, nama_role) VALUES
(1, 'Pustakawan Utama'),
(2, 'Kurator Naskah'),
(3, 'Anggota Reguler (Folio)'),
(4, 'Anggota Kehormatan'),
(5, 'Admin Sistem Perpustakaan');

-- 2. Insert data ke tabel satuan (Wujud Fisik Koleksi)
INSERT INTO `satuan` (idsatuan, nama_satuan, status) VALUES
(1, 'Eksemplar', 1),
(2, 'Jilid Khusus', 1),
(3, 'Gulungan (Scroll)', 1),
(4, 'Manuskrip Asli', 1),
(5, 'Salinan Digital', 1);

-- 3. Insert data ke tabel vendor (Penerbit / Sumber Koleksi)
-- Asumsi badan_hukum: P=Penerbit, D=Donatur, I=Institusi
INSERT INTO `vendor` (idvendor, nama_vendor, badan_hukum, status) VALUES
(1, 'Lumina University Press', 'P', 'A'),
(2, 'Arsip Nasional', 'I', 'A'),
(3, 'Asosiasi Sastra Klasik', 'I', 'A'),
(4, 'Donatur Keluarga Ravenswood', 'D', 'A'),
(5, 'Penerbit Kosmologi Global', 'P', 'A');

-- 5. Insert data ke tabel barang (Katalog Buku & Naskah Klasik)
-- Asumsi jenis: B=Buku Fisik, M=Manuskrip/Naskah
INSERT INTO `barang` (idbarang, jenis, nama, idsatuan, status, harga) VALUES
(1, 'B', 'The Architecture of Solitude', 1, 1, 450000), 
(2, 'M', 'Naskah Filsafat & Etika Kuno', 4, 1, 2500000),
(3, 'B', 'Kosmologi & Kartografi Sayap Timur', 2, 1, 650000),
(4, 'M', 'Sastra Klasik: Era Musim Gugur', 3, 1, 1500000),
(5, 'B', 'Sains Alam Abad Ke-18', 1, 1, 350000);



-- -------------- INSERT -- --------------




-- -------------- CREATE TABLE FOR MASTER TABLE -- --------------

CREATE OR REPLACE VIEW view_barang AS
SELECT 
    b.idbarang AS id_koleksi,
    CASE 
        WHEN b.jenis = 'B' THEN 'Buku Fisik'
        WHEN b.jenis = 'M' THEN 'Manuskrip'
        ELSE b.jenis 
    END AS jenis_koleksi,
    b.nama AS judul_koleksi,
    s.nama_satuan AS satuan,
    CASE 
        WHEN b.status = 1 THEN 'Ada Buku'
        ELSE 'Tidak Ada Buku'
    END AS status,
    b.harga AS nilai_ganti_rugi
FROM 
    `barang` b
JOIN 
    `satuan` s ON b.idsatuan = s.idsatuan;

CREATE OR REPLACE VIEW view_role AS
SELECT 
    idrole AS id_peran,
    nama_role AS nama_peran
FROM 
    `role`;
    
CREATE OR REPLACE VIEW view_satuan AS
SELECT 
    idsatuan AS id_satuan,
    nama_satuan AS wujud_fisik,
    CASE 
        WHEN status = 1 THEN 'Aktif'
        ELSE 'Tidak Aktif'
    END AS status_penggunaan
FROM 
    `satuan`;

CREATE OR REPLACE VIEW view_vendor AS
SELECT 
    idvendor AS id_sumber,
    nama_vendor AS nama_penerbit_donatur,
    CASE 
        WHEN badan_hukum = 'P' THEN 'Penerbit'
        WHEN badan_hukum = 'I' THEN 'Institusi'
        WHEN badan_hukum = 'D' THEN 'Donatur Pribadi'
        WHEN badan_hukum = 'C' THEN 'CV / Perusahaan'
        ELSE badan_hukum 
    END AS kategori_sumber,
    CASE 
        WHEN status = 'A' THEN 'Aktif Bekerja Sama'
        ELSE 'Tidak Aktif'
    END AS status_kemitraan
FROM 
    `vendor`;

CREATE OR REPLACE VIEW view_user AS
SELECT 
    u.iduser AS id_anggota,
    u.username AS nama_pengguna,
    -- Disarankan password tidak ditampilkan penuh di View untuk keamanan, 
    -- namun tetap saya sertakan sesuai struktur Anda
    u.password AS kata_sandi, 
    r.nama_role AS hak_akses
FROM 
    `user` u
JOIN 
    `role` r ON u.idrole = r.idrole;

CREATE OR REPLACE VIEW view_margin_penjualan AS
SELECT 
    m.idmargin_penjualan AS id_aturan,
    m.created_at AS tanggal_dibuat, 
    m.persen AS persentase_aturan,
    CASE 
        WHEN m.status = 1 THEN 'Aktif'
        ELSE 'Tidak Aktif'
    END AS status_aturan,
    u.username AS diterapkan_pada_anggota,
    m.updated_at AS tanggal_diperbarui
FROM 
    `margin_penjualan` m
JOIN 
    `user` u ON m.iduser = u.iduser;

-- -------------- VIEW FOR MASTER TABLE -- --------------




-- -------------- VIEW -- --------------


CREATE OR REPLACE VIEW view_detail_penjualan AS
SELECT dj.iddetail_penjualan    AS id_detail,
       dj.penjualan_idpenjualan AS id_penjualan,
       b.nama                   AS judul_koleksi,
       dj.harga_satuan          AS harga_satuan,
       dj.jumlah                AS jumlah,
       dj.subtotal              AS subtotal
FROM `detail_penjualan` dj
JOIN `barang` b ON dj.idbarang = b.idbarang;

-- 1. detail penerimaan
CREATE OR REPLACE VIEW view_detail_penerimaan AS
SELECT dpn.iddetail_penerimaan AS id_detail,
       dpn.idpenerimaan        AS id_penerimaan,
       b.nama                  AS judul_koleksi,
       dpn.jumlah_terima       AS jumlah_diterima,
       dpn.harga_satuan_terima AS harga_satuan,
       dpn.sub_total_terima    AS subtotal
FROM `detail_penerimaan` dpn
JOIN `barang` b ON dpn.barang_idbarang = b.idbarang;


-- 2. detail pengadaan
CREATE OR REPLACE VIEW view_detail_pengadaan AS
SELECT dp.iddetail_pengadaan AS id_detail,
       dp.idpengadaan        AS id_pengadaan,
       b.nama                AS judul_koleksi,
       dp.harga_satuan       AS harga_satuan,
       dp.jumlah             AS jumlah,
       dp.sub_total          AS subtotal
FROM `detail_pengadaan` dp
JOIN `barang` b ON dp.idbarang = b.idbarang;

-- 3. margin aktif
CREATE OR REPLACE VIEW view_margin_aktif AS
SELECT idmargin_penjualan AS id_aturan,
       persen             AS persentase_aktif,
       created_at         AS tanggal_dibuat
FROM `margin_penjualan`
WHERE status = 1
ORDER BY idmargin_penjualan DESC
LIMIT 1;


-- 4. Pengadaan lengkap (header + vendor + petugas)
CREATE OR REPLACE VIEW view_pengadaan AS
SELECT p.idpengadaan    AS id_pengadaan,
       p.`timestamp`    AS tanggal,
       v.nama_vendor    AS nama_penerbit_donatur,
       u.username       AS petugas,
       p.subtotal_nilai AS subtotal,
       p.ppn            AS ppn,
       p.total_nilai    AS total,
       CASE p.status
            WHEN 'P' THEN 'Diproses'
            WHEN 'S' THEN 'Selesai'
            WHEN 'D' THEN 'Dibatalkan'
            ELSE p.status
       END              AS status_pengadaan
FROM `pengadaan` p
JOIN `vendor` v ON p.vendor_idvendor = v.idvendor
JOIN `user`   u ON p.user_iduser     = u.iduser;

-- 5. Detail pengadaan (per buku)
CREATE OR REPLACE VIEW v_detail_pengadaan AS
SELECT dp.iddetail_pengadaan, dp.idpengadaan, b.nama AS judul_buku,
       dp.harga_satuan, dp.jumlah, dp.sub_total
FROM detail_pengadaan dp
JOIN barang b ON b.idbarang = dp.idbarang;

-- 6. Penerimaan buku
CREATE OR REPLACE VIEW view_penerimaan AS
SELECT pn.idpenerimaan AS id_penerimaan,
       pn.created_at   AS tanggal_terima,
       pn.idpengadaan  AS id_pengadaan,
       u.username      AS penerima,
       CASE pn.status
            WHEN 'P' THEN 'Diproses'
            WHEN 'S' THEN 'Selesai'
            WHEN 'D' THEN 'Dibatalkan'
            ELSE pn.status
       END             AS status_penerimaan
FROM `penerimaan` pn
JOIN `user` u ON pn.iduser = u.iduser;

-- 7. Penjualan lengkap
CREATE OR REPLACE VIEW view_penjualan AS
SELECT pj.idpenjualan    AS id_penjualan,
       pj.created_at     AS tanggal,
       u.username        AS kasir,
       m.persen          AS margin_persen,
       pj.subtotal_nilai AS subtotal,
       pj.ppn            AS ppn,
       pj.total_nilai    AS total
FROM `penjualan` pj
JOIN `user` u ON pj.iduser = u.iduser
LEFT JOIN `margin_penjualan` m ON pj.idmargin_penjualan = m.idmargin_penjualan;

-- 8. Retur
CREATE OR REPLACE VIEW view_retur AS
SELECT r.idretur      AS id_retur,
       r.created_at   AS tanggal_retur,
       r.idpenerimaan AS id_penerimaan,
       u.username     AS petugas
FROM `retur` r
JOIN `user` u ON r.iduser = u.iduser;


-- 9.detail_retur
CREATE OR REPLACE VIEW view_detail_retur AS
SELECT dr.iddetail_retur AS id_detail,
       dr.idretur        AS id_retur,
       b.nama            AS judul_koleksi,
       dr.jumlah         AS jumlah_diretur,
       dr.alasan         AS alasan
FROM `detail_retur` dr
JOIN `detail_penerimaan` dpn ON dr.iddetail_penerimaan = dpn.iddetail_penerimaan
JOIN `barang` b              ON dpn.barang_idbarang   = b.idbarang;

-- 10. Kartu stok yang enak dibaca
CREATE OR REPLACE VIEW view_kartu_stok AS
SELECT ks.idkartu_stok AS id_kartu,
       ks.created_at   AS tanggal,
       ks.idbarang     AS id_koleksi,
       b.nama          AS judul_koleksi,
       CASE ks.jenis_transaksi
            WHEN 'M' THEN 'Penerimaan (Masuk)'
            WHEN 'J' THEN 'Penjualan (Keluar)'
            WHEN 'R' THEN 'Retur (Keluar)'
            ELSE ks.jenis_transaksi
       END             AS jenis,
       ks.idtransaksi  AS id_transaksi,
       ks.masuk        AS masuk,
       ks.keluar       AS keluar,
       ks.stock        AS stok_akhir
FROM `kartu_stok` ks
JOIN `barang` b ON ks.idbarang = b.idbarang;

SHOW FULL TABLES WHERE Table_type = 'VIEW';

-- -------------- VIEW -- --------------




-- -------------- FUNCTION -- --------------

-- stock barnag

DROP FUNCTION IF EXISTS fn_stock_barang;

DELIMITER $$
CREATE FUNCTION fn_stock_barang(p_idbarang INT)
RETURNS INT
READS SQL DATA
BEGIN
    DECLARE v_stock INT DEFAULT 0;

    SELECT stock INTO v_stock
    FROM kartu_stok
    WHERE idbarang = p_idbarang
    ORDER BY idkartu_stok DESC
    LIMIT 1;

    RETURN IFNULL(v_stock, 0);
END$$
DELIMITER ;

SELECT fn_stock_barang(1);



-- menghitung ppn

DROP FUNCTION IF EXISTS fn_hitung_ppn;

DELIMITER $$
CREATE FUNCTION fn_hitung_ppn(p_subtotal BIGINT)
RETURNS BIGINT
DETERMINISTIC
BEGIN
    RETURN ROUND(p_subtotal * 0.12);
END$$
DELIMITER ;

SELECT fn_hitung_ppn(60000) AS ppn;


-- harga jual barang

DROP FUNCTION IF EXISTS fn_harga_jual;

DELIMITER $$
CREATE FUNCTION fn_harga_jual(p_idbarang INT)
RETURNS BIGINT
READS SQL DATA
BEGIN
    DECLARE v_harga INT;     -- tanpa DEFAULT, awalnya NULL

    SELECT harga INTO v_harga FROM barang WHERE idbarang = p_idbarang;

    IF v_harga IS NULL THEN
        SIGNAL SQLSTATE '45000'
        SET MESSAGE_TEXT = 'Koleksi tidak ditemukan!';
    END IF;

    RETURN ROUND(v_harga + (v_harga * fn_margin_aktif() / 100));
END$$
DELIMITER ;

SELECT fn_harga_jual(45000); -- jawabanya harus koleksi tidak ditemukan, karena belum ada barang yang ditambahkan dengan harga 10000 ataupun 45000



-- -------------- FUNCTION -- --------------




-- -------------- STORE PROCEDURE -- --------------

-- read data vendor

DROP PROCEDURE IF EXISTS sp_vendor_read;

DELIMITER $$

CREATE PROCEDURE sp_vendor_read(IN p_id INT)
BEGIN
    SELECT
        id_sumber,
        nama_penerbit_donatur,
        kategori_sumber,
        status_kemitraan
    FROM view_vendor
    WHERE p_id IS NULL
       OR id_sumber = p_id
    ORDER BY id_sumber;
END$$

DELIMITER ;

CALL sp_vendor_read(NULL);


-- 

-- detail pengadaan
 DROP PROCEDURE IF EXISTS sp_detail_pengadaan_add;

DELIMITER $$

CREATE PROCEDURE sp_detail_pengadaan_add(
    IN p_harga_satuan INT,
    IN p_jumlah INT,
    IN p_idbarang INT,
    IN p_idpengadaan BIGINT
)
BEGIN
    DECLARE v_sub_total INT DEFAULT 0;
    DECLARE v_barang INT DEFAULT 0;
    DECLARE v_pengadaan INT DEFAULT 0;

    -- Validasi harga satuan
    IF p_harga_satuan IS NULL OR p_harga_satuan <= 0 THEN
        SIGNAL SQLSTATE '45000'
        SET MESSAGE_TEXT = 'Harga satuan harus lebih dari 0!';
    END IF;

    -- Validasi jumlah
    IF p_jumlah IS NULL OR p_jumlah <= 0 THEN
        SIGNAL SQLSTATE '45000'
        SET MESSAGE_TEXT = 'Jumlah barang harus lebih dari 0!';
    END IF;

    -- Validasi barang
    SELECT COUNT(*)
    INTO v_barang
    FROM barang
    WHERE idbarang = p_idbarang;

    IF v_barang = 0 THEN
        SIGNAL SQLSTATE '45000'
        SET MESSAGE_TEXT = 'Barang tidak ditemukan!';
    END IF;

    -- Validasi pengadaan
    SELECT COUNT(*)
    INTO v_pengadaan
    FROM pengadaan
    WHERE idpengadaan = p_idpengadaan;

    IF v_pengadaan = 0 THEN
        SIGNAL SQLSTATE '45000'
        SET MESSAGE_TEXT = 'Data pengadaan tidak ditemukan!';
    END IF;

    -- Hitung subtotal
    SET v_sub_total = p_harga_satuan * p_jumlah;

    -- Simpan detail pengadaan
    INSERT INTO detail_pengadaan (
        harga_satuan,
        jumlah,
        sub_total,
        idbarang,
        idpengadaan
    )
    VALUES (
        p_harga_satuan,
        p_jumlah,
        v_sub_total,
        p_idbarang,
        p_idpengadaan
    );

END$$

DELIMITER ;


DESCRIBE pengadaan;
SELECT * FROM barang;
SELECT * FROM user;
SELECT * FROM vendor;
INSERT INTO pengadaan (
    `timestamp`,
    user_iduser,
    status,
    vendor_idvendor,
    subtotal_nilai,
    ppn,
    total_nilai
)
VALUES (
    CURRENT_TIMESTAMP,
    1,
    '0',
    1,
    0,
    0,
    0
);
SELECT * FROM pengadaan;
CALL sp_detail_pengadaan_add(50000, 10, 1, 1001);
SELECT * FROM detail_pengadaan;




-- penjualan


DESCRIBE detail_penjualan;
DESCRIBE penjualan;

DROP PROCEDURE IF EXISTS sp_detail_penjualan_add;

DELIMITER $$

CREATE PROCEDURE sp_detail_penjualan_add(
    IN p_penjualan_idpenjualan INT,
    IN p_idbarang INT,
    IN p_jumlah INT
)
BEGIN
    DECLARE v_penjualan INT DEFAULT 0;
    DECLARE v_barang INT DEFAULT 0;
    DECLARE v_stok BIGINT DEFAULT 0;
    DECLARE v_harga_jual BIGINT DEFAULT 0;
    DECLARE v_subtotal BIGINT DEFAULT 0;

    -- Validasi jumlah
    IF p_jumlah IS NULL OR p_jumlah <= 0 THEN
        SIGNAL SQLSTATE '45000'
        SET MESSAGE_TEXT = 'Jumlah penjualan harus lebih dari 0!';
    END IF;

    -- Validasi transaksi penjualan
    SELECT COUNT(*)
    INTO v_penjualan
    FROM penjualan
    WHERE idpenjualan = p_penjualan_idpenjualan;

    IF v_penjualan = 0 THEN
        SIGNAL SQLSTATE '45000'
        SET MESSAGE_TEXT = 'Transaksi penjualan tidak ditemukan!';
    END IF;

    -- Validasi barang aktif
    SELECT COUNT(*)
    INTO v_barang
    FROM barang
    WHERE idbarang = p_idbarang
      AND status = '1';

    IF v_barang = 0 THEN
        SIGNAL SQLSTATE '45000'
        SET MESSAGE_TEXT = 'Barang tidak ditemukan atau tidak aktif!';
    END IF;

    -- Ambil stok barang
    SET v_stok = fn_stock_barang(p_idbarang);

    IF v_stok < p_jumlah THEN
        SIGNAL SQLSTATE '45000'
        SET MESSAGE_TEXT = 'Stok barang tidak mencukupi!';
    END IF;

    -- Ambil harga jual
    SET v_harga_jual = fn_harga_jual(p_idbarang);

    -- Hitung subtotal
    SET v_subtotal = v_harga_jual * p_jumlah;

    -- Validasi kapasitas kolom INT
    IF v_harga_jual > 2147483647
       OR v_subtotal > 2147483647 THEN
        SIGNAL SQLSTATE '45000'
        SET MESSAGE_TEXT = 'Harga atau subtotal melebihi batas INT!';
    END IF;

    -- Simpan detail penjualan
    INSERT INTO detail_penjualan (
        harga_satuan,
        jumlah,
        subtotal,
        penjualan_idpenjualan,
        idbarang
    )
    VALUES (
        v_harga_jual,
        p_jumlah,
        v_subtotal,
        p_penjualan_idpenjualan,
        p_idbarang
    );

END$$

DELIMITER ;

SELECT * FROM penjualan;
SELECT * FROM  detail_penjualan;
SELECT
    idbarang,
    nama,
    fn_stock_barang(idbarang) AS stok
FROM barang;
CALL sp_detail_penjualan_add(1, 1, 2);
SELECT * FROM kartu_stok;
DESCRIBE penerimaan;
DESCRIBE detail_penerimaan;


-- hitung penjualan --

DROP PROCEDURE IF EXISTS sp_hitung_total_penjualan;

DELIMITER $$

CREATE PROCEDURE sp_hitung_total_penjualan(
    IN p_idpenjualan INT
)
BEGIN
    DECLARE v_jumlah_transaksi INT DEFAULT 0;
    DECLARE v_subtotal BIGINT DEFAULT 0;
    DECLARE v_ppn BIGINT DEFAULT 0;
    DECLARE v_total BIGINT DEFAULT 0;

    SELECT COUNT(*)
    INTO v_jumlah_transaksi
    FROM penjualan
    WHERE idpenjualan = p_idpenjualan;

    IF v_jumlah_transaksi = 0 THEN
        SIGNAL SQLSTATE '45000'
        SET MESSAGE_TEXT = 'Transaksi penjualan tidak ditemukan!';
    END IF;

    SELECT IFNULL(SUM(subtotal), 0)
    INTO v_subtotal
    FROM detail_penjualan
    WHERE penjualan_idpenjualan = p_idpenjualan;

    SET v_ppn = fn_hitung_ppn(v_subtotal);
    SET v_total = v_subtotal + v_ppn;

    IF v_total > 2147483647 THEN
        SIGNAL SQLSTATE '45000'
        SET MESSAGE_TEXT = 'Total penjualan melebihi batas INT!';
    END IF;

    UPDATE penjualan
    SET
        subtotal_nilai = v_subtotal,
        ppn = v_ppn,
        total_nilai = v_total
    WHERE idpenjualan = p_idpenjualan;

END$$

DELIMITER ;

CALL sp_hitung_total_penjualan(1000);
SELECT
    idpenjualan,
    subtotal_nilai,
    ppn,
    total_nilai
FROM penjualan
WHERE idpenjualan = 1000;



USE lumina_library;

DROP PROCEDURE IF EXISTS sp_vendor_create;
DROP PROCEDURE IF EXISTS sp_vendor_update;

USE lumina_library;

DROP PROCEDURE IF EXISTS sp_vendor_create;

DELIMITER $$

CREATE PROCEDURE sp_vendor_create(
    IN p_nama  VARCHAR(100),
    IN p_badan CHAR(1)
)
BEGIN
    IF p_nama IS NULL OR TRIM(p_nama) = '' THEN
        SIGNAL SQLSTATE '45000'
        SET MESSAGE_TEXT = 'Nama vendor tidak boleh kosong!';
    END IF;

    IF p_badan NOT IN ('P', 'I', 'D', 'C') THEN
        SIGNAL SQLSTATE '45000'
        SET MESSAGE_TEXT = 'Kode badan hukum tidak valid!';
    END IF;

    -- status 'A' = aktif, sama dengan semua data vendor yang sudah ada
    INSERT INTO vendor (nama_vendor, badan_hukum, status)
    VALUES (TRIM(p_nama), p_badan, 'A');
END$$

DELIMITER ;



-- -------------- STORE PROCEDURE -- --------------





-- -------------- TRIGGER -- --------------


DROP TRIGGER IF EXISTS trg_detail_penerimaan_afins;

DELIMITER $$

CREATE TRIGGER trg_detail_penerimaan_afins
AFTER INSERT ON detail_penerimaan
FOR EACH ROW
BEGIN
    DECLARE v_stok_lama BIGINT DEFAULT 0;
    DECLARE v_stok_baru BIGINT DEFAULT 0;

    -- Ambil stok terakhir
    SET v_stok_lama = fn_stock_barang(NEW.barang_idbarang);

    -- Hitung stok terbaru
    SET v_stok_baru = v_stok_lama + NEW.jumlah_terima;

    -- Simpan kartu stok
    INSERT INTO kartu_stok (
        jenis_transaksi,
        masuk,
        keluar,
        stock,
        created_at,
        idtransaksi,
        idbarang
    )
    VALUES (
        'M',
        NEW.jumlah_terima,
        0,
        v_stok_baru,
        CURRENT_TIMESTAMP,
        NEW.idpenerimaan,
        NEW.barang_idbarang
    );

END$$

DELIMITER ;

INSERT INTO penerimaan (
    created_at,
    status,
    idpengadaan,
    iduser
)
VALUES (
    CURRENT_TIMESTAMP,
    '1',
    1001,
    1
);
SELECT * FROM penerimaan;
INSERT INTO detail_penerimaan (
    idpenerimaan,
    barang_idbarang,
    jumlah_terima,
    harga_satuan_terima,
    sub_total_terima
)
VALUES (
    1000,
    1,
    10,
    50000,
    500000
);

SELECT * FROM detail_penerimaan;
SELECT * FROM kartu_stok;
SELECT
    idbarang,
    nama,
    fn_stock_barang(idbarang) AS stock
FROM barang;
SELECT * FROM penjualan;
INSERT INTO penjualan (
    created_at,
    subtotal_nilai,
    ppn,
    total_nilai,
    iduser,
    idmargin_penjualan
)
VALUES (
    CURRENT_TIMESTAMP,
    0,
    0,
    0,
    1,
    1
);
CALL sp_detail_penjualan_add(1000, 1, 2);
SELECT * FROM detail_penjualan;



-- detail penjualan after insert --

DROP TRIGGER IF EXISTS trg_detail_penjualan_afins;

DELIMITER $$

CREATE TRIGGER trg_detail_penjualan_afins
AFTER INSERT ON detail_penjualan
FOR EACH ROW
BEGIN
    DECLARE v_stok_lama BIGINT DEFAULT 0;
    DECLARE v_stok_baru BIGINT DEFAULT 0;

    SET v_stok_lama = fn_stock_barang(NEW.idbarang);

    IF v_stok_lama < NEW.jumlah THEN
        SIGNAL SQLSTATE '45000'
        SET MESSAGE_TEXT = 'Stok barang tidak mencukupi!';
    END IF;

    SET v_stok_baru = v_stok_lama - NEW.jumlah;

    INSERT INTO kartu_stok (
        jenis_transaksi,
        masuk,
        keluar,
        stock,
        created_at,
        idtransaksi,
        idbarang
    )
    VALUES (
        'K',
        0,
        NEW.jumlah,
        v_stok_baru,
        CURRENT_TIMESTAMP,
        NEW.penjualan_idpenjualan,
        NEW.idbarang
    );
END$$

DELIMITER ;

INSERT INTO kartu_stok (
    jenis_transaksi,
    masuk,
    keluar,
    stock,
    created_at,
    idtransaksi,
    idbarang
)
VALUES (
    'K',
    0,
    2,
    8,
    CURRENT_TIMESTAMP,
    1000,
    1
);

SELECT
    idbarang,
    nama,
    fn_stock_barang(idbarang) AS stock
FROM barang
WHERE idbarang = 1;

CALL sp_detail_penjualan_add(1001, 1, 1);
CALL sp_detail_penjualan_add(1002, 1, 1);

INSERT INTO penjualan (
    created_at,
    subtotal_nilai,
    ppn,
    total_nilai,
    iduser,
    idmargin_penjualan
)
VALUES (
    CURRENT_TIMESTAMP,
    0,
    0,
    0,
    1,
    1
);

SELECT * FROM penjualan
ORDER BY idpenjualan DESC
LIMIT 1;

SELECT *
FROM kartu_stok
WHERE idbarang = 1
ORDER BY idkartu_stok DESC
LIMIT 5;

SELECT * FROM detail_penjualan
ORDER BY iddetail_penjualan DESC;

SELECT * FROM kartu_stok
ORDER BY idkartu_stok DESC;

SELECT
    dp.penjualan_idpenjualan,
    dp.idbarang,
    SUM(dp.jumlah) AS total_terjual,
    IFNULL(ks.total_keluar, 0) AS total_keluar,
    CASE
        WHEN SUM(dp.jumlah) = IFNULL(ks.total_keluar, 0)
        THEN 'SESUAI'
        ELSE 'TIDAK SESUAI'
    END AS status_pengecekan
FROM detail_penjualan dp
LEFT JOIN (
    SELECT
        idtransaksi,
        idbarang,
        SUM(keluar) AS total_keluar
    FROM kartu_stok
    WHERE jenis_transaksi = 'K'
    GROUP BY idtransaksi, idbarang
) ks
    ON ks.idtransaksi = dp.penjualan_idpenjualan
    AND ks.idbarang = dp.idbarang
GROUP BY
    dp.penjualan_idpenjualan,
    dp.idbarang,
    ks.total_keluar;

-- -------------- TRIGGER -- --------------

USE lumina_library;
SELECT ROUTINE_TYPE, ROUTINE_NAME
FROM information_schema.ROUTINES
WHERE ROUTINE_SCHEMA = 'lumina_library'
ORDER BY ROUTINE_TYPE, ROUTINE_NAME;

-- 1. Definisi view: dari sini kelihatan nama tabel asli
SHOW CREATE VIEW lumina_library.view_vendor;

-- 2. Pola SP yang sudah kamu tulis sendiri, supaya gaya SIGNAL-nya sama
SHOW CREATE PROCEDURE lumina_library.sp_barang_update;
SHOW CREATE PROCEDURE lumina_library.sp_barang_delete;

DESCRIBE lumina_library.vendor;

SELECT ROUTINE_DEFINITION
FROM information_schema.ROUTINES
WHERE ROUTINE_SCHEMA = 'lumina_library' AND ROUTINE_NAME = 'sp_barang_delete';

-- 1. Nilai status yang benar-benar dipakai di data
SELECT status, COUNT(*) FROM lumina_library.vendor GROUP BY status;

-- 2. Sisa definisi view (bagian CASE status dan WHERE)
SELECT SUBSTRING(VIEW_DEFINITION, 200)
FROM information_schema.VIEWS
WHERE TABLE_SCHEMA = 'lumina_library' AND TABLE_NAME = 'view_vendor';

-- 3. Sisa isi sp_barang_delete (bagian UPDATE-nya)
SELECT SUBSTRING(ROUTINE_DEFINITION, 200)
FROM information_schema.ROUTINES
WHERE ROUTINE_SCHEMA = 'lumina_library' AND ROUTINE_NAME = 'sp_barang_delete';

