const express = require('express');
const cors = require('cors');
const path = require('path');

const app = express();

app.use(cors());
app.use(express.json());

// Servir archivos del cliente
app.use(express.static(path.join(__dirname, '../client')));

// Rutas de la API
app.use("/api", require("./routes/authRoutes"));

app.listen(3000, () => {
    console.log("Servidor corriendo en http://localhost:3000");
    console.log("Abre en el navegador: http://localhost:3000/index.html");
});
