const jwt = require("jsonwebtoken");
const JWT_SECRET = process.env.JWT_SECRET || "clave_secreta_dev";

// Guarda tokens invalidados en memoria (en producción usar Redis)
const tokenBlacklist = new Set();

exports.addToBlacklist = (token) => tokenBlacklist.add(token);

exports.verifyToken = (req, res, next) => {
    const authHeader = req.headers["authorization"];
    const token = authHeader && authHeader.split(" ")[1]; // Bearer <token>

    if (!token) {
        return res.status(401).json({ message: "Acceso denegado: token requerido" });
    }

    if (tokenBlacklist.has(token)) {
        return res.status(401).json({ message: "Sesión cerrada, inicia sesión de nuevo" });
    }

    try {
        const decoded = jwt.verify(token, JWT_SECRET);
        req.user = decoded;
        req.token = token;
        next();
    } catch (error) {
        return res.status(403).json({ message: "Token inválido o expirado" });
    }
};
