const mysql = require("mysql2");

const db = mysql.createConnection({
    host: "localhost",
    user: "root",
    password: "",
    database: "laundry_db"
});

db.connect((err) => {
    if (err) {
        console.error("Database gagal terhubung:", err.message);
        return;
    }

    console.log("Database berhasil terhubung!");
});

module.exports = db;