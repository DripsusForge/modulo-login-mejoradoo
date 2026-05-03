const pool = require("../db");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const { v4: uuidv4 } = require("uuid");
const nodemailer = require("nodemailer");
const { addToBlacklist } = require("../middleware/authMiddleware");

const JWT_SECRET = process.env.JWT_SECRET || "clave_secreta_dev";
const SALT_ROUNDS = 12;

// ── NODEMAILER ──────────────────────────────────────────────────────────
// Configura con tus credenciales de Gmail.
// Para Gmail necesitas una "contraseña de aplicación" (App Password):
// Google Account → Seguridad → Verificación en 2 pasos → Contraseñas de aplicación
const transporter = nodemailer.createTransport({
    service: "gmail",
    auth: {
        user: process.env.EMAIL_USER || "dylanjulio63@gmail.com",
        pass: process.env.EMAIL_PASS || "lrrb dyzt flnc cajn"
    }
});

// ── REGISTRO ────────────────────────────────────────────────────────────
exports.register = async (req, res) => {
    const { nombre, lastname, email, password } = req.body;

    if (!nombre || !lastname || !email || !password) {
        return res.status(400).json({ message: "Todos los campos son obligatorios" });
    }

    if (password.length < 6) {
        return res.status(400).json({ message: "La contraseña debe tener al menos 6 caracteres" });
    }

    try {
        const userExist = await pool.query("SELECT id FROM users WHERE email = $1", [email]);
        if (userExist.rows.length > 0) {
            return res.status(409).json({ message: "Este correo ya está registrado" });
        }

        const hashedPassword = await bcrypt.hash(password, SALT_ROUNDS);
        const id = uuidv4();

        await pool.query(
            `INSERT INTO users 
            (id, name, lastname, email, password, active)
            VALUES ($1,$2,$3,$4,$5,$6)`,
            [id, nombre, lastname, email, hashedPassword, false]
        );

        // Enviar correo de verificación
        const verifyLink = `http://localhost:3000/api/verify?id=${id}`;

        await transporter.sendMail({
            from: '"Tu App" <noreply@tuapp.com>',
            to: email,
            subject: "✅ Verifica tu cuenta",
            html: `
            <!DOCTYPE html>
            <html>
            <head>
              <meta charset="UTF-8">
              <style>
                body { font-family: 'Segoe UI', Arial, sans-serif; background: #0d0f14; margin: 0; padding: 40px 20px; }
                .card { background: #161921; border: 1px solid #2a2e3f; border-radius: 14px; max-width: 480px; margin: 0 auto; padding: 40px 36px; }
                .logo { width: 44px; height: 44px; background: #4f8ef7; border-radius: 12px; margin: 0 auto 20px; display: flex; align-items: center; justify-content: center; }
                h1 { color: #e8eaf0; font-size: 1.4rem; text-align: center; margin: 0 0 8px; }
                p { color: #6b7280; font-size: 0.9rem; text-align: center; line-height: 1.6; margin: 0 0 24px; }
                .nombre { color: #4f8ef7; font-weight: 600; }
                .btn { display: block; background: #4f8ef7; color: white; text-decoration: none; padding: 13px 28px; border-radius: 9px; font-weight: 600; font-size: 0.95rem; text-align: center; margin: 0 auto; max-width: 220px; }
                .footer { color: #4b5563; font-size: 0.78rem; text-align: center; margin-top: 28px; }
              </style>
            </head>
            <body>
              <div class="card">
                <h1>¡Hola, <span class="nombre">${nombre}</span>! 👋</h1>
                <p>Gracias por registrarte. Haz clic en el botón de abajo para verificar tu correo y activar tu cuenta.</p>
                <a href="${verifyLink}" class="btn">Verificar mi cuenta</a>
                <p class="footer">Si no creaste esta cuenta, puedes ignorar este mensaje.</p>
              </div>
            </body>
            </html>
            `
        });

        res.status(201).json({
            message: "Cuenta creada. Revisa tu correo para verificar tu cuenta 📧"
        });

    } catch (error) {
        console.error("Error en register:", error);
        // Si el email falla, igual devolvemos éxito (la cuenta se creó)
        if (error.code === 'EAUTH' || error.responseCode >= 500) {
            return res.status(201).json({
                message: "Cuenta creada. Configura el email en server para activar verificación 📧"
            });
        }
        res.status(500).json({ message: "Error en el servidor" });
    }
};

