
const express = require("express");
const router = express.Router();

const db = require("../config/database");
const { authAdmin } = require("../middleware/authAdmin");

// Semua endpoint di file ini wajib login admin
router.use(authAdmin);

// Mengambil semua pesanan
router.get("/pesanan", (req, res) => {
    const sql = `
        SELECT
            pesanan.id,
            pesanan.nama_pelanggan,
            pesanan.no_hp,
            pesanan.alamat,
            pesanan.berat,
            pesanan.total_harga,
            pesanan.status,
            pesanan.tanggal_pesan,
            layanan.nama_layanan
        FROM pesanan
        JOIN layanan ON pesanan.layanan_id = layanan.id
        ORDER BY pesanan.id DESC
    `;

    db.query(sql, (err, results) => {
        if (err) {
            return res.status(500).json({
                message: "Gagal mengambil data pesanan."
            });
        }

        res.json(results);
    });
});

// Mengubah status pesanan
router.put("/pesanan/:id", (req, res) => {
    const id = req.params.id;
    const { status } = req.body;

    const statusValid = [
        "Menunggu",
        "Diproses",
        "Selesai",
        "Diambil"
    ];

    if (!statusValid.includes(status)) {
        return res.status(400).json({
            message: "Status tidak valid."
        });
    }

    db.query(
        "UPDATE pesanan SET status = ? WHERE id = ?",
        [status, id],
        (err, result) => {
            if (err) {
                return res.status(500).json({
                    message: "Gagal mengubah status."
                });
            }

            if (result.affectedRows === 0) {
                return res.status(404).json({
                    message: "Pesanan tidak ditemukan."
                });
            }

            res.json({
                message: "Status berhasil diubah."
            });
        }
    );
});

module.exports = router;
