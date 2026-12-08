
const express = require("express");
const router = express.Router();
const db = require("../config/database");

// Menampilkan semua transaksi
router.get("/", (req, res) => {
    const sql = `
        SELECT 
            transaksi.id,
            transaksi.pesanan_id,
            transaksi.jumlah_bayar,
            transaksi.metode_bayar,
            transaksi.tanggal_bayar,
            pesanan.nama_pelanggan,
            pesanan.total_harga
        FROM transaksi
        JOIN pesanan ON transaksi.pesanan_id = pesanan.id
        ORDER BY transaksi.id DESC
    `;

    db.query(sql, (err, results) => {
        if (err) {
            return res.status(500).json({
                message: "Gagal mengambil data transaksi"
            });
        }

        res.json(results);
    });
});

// Mencatat pembayaran
router.post("/", (req, res) => {
    const { pesanan_id, jumlah_bayar, metode_bayar } = req.body;

    if (!pesanan_id || !jumlah_bayar || !metode_bayar) {
        return res.status(400).json({
            message: "Semua data pembayaran harus diisi"
        });
    }

    db.query(
        "SELECT id, total_harga FROM pesanan WHERE id = ?",
        [pesanan_id],
        (err, results) => {
            if (err) {
                return res.status(500).json({
                    message: "Gagal memeriksa pesanan"
                });
            }

            if (results.length === 0) {
                return res.status(404).json({
                    message: "Pesanan tidak ditemukan"
                });
            }

            const totalPesanan = results[0].total_harga;

            if (Number(jumlah_bayar) !== Number(totalPesanan)) {
                return res.status(400).json({
                    message: "Jumlah pembayaran harus sesuai total pesanan"
                });
            }

            const sql = `
                INSERT INTO transaksi
                (pesanan_id, jumlah_bayar, metode_bayar)
                VALUES (?, ?, ?)
            `;

            db.query(
                sql,
                [pesanan_id, jumlah_bayar, metode_bayar],
                (err, result) => {
                    if (err) {
                        return res.status(500).json({
                            message: "Gagal mencatat pembayaran"
                        });
                    }

                    res.status(201).json({
                        message: "Transaksi berhasil dicatat!",
                        id: result.insertId
                    });
                }
            );
        }
    );
});

module.exports = router;
