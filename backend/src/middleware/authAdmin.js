
    const crypto = require("crypto");

    function buatToken(username) {
        const payload = Buffer.from(JSON.stringify({
            username,
            expires: Date.now() + 8 * 60 * 60 * 1000
        })).toString("base64url");

        const secret = process.env.ADMIN_SECRET;

        const signature = crypto
            .createHmac("sha256", secret)
            .update(payload)
            .digest("base64url");

        return `${payload}.${signature}`;
    }

    function authAdmin(req, res, next) {
        const header = req.headers.authorization;

        if (!header || !header.startsWith("Bearer ")) {
            return res.status(401).json({
                message: "Silakan login sebagai admin."
            });
        }

        const token = header.split(" ")[1];
        const bagian = token.split(".");

        if (bagian.length !== 2) {
            return res.status(401).json({
                message: "Token tidak valid."
            });
        }

        const [payload, signature] = bagian;

        const expected = crypto
            .createHmac("sha256", process.env.ADMIN_SECRET)
            .update(payload)
            .digest("base64url");

        const a = Buffer.from(signature);
        const b = Buffer.from(expected);

        if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
            return res.status(401).json({
                message: "Token tidak valid."
            });
        }

        try {
            const data = JSON.parse(
                Buffer.from(payload, "base64url").toString()
            );

            if (!data.username ||
                data.username !== process.env.ADMIN_USERNAME ||
                Date.now() > data.expires) {
                return res.status(401).json({
                    message: "Sesi login sudah berakhir."
                });
            }

            req.admin = data;
            next();

        } catch {
            return res.status(401).json({
                message: "Token tidak valid."
            });
        }
    }

    module.exports = {
        authAdmin,
        buatToken
    };
