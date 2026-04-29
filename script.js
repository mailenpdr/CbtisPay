window.addEventListener('load', () => {
    // 1. Lógica del Loader
    const loader = document.getElementById('loader');
    if (loader) {
        setTimeout(() => {
            loader.style.opacity = '0';
            setTimeout(() => {
                loader.style.display = 'none';
            }, 500);
        }, 500); 
    }

    // 2. Auto-rellenar IDs (Número de Control / Usuario)
    // Busca cualquier elemento que tenga "display-id" o "matricula" en su ID
    const displayID = document.querySelectorAll('[id*="display-id"], [id*="matricula"]');
    const idGuardado = localStorage.getItem('alumnoID');
    
    if (idGuardado && displayID.length > 0) {
        displayID.forEach(el => {
            if(el.tagName === 'SPAN' || el.tagName === 'P' || el.tagName === 'H2') {
                el.innerText = idGuardado;
            } else if (el.tagName === 'INPUT') {
                el.value = idGuardado;
            }
        });
    }
});

// 3. Inicio de Sesión (Redirección por Rol)
function login() {
    const rol = document.getElementById('rol').value;
    const user = document.getElementById('user').value;
    const pass = document.getElementById('pass').value;

    if (!rol || !user || !pass) {
        alert("Completa todos los campos.");
        return;
    }

    // Guardamos los datos localmente para simular la sesión
    localStorage.setItem('alumnoID', user);
    localStorage.setItem('rolUsuario', rol);

    // Redirección dinámica según el archivo correspondiente
    if(rol === 'alumno') window.location.href = "dashboard_alumno.html";
    else if(rol === 'padre') window.location.href = "dashboard_padre.html";
    else if(rol === 'tienda') window.location.href = "dashboard_tienda.html";
}

// 4. Navegación Inteligente (Botón Volver)
// Úsalo en el header de historial, perfil, etc. -> onclick="volverAlDashboard()"
function volverAlDashboard() {
    const rol = localStorage.getItem('rolUsuario');

    if (rol === 'alumno') {
        window.location.href = "dashboard_alumno.html";
    } else if (rol === 'padre') {
        window.location.href = "dashboard_padre.html";
    } else if (rol === 'tienda') {
        window.location.href = "dashboard_tienda.html";
    } else {
        window.location.href = "index.html";
    }
}

// 5. Funciones de Control
function mostrarQR() {
    const id = localStorage.getItem('alumnoID');
    if (!id) {
        alert("Error: No se encontró ID de usuario.");
        return;
    }
    alert("Generando código QR para el ID: " + id);
}

function confirmarBloqueo() {
    if (confirm("¿Estás seguro de que deseas bloquear esta cuenta? Por seguridad, el saldo no podrá utilizarse hasta ser desbloqueada en oficina.")) {
        alert("Cuenta bloqueada exitosamente.");
    }
}

let streamActual = null;

async function abrirCamara() {
    const video = document.getElementById('webcam');
    const container = document.getElementById('camera-container');

    try {
        // Pedir permiso al navegador para usar la cámara
        streamActual = await navigator.mediaDevices.getUserMedia({ 
            video: { facingMode: "environment" } // "environment" pide la cámara trasera en celulares
        });
        
        video.srcObject = streamActual;
        container.style.display = 'block'; // Mostrar el cuadro de video
        
    } catch (err) {
        console.error("Error al acceder a la cámara: ", err);
        alert("No se pudo abrir la cámara. Asegúrate de dar permisos o usar HTTPS.");
    }
}

function detenerCamara() {
    const container = document.getElementById('camera-container');
    if (streamActual) {
        streamActual.getTracks().forEach(track => track.stop()); // Apagar el hardware de la cámara
    }
    container.style.display = 'none';
}

function cerrarSesion() {
    // Limpiamos todo para que la siguiente persona no vea los datos
    localStorage.clear(); 
    window.location.href = "index.html";
}

function finalizarYRegresar() {
    window.location.assign("index.html");
}
// Función que usaría el alumno al confirmar su compra
function enviarPedidoTienda(nombreProd, nombreAlumno, matricula) {
    let pedidos = JSON.parse(localStorage.getItem('colaPedidos')) || [];
    
    const nuevoPedido = {
        producto: nombreProd,
        nombreAlumno: nombreAlumno,
        matricula: matricula,
        hora: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    pedidos.push(nuevoPedido);
    localStorage.setItem('colaPedidos', JSON.stringify(pedidos));
}
function generarQR() {
    if (total <= 0) return alert("El carrito está vacío");

    // Creamos un objeto con toda la información de la compra
    const compra = {
        idAlumno: localStorage.getItem('usuarioActivo') || "Desconocido",
        nombreAlumno: "Usuario Demo", // Aquí podrías jalar el nombre real
        tienda: tiendaActual,
        total: total,
        productos: carrito, // Enviamos la lista de productos
        fecha: new Date().toLocaleString(),
        token: Math.floor(Math.random() * 999999)
    };

    // Convertimos el objeto a una cadena de texto para el QR
    const dataString = JSON.stringify(compra);
    
    const qrImg = document.getElementById('qr-image');
    qrImg.src = `https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(dataString)}`;
    
    document.getElementById('qr-container').style.display = 'block';
    document.getElementById('btn-generar-qr').style.display = 'none';
}
window.onload = () => {
    const lista = document.getElementById('lista-historial');
    const historial = JSON.parse(localStorage.getItem('historialGlobal') || "[]");
    const miUsuario = localStorage.getItem('usuarioActivo');

    // Filtramos solo las compras de este alumno
    const misCompras = historial.filter(h => h.idAlumno === miUsuario);

    if (misCompras.length === 0) {
        lista.innerHTML = "<p>No tienes compras aún.</p>";
        return;
    }

    lista.innerHTML = misCompras.map(c => `
        <div class="card">
            <div style="display:flex; justify-content:space-between;">
                <strong>${c.tienda.toUpperCase()}</strong>
                <span style="color:var(--guinda)">-$${c.total.toFixed(2)}</span>
            </div>
            <small>${c.fecha}</small>
            <p style="font-size:0.8rem; color:gray;">${c.productos.map(p => p.nombre).join(', ')}</p>
        </div>
    `).join('');
};