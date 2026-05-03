# Módulo Login

## Características
- ✅ Registro con hash de contraseña (bcrypt, salt 12)
- ✅ Verificación de cuenta por correo
- ✅ Login con JWT (expira en 8h)
- ✅ Logout (blacklist del token)
- ✅ Perfil de usuario (ver y editar)
- ✅ Rutas protegidas por middleware

## Estructura
```
client/
  index.html        → Login
  registro.html     → Registro
  perfil.html       → Perfil (protegida)
  assets/
    js/
      constantes.js → URL base de la API
      login.js      → Lógica del login
      registro.js   → Lógica del registro
      perfil.js     → Lógica del perfil + logout
    css/
      style.css

server/
  server.js
  db.js
  middleware/
    authMiddleware.js   → verifyToken + blacklist
  controllers/
    authController.js   → register, login, logout, getProfile, updateProfile
  routes/
    authRoutes.js
  database.sql
```

## Endpoints

| Método | Ruta            | Auth | Descripción           |
|--------|-----------------|------|-----------------------|
| POST   | /api/register   | No   | Registro de usuario   |
| POST   | /api/login      | No   | Login → devuelve JWT  |
| GET    | /api/verify     | No   | Verificar email       |
| POST   | /api/logout     | Sí   | Invalidar token       |
| GET    | /api/perfil     | Sí   | Ver perfil            |
| PUT    | /api/perfil     | Sí   | Editar perfil         |

## Instalación
```bash
cd server
npm install
node server.js
```