// ── VERIFICAR EMAIL ──────────────────────────────────────────────────────
exports.verifyEmail = async (req, res) => {
    const { id } = req.query;
    if (!id) return res.status(400).send("ID requerido");

    try {
        const result = await pool.query(
            "UPDATE users SET active = true WHERE id = $1 RETURNING name",
            [id]
        );

        if (result.rowCount === 0) return res.status(404).send("Usuario no encontrado");

        res.send(`
            <!DOCTYPE html>
            <html lang="es">
            <head>
              <meta charset="UTF-8">
              <title>Cuenta verificada</title>
              <style>
                body { font-family: 'Segoe UI', Arial, sans-serif; background: #0d0f14; display: flex; align-items: center; justify-content: center; min-height: 100vh; margin: 0; }
                .card { background: #161921; border: 1px solid #2a2e3f; border-radius: 14px; padding: 48px 40px; text-align: center; max-width: 400px; }
                .icon { font-size: 3rem; margin-bottom: 16px; }
                h2 { color: #e8eaf0; font-size: 1.3rem; margin-bottom: 10px; }
                p { color: #6b7280; font-size: 0.9rem; line-height: 1.6; margin-bottom: 24px; }
                a { display: inline-block; background: #4f8ef7; color: white; text-decoration: none; padding: 11px 24px; border-radius: 9px; font-weight: 600; font-size: 0.9rem; }
              </style>
            </head>
            <body>
              <div class="card">
                <div class="icon">✅</div>
                <h2>¡Listo, ${result.rows[0].name}!</h2>
                <p>Tu cuenta ha sido verificada correctamente. Ya puedes iniciar sesión.</p>
                <a href="http://localhost:3000/index.html">Iniciar sesión</a>
              </div>
            </body>
            </html>
        `);
    } catch (error) {
        console.error("Error en verifyEmail:", error);
        res.status(500).send("Error al verificar");
    }
};

// ── LOGIN ────────────────────────────────────────────────────────────────
exports.login = async (req, res) => {
    const { email, password } = req.body;

    if (!email || !password) {
        return res.status(400).json({ message: "Correo y contraseña son obligatorios" });
    }

    try {
        const result = await pool.query("SELECT * FROM users WHERE email = $1", [email]);

        if (result.rows.length === 0) {
            return res.status(401).json({ message: "Correo o contraseña incorrectos" });
        }

        const user = result.rows[0];

        if (!user.active) {
            return res.status(403).json({
                message: "Debes verificar tu correo antes de iniciar sesión 📧"
            });
        }

        const passwordMatch = await bcrypt.compare(password, user.password);
        if (!passwordMatch) {
            return res.status(401).json({ message: "Correo o contraseña incorrectos" });
        }

        const token = jwt.sign(
            { id: user.id, email: user.email, name: user.name, rol: user.rol },
            JWT_SECRET,
            { expiresIn: "8h" }
        );

        res.json({
            message: "Sesión iniciada correctamente",
            token,
            user: {
                id: user.id,
                name: user.name,
                lastname: user.lastname,
                email: user.email,
                rol: user.rol
            }
        });

    } catch (error) {
        console.error("Error en login:", error);
        res.status(500).json({ message: "Error en el servidor" });
    }
};

// ── LOGOUT ──────────────────────────────────────────────────────────────
exports.logout = (req, res) => {
    addToBlacklist(req.token);
    res.json({ message: "Sesión cerrada correctamente" });
};

