require("dotenv").config();

const express = require("express");
const cors = require("cors");

const db = require("./config/database");
const pesananRoutes = require("./routes/pesanan");

const app = express();

app.use(cors());
app.use(express.json());

app.get("/", (req, res) => {
    res.send("API Laundry berhasil berjalan!");
});

app.get("/api/layanan", (req, res) => {
    db.query("SELECT * FROM layanan", (err, results) => {
        if (err) {
            return res.status(500).json({
                message: "Gagal mengambil data layanan."
            });
        }

        res.json(results);
    });
});

app.use("/api/pesanan", pesananRoutes);

const PORT = 5000;

app.listen(PORT, () => {
    console.log(`Server berjalan di http://localhost:${PORT}`);
});