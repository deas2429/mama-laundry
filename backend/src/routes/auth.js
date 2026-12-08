
const express = require("express");
const router = express.Router();

const { buatToken } = require("../middleware/authAdmin");

router.post("/login", (req, res) => {
    const { username, password } = req.body;

    if (
        username !== process.env.ADMIN_USERNAME ||
        password !== process.env.ADMIN_PASSWORD
    ) {
        return res.status(401).json({
            message: "Username atau password salah."
        });
    }

    const token = buatToken(username);

    res.json({
        message: "Login berhasil.",
        token
    });
});

module.exports = router;