// ── VER PERFIL ───────────────────────────────────────────────────────────
exports.getProfile = async (req, res) => {
    try {
        const result = await pool.query(
            `SELECT id, name, lastname, email, document, type_document,
             phone, address, age, departamento, ciudad, sexo, born, rol, created_at
             FROM users WHERE id = $1`,
            [req.user.id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({ message: "Usuario no encontrado" });
        }

        res.json({ user: result.rows[0] });

    } catch (error) {
        console.error("Error en getProfile:", error);
        res.status(500).json({ message: "Error en el servidor" });
    }
};

// ── ACTUALIZAR PERFIL ─────────────────────────────────────────────────────
exports.updateProfile = async (req, res) => {
    const { phone, address, departamento, ciudad, document, type_document, born } = req.body;

    try {
        const result = await pool.query(
            `UPDATE users SET 
                phone = COALESCE($1, phone),
                address = COALESCE($2, address),
                departamento = COALESCE($3, departamento),
                ciudad = COALESCE($4, ciudad),
                document = COALESCE($5, document),
                type_document = COALESCE($6::document_type_enum, type_document),
                born = COALESCE($7, born),
                updated_at = CURRENT_TIMESTAMP
             WHERE id = $8
             RETURNING id, name, lastname, email, phone, address, departamento, ciudad, document, type_document, born`,
            [phone || null, address || null, departamento || null, ciudad || null,
             document || null, type_document || null, born || null, req.user.id]
        );

        res.json({ message: "Perfil actualizado", user: result.rows[0] });

    } catch (error) {
        console.error("Error en updateProfile:", error);
        res.status(500).json({ message: "Error en el servidor" });
    }
};

// ── FORGOT PASSWORD ───────────────────────────────────────────────────────
exports.forgotPassword = async (req, res) => {
    const { email } = req.body;
    if (!email) return res.status(400).json({ message: "El correo es obligatorio" });

    try {
        const result = await pool.query("SELECT id, name FROM users WHERE email = $1", [email]);

        // Siempre responder igual para no revelar si el correo existe
        if (result.rows.length === 0) {
            return res.json({ message: "Si ese correo está registrado, recibirás un enlace 📧" });
        }

        const user = result.rows[0];
        const resetToken = jwt.sign({ id: user.id }, JWT_SECRET + "_reset", { expiresIn: "1h" });
        const resetLink = `http://localhost:3000/nueva-password.html?token=${resetToken}`;

        await transporter.sendMail({
            from: '"Tu App" <noreply@tuapp.com>',
            to: email,
            subject: "🔑 Restablecer contraseña",
            html: `
            <!DOCTYPE html>
            <html>
            <head>
              <meta charset="UTF-8">
              <style>
                body { font-family: 'Segoe UI', Arial, sans-serif; background: #0d0f14; margin: 0; padding: 40px 20px; }
                .card { background: #161921; border: 1px solid #2a2e3f; border-radius: 14px; max-width: 480px; margin: 0 auto; padding: 40px 36px; }
                h1 { color: #e8eaf0; font-size: 1.4rem; text-align: center; margin: 0 0 8px; }
                p { color: #6b7280; font-size: 0.9rem; text-align: center; line-height: 1.6; margin: 0 0 24px; }
                .nombre { color: #4f8ef7; font-weight: 600; }
                .btn { display: block; background: #4f8ef7; color: white; text-decoration: none; padding: 13px 28px; border-radius: 9px; font-weight: 600; font-size: 0.95rem; text-align: center; margin: 0 auto; max-width: 240px; }
                .footer { color: #4b5563; font-size: 0.78rem; text-align: center; margin-top: 28px; }
              </style>
            </head>
            <body>
              <div class="card">
                <h1>Hola, <span class="nombre">${user.name}</span> 🔑</h1>
                <p>Recibimos una solicitud para restablecer tu contraseña. El enlace expira en 1 hora.</p>
                <a href="${resetLink}" class="btn">Restablecer contraseña</a>
                <p class="footer">Si no solicitaste esto, puedes ignorar este mensaje.</p>
              </div>
            </body>
            </html>
            `
        });

        res.json({ message: "Si ese correo está registrado, recibirás un enlace 📧" });

    } catch (error) {
        console.error("Error en forgotPassword:", error);
        res.status(500).json({ message: "Error en el servidor" });
    }
};

// ── RESET PASSWORD ────────────────────────────────────────────────────────
exports.resetPassword = async (req, res) => {
    const { token, password } = req.body;

    if (!token || !password) {
        return res.status(400).json({ message: "Token y contraseña son obligatorios" });
    }

    if (password.length < 6) {
        return res.status(400).json({ message: "La contraseña debe tener al menos 6 caracteres" });
    }

    try {
        const decoded = jwt.verify(token, JWT_SECRET + "_reset");
        const hashedPassword = await bcrypt.hash(password, SALT_ROUNDS);

        const result = await pool.query(
            "UPDATE users SET password = $1, updated_at = CURRENT_TIMESTAMP WHERE id = $2 RETURNING name",
            [hashedPassword, decoded.id]
        );

        if (result.rowCount === 0) {
            return res.status(404).json({ message: "Usuario no encontrado" });
        }

        res.json({ message: "✅ Contraseña actualizada correctamente. Ya puedes iniciar sesión." });

    } catch (error) {
        if (error.name === "TokenExpiredError") {
            return res.status(401).json({ message: "El enlace ha expirado. Solicita uno nuevo." });
        }
        if (error.name === "JsonWebTokenError") {
            return res.status(401).json({ message: "Enlace inválido" });
        }
        console.error("Error en resetPassword:", error);
        res.status(500).json({ message: "Error en el servidor" });
    }
};