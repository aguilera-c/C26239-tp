let carrito = JSON.parse(localStorage.getItem('carritoPatitas')) || [];
const contenedorProductos = document.getElementById('contenedor-productos');
const listaCarrito = document.getElementById('lista-carrito');
const contadorCarrito = document.getElementById('contador-carrito');
const totalCarrito = document.getElementById('total-carrito');
const btnVaciar = document.getElementById('btn-vaciar');

const productosRespaldo = [
    {
        id: 101,
        title: "Bolsa de Alimento Balanceado (3kg)",
        description: "Donación directa de alimento nutritivo para nuestros perros y gatos rescatados.",
        price: 8500,
        thumbnail: "alimento.jpg"
    },
    {
        id: 102,
        title: "Collar y Correa Solidaria",
        description: "Set reforzado con chapa identificatoria. Tu compra financia vacunas del refugio.",
        price: 4500,
        thumbnail: "collar.jpg"
    },
    {
        id: 103,
        title: "Cama Acolchada Suave",
        description: "Ideal para el descanso de mascotas mayores como Catalina o Nerón.",
        price: 12000,
        thumbnail: "cama.jpg"
    },
    {
        id: 104,
        title: "Kit de Pipeta y Antiparasitario",
        description: "Aporte veterinario mensual para mantener sanos a todos nuestros rescatados.",
        price: 3800,
        thumbnail: "pipeta.jpg"
    },
    {
        id: 105,
        title: "Rascador y Juguete Felino",
        description: "Diversión asegurada para gatitos mientras colaborás con el mantenimiento del hogar.",
        price: 6200,
        thumbnail: "rascador.jpg"
    },
    {
        id: 106,
        title: "Taza Oficial Patitas a Salvo",
        description: "Taza de cerámica edición Marlon. El 100% se destina a cirugías y castraciones.",
        price: 5000,
        thumbnail: "taza.jpg"
    }
];

async function cargarProductos() {
    try {
        const respuesta = await fetch('https://dummyjson.com');
        if (!respuesta.ok) throw new Error('Error en la respuesta');
        const datos = await respuesta.json();
        renderizarProductos(datos.products);
    } catch (error) {
        renderizarProductos(productosRespaldo);
    }
}

function renderizarProductos(productos) {
    contenedorProductos.innerHTML = '';
    productos.forEach(producto => {
        const card = document.createElement('article');
        card.className = 'producto-card';
        card.innerHTML = `
            <img src="${producto.thumbnail}" alt="${producto.title}" style="object-fit: cover;">
            <h3>${producto.title}</h3>
            <p>${producto.description.slice(0, 80)}...</p>
            <p class="producto-precio">$${producto.price}</p>
            <button class="btn-submit" onclick="agregarAlCarrito(${producto.id}, '${producto.title.replace(/'/g, "")}', ${producto.price})" aria-label="Agregar ${producto.title} al carrito">
                Agregar al carrito
            </button>
        `;
        contenedorProductos.appendChild(card);
    });
}

function agregarAlCarrito(id, titulo, precio) {
    const itemExistente = carrito.find(item => item.id === id);
    if (itemExistente) {
        itemExistente.cantidad++;
    } else {
        carrito.push({ id, titulo, precio, cantidad: 1 });
    }
    guardarYActualizar();
}

function cambiarCantidad(id, delta) {
    const item = carrito.find(item => item.id === id);
    if (!item) return;

    item.cantidad += delta;
    if (item.cantidad <= 0) {
        eliminarProducto(id);
    } else {
        guardarYActualizar();
    }
}

function eliminarProducto(id) {
    carrito = carrito.filter(item => item.id !== id);
    guardarYActualizar();
}

btnVaciar.addEventListener('click', () => {
    carrito = [];
    guardarYActualizar();
});

function guardarYActualizar() {
    localStorage.setItem('carritoPatitas', JSON.stringify(carrito));
    renderizarCarrito();
}

function renderizarCarrito() {
    listaCarrito.innerHTML = '';
    let total = 0;
    let cantidadTotal = 0;

    if (carrito.length === 0) {
        listaCarrito.innerHTML = '<p>Tu carrito está vacío.</p>';
    } else {
        carrito.forEach(item => {
            total += item.precio * item.cantidad;
            cantidadTotal += item.cantidad;

            const fila = document.createElement('div');
            fila.className = 'item-carrito';
            fila.innerHTML = `
                <div>
                    <strong>${item.titulo}</strong>
                    <p>$${item.precio} c/u</p>
                </div>
                <div class="controles-cantidad">
                    <button class="btn-cant" onclick="cambiarCantidad(${item.id}, -1)" aria-label="Restar una unidad de ${item.titulo}">-</button>
                    <span>${item.cantidad}</span>
                    <button class="btn-cant" onclick="cambiarCantidad(${item.id}, 1)" aria-label="Sumar una unidad de ${item.titulo}">+</button>
                    <button class="btn-eliminar" onclick="eliminarProducto(${item.id})" aria-label="Eliminar ${item.titulo} del carrito">Eliminar</button>
                </div>
            `;
            listaCarrito.appendChild(fila);
        });
    }

    contadorCarrito.textContent = cantidadTotal;
    totalCarrito.textContent = total.toFixed(2);
}

const formContacto = document.getElementById('form-contacto');
const mensajeFormulario = document.getElementById('mensaje-formulario');

formContacto.addEventListener('submit', async function (e) {
    e.preventDefault();

    const nombre = document.getElementById('nombre').value.trim();
    const email = document.getElementById('email').value.trim();
    const mensaje = document.getElementById('mensaje').value.trim();

    if (nombre.length < 3) {
        mostrarMensaje('Por favor, ingresá un nombre válido (mínimo 3 caracteres).', 'red');
        return;
    }

    if (!email.includes('@') || !email.includes('.')) {
        mostrarMensaje('Por favor, ingresá un correo electrónico válido.', 'red');
        return;
    }

    if (mensaje.length < 10) {
        mostrarMensaje('Contanos un poco más en el mensaje (mínimo 10 caracteres).', 'red');
        return;
    }

    try {
        const respuesta = await fetch(formContacto.action, {
            method: 'POST',
            body: new FormData(formContacto),
            headers: { 'Accept': 'application/json' }
        });

        if (respuesta.ok) {
            mostrarMensaje('¡Gracias por tu mensaje! Nos pondremos en contacto pronto.', 'green');
            formContacto.reset();
        } else {
            mostrarMensaje('Hubo un problema al enviar el formulario. Revisá tu enlace de Formspree.', 'red');
        }
    } catch (error) {
        mostrarMensaje('Error de conexión al enviar el formulario.', 'red');
    }
});

function mostrarMensaje(texto, color) {
    mensajeFormulario.textContent = texto;
    mensajeFormulario.style.color = color;
}

cargarProductos();
renderizarCarrito();
