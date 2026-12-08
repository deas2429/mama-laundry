const express = require("express");
const router = express.Router();
const db = require("../config/database");

// Membuat pesanan
router.post("/", (req, res) => {
    const {
        nama_pelanggan,
        no_hp,
        alamat,
        layanan_id,
        berat
    } = req.body;

    if (!nama_pelanggan || !no_hp || !alamat || !layanan_id || !berat) {
        return res.status(400).json({
            message: "Semua data pemesanan harus diisi."
        });
    }

    if (Number(berat) <= 0 || !Number.isFinite(Number(berat))) {
        return res.status(400).json({
            message: "Berat laundry harus lebih dari 0."
        });
    }

    db.query(
        "SELECT harga FROM layanan WHERE id = ?",
        [layanan_id],
        (err, hasil) => {
            if (err) {
                return res.status(500).json({
                    message: "Gagal memeriksa layanan."
                });
            }

            if (hasil.length === 0) {
                return res.status(404).json({
                    message: "Layanan tidak ditemukan."
                });
            }

            const total_harga = Number(hasil[0].harga) * Number(berat);

            const sql = `
                INSERT INTO pesanan
                (nama_pelanggan, no_hp, alamat, layanan_id, berat, total_harga)
                VALUES (?, ?, ?, ?, ?, ?)
            `;

            db.query(
                sql,
                [
                    nama_pelanggan,
                    no_hp,
                    alamat,
                    layanan_id,
                    berat,
                    total_harga
                ],
                (err, result) => {
                    if (err) {
                        return res.status(500).json({
                            message: "Pesanan gagal dibuat."
                        });
                    }

                    res.status(201).json({
                        message: "Pesanan berhasil dibuat!",
                        id: result.insertId,
                        total_harga
                    });
                }
            );
        }
    );
});

// Mengecek status pesanan
router.get("/cek-status", (req, res) => {
    const { id, no_hp } = req.query;

    if (!id || !no_hp) {
        return res.status(400).json({
            message: "Nomor pesanan dan nomor HP harus diisi."
        });
    }

    const sql = `
        SELECT
            pesanan.id,
            pesanan.nama_pelanggan,
            pesanan.no_hp,
            pesanan.berat,
            pesanan.total_harga,
            pesanan.status,
            layanan.nama_layanan
        FROM pesanan
        JOIN layanan ON pesanan.layanan_id = layanan.id
        WHERE pesanan.id = ? AND pesanan.no_hp = ?
        LIMIT 1
    `;

    db.query(sql, [id, no_hp], (err, results) => {
        if (err) {
            return res.status(500).json({
                message: "Gagal mengecek status pesanan."
            });
        }

        if (results.length === 0) {
            return res.status(404).json({
                message: "Pesanan tidak ditemukan. Periksa nomor pesanan dan nomor HP."
            });
        }

        res.json(results[0]);
    });
});

module.exports = router;