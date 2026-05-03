// Toggle mostrar/ocultar contraseña
document.querySelector('.toggle-pass').addEventListener('click', function () {
    const input = document.querySelector('input[name="password"]');
    const svg = this.querySelector('svg');
    if (input.type === 'password') {
        input.type = 'text';
        svg.innerHTML = `
            <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94"/>
            <path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19"/>
            <line x1="1" y1="1" x2="23" y2="23"/>`;
    } else {
        input.type = 'password';
        svg.innerHTML = `
            <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/>
            <circle cx="12" cy="12" r="3"/>`;
    }
});

document.getElementById('formRegistro').addEventListener('submit', async function (e) {
    e.preventDefault();
    const form = e.target;
    const btn = form.querySelector('button[type=submit]');

    // Validación mínima de contraseña
    if (form.password.value.length < 6) {
        mostrarMensaje('La contraseña debe tener al menos 6 caracteres', 'error');
        return;
    }

    btn.disabled = true;
    btn.innerHTML = '<span class="spinner"></span> Creando cuenta...';

    const data = {
        nombre: form.nombre.value.trim(),
        lastname: form.lastname.value.trim(),
        email: form.email.value.trim(),
        password: form.password.value
    };

    try {
        const res = await fetch(`${API_URL}/register`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data)
        });
        const result = await res.json();

        if (res.ok) {
            mostrarMensaje('', 'success');
            // Mostrar mensaje especial de verificación
            const msg = document.getElementById('mensaje');
            msg.innerHTML = `
                <div class="verify-box">
                    <span class="verify-icon">📧</span>
                    <h2>¡Cuenta creada!</h2>
                    <p>Te enviamos un correo a <strong>${data.email}</strong>.<br>
                    Revisa tu bandeja y haz clic en el enlace para verificar tu cuenta antes de iniciar sesión.</p>
                </div>`;
            msg.className = 'mensaje success';
            form.style.display = 'none';
        } else {
            mostrarMensaje(result.message || 'Error al registrar', 'error');
            btn.disabled = false;
            btn.textContent = 'Crear cuenta';
        }
    } catch (err) {
        mostrarMensaje('Error de conexión con el servidor', 'error');
        btn.disabled = false;
        btn.textContent = 'Crear cuenta';
    }
});

function mostrarMensaje(texto, tipo) {
    const msg = document.getElementById('mensaje');
    msg.textContent = texto;
    msg.className = 'mensaje ' + tipo;
}
