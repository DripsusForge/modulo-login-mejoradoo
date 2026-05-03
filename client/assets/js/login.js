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

document.getElementById('formLogin').addEventListener('submit', async function (e) {
    e.preventDefault();
    const form = e.target;
    const btn = form.querySelector('button[type=submit]');
    btn.disabled = true;
    btn.innerHTML = '<span class="spinner"></span> Entrando...';

    const data = {
        email: form.email.value.trim(),
        password: form.password.value
    };

    try {
        const res = await fetch(`${API_URL}/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data)
        });
        const result = await res.json();

        if (res.ok) {
            localStorage.setItem('token', result.token);
            localStorage.setItem('user', JSON.stringify(result.user));
            mostrarMensaje('✓ Sesión iniciada. Redirigiendo...', 'success');
            setTimeout(() => window.location.href = 'perfil.html', 800);
        } else {
            mostrarMensaje(result.message || 'Credenciales incorrectas', 'error');
            btn.disabled = false;
            btn.textContent = 'Entrar';
        }
    } catch (err) {
        mostrarMensaje('Error de conexión con el servidor', 'error');
        btn.disabled = false;
        btn.textContent = 'Entrar';
    }
});

function mostrarMensaje(texto, tipo) {
    const msg = document.getElementById('mensaje');
    msg.textContent = texto;
    msg.className = 'mensaje ' + tipo;
}
