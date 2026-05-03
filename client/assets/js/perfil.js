const token = localStorage.getItem("token");

if (!token) window.location.href = "index.html";

async function cargarPerfil() {
    try {
        const res = await fetch(`${API_URL}/perfil`, {
            headers: { "Authorization": `Bearer ${token}` }
        });

        if (res.status === 401 || res.status === 403) {
            localStorage.clear();
            window.location.href = "index.html";
            return;
        }

        const result = await res.json();
        const u = result.user;

        document.getElementById("nombreCompleto").textContent = `${u.name} ${u.lastname}`;
        document.getElementById("email").textContent = u.email;
        document.getElementById("rol").textContent = u.rol || "Usuario";
        document.getElementById("documento").textContent = u.document ? `${u.type_document}: ${u.document}` : "—";
        document.getElementById("telefono").textContent = u.phone || "—";
        document.getElementById("direccion").textContent = u.address || "—";
        document.getElementById("ubicacion").textContent = (u.ciudad && u.departamento) ? `${u.ciudad}, ${u.departamento}` : "—";
        document.getElementById("fechaNacimiento").textContent = u.born ? new Date(u.born).toLocaleDateString("es-CO") : "—";
        document.getElementById("miembroDesde").textContent = new Date(u.created_at).toLocaleDateString("es-CO");

        // Pre-llenar formulario
        document.getElementById("edit-type-document").value = u.type_document || "";
        document.getElementById("edit-document").value = u.document || "";
        document.getElementById("edit-born").value = u.born ? u.born.substring(0, 10) : "";
        document.getElementById("edit-phone").value = u.phone || "";
        document.getElementById("edit-address").value = u.address || "";
        document.getElementById("edit-departamento").value = u.departamento || "";
        document.getElementById("edit-ciudad").value = u.ciudad || "";

    } catch (err) {
        console.error("Error cargando perfil:", err);
    }
}

document.getElementById("formEditar").addEventListener("submit", async function (e) {
    e.preventDefault();
    const btn = this.querySelector("button[type=submit]");
    btn.disabled = true;
    btn.textContent = "Guardando...";

    const data = {
        type_document: document.getElementById("edit-type-document").value || null,
        document: document.getElementById("edit-document").value || null,
        born: document.getElementById("edit-born").value || null,
        phone: document.getElementById("edit-phone").value || null,
        address: document.getElementById("edit-address").value || null,
        departamento: document.getElementById("edit-departamento").value || null,
        ciudad: document.getElementById("edit-ciudad").value || null
    };

    try {
        const res = await fetch(`${API_URL}/perfil`, {
            method: "PUT",
            headers: {
                "Content-Type": "application/json",
                "Authorization": `Bearer ${token}`
            },
            body: JSON.stringify(data)
        });
        const result = await res.json();
        mostrarMensaje(result.message, res.ok ? "success" : "error");
        if (res.ok) cargarPerfil();
    } catch (err) {
        mostrarMensaje("Error al actualizar", "error");
    } finally {
        btn.disabled = false;
        btn.textContent = "Guardar cambios";
    }
});

document.getElementById("btnLogout").addEventListener("click", async function () {
    try {
        await fetch(`${API_URL}/logout`, {
            method: "POST",
            headers: { "Authorization": `Bearer ${token}` }
        });
    } catch (_) {}
    localStorage.clear();
    window.location.href = "index.html";
});

function mostrarMensaje(texto, tipo) {
    const msg = document.getElementById("mensaje");
    msg.textContent = texto;
    msg.className = "mensaje " + tipo;
    msg.style.display = "block";
    setTimeout(() => { msg.style.display = "none"; }, 3000);
}

cargarPerfil();