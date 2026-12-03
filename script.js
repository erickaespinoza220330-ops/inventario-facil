
const formulario = document.getElementById("formProducto");
const tabla = document.getElementById("tablaProductos");
const buscador = document.getElementById("buscador");

// ======================================
// CREAR FILA DE PRODUCTO
// ======================================
function actualizarColorStock(celda, stock) {
    celda.classList.remove(
        "stock-sin",
        "stock-bajo",
        "stock-moderado",
        "stock-suficiente"
    );

    if (stock <= 0) {
        celda.classList.add("stock-sin");
    } else if (stock <= 5) {
        celda.classList.add("stock-bajo");
    } else if (stock <= 10) {
        celda.classList.add("stock-moderado");
    } else {
        celda.classList.add("stock-suficiente");
    }
}

function crearFila(producto) {
    const fila = document.createElement("tr");

    const datos = [
        producto.codigo,
        producto.nombre,
        producto.precio,
        producto.stock
    ];

   datos.forEach(function(dato, indice) {
    const celda = document.createElement("td");
    celda.textContent = dato;

    if (indice === 3) {
        actualizarColorStock(celda, Number(dato));
    }

    fila.appendChild(celda);
});

    const celdaAcciones = document.createElement("td");

    // BOTON ENTRADA
    const botonEntrada = document.createElement("button");
    botonEntrada.textContent = "Entrada";
    botonEntrada.className = "btn-entrada";

    botonEntrada.addEventListener("click", function() {
        const cantidad = Number(
            prompt("¿Cuántas unidades ingresaron?")
        );

        if (!Number.isInteger(cantidad) || cantidad <= 0) {
            alert("Ingresa una cantidad válida.");
            return;
        }

        const stockActual = Number(fila.cells[3].textContent);
        const nuevoStock = stockActual + cantidad;

        fila.cells[3].textContent = nuevoStock;
        actualizarColorStock(fila.cells[3], nuevoStock);

        registrarMovimiento(
            producto,
            "Entrada",
            cantidad,
            nuevoStock
        );

        guardarProductos();
        actualizarResumen();

        alert("Entrada registrada correctamente.");
    });

    // BOTON SALIDA
    const botonSalida = document.createElement("button");
    botonSalida.textContent = "Salida";
    botonSalida.className = "btn-salida";

    botonSalida.addEventListener("click", function() {
        const cantidad = Number(
            prompt("¿Cuántas unidades salieron?")
        );

        if (!Number.isInteger(cantidad) || cantidad <= 0) {
            alert("Ingresa una cantidad válida.");
            return;
        }

        const stockActual = Number(fila.cells[3].textContent);

        if (cantidad > stockActual) {
            alert("No hay suficiente stock disponible.");
            return;
        }

        const nuevoStock = stockActual - cantidad;

        fila.cells[3].textContent = nuevoStock;
        actualizarColorStock(fila.cells[3], nuevoStock);

        registrarMovimiento(
            producto,
            "Salida",
            cantidad,
            nuevoStock
        );

        guardarProductos();
        actualizarResumen();

        alert("Salida registrada correctamente.");
    });

    // BOTON ELIMINAR
    const botonEliminar = document.createElement("button");
    botonEliminar.textContent = "Eliminar";
    botonEliminar.className = "btn-eliminar";

    botonEliminar.addEventListener("click", function() {
    const confirmar = confirm(
        "¿Estás seguro de que deseas eliminar este producto?"
    );

    if (confirmar) {
        fila.remove();
        guardarProductos();
        actualizarResumen();
        actualizarEstadisticas();
        alert("Producto eliminado correctamente.");
    }
});

    celdaAcciones.appendChild(botonEntrada);
    celdaAcciones.appendChild(botonSalida);
    celdaAcciones.appendChild(botonEliminar);

    fila.appendChild(celdaAcciones);

    return fila;
}

// ======================================
// GUARDAR PRODUCTOS
// ======================================

function guardarProductos() {
    const filas = tabla.querySelectorAll("tr");
    const productos = [];

    filas.forEach(function(fila) {
        productos.push({
            codigo: fila.cells[0].textContent,
            nombre: fila.cells[1].textContent,
            precio: fila.cells[2].textContent,
            stock: fila.cells[3].textContent
        });
    });

    localStorage.setItem(
        "inventarioProductos",
        JSON.stringify(productos)
    );
}

// ======================================
// CARGAR PRODUCTOS
// ======================================

function cargarProductos() {
    const guardados = localStorage.getItem("inventarioProductos");

    if (guardados !== null) {
        const productos = JSON.parse(guardados);

        tabla.innerHTML = "";

        productos.forEach(function(producto) {
            tabla.appendChild(crearFila(producto));
        });

    } else {
        const filasIniciales = Array.from(
            tabla.querySelectorAll("tr")
        );

        filasIniciales.forEach(function(fila) {
            const producto = {
                codigo: fila.cells[0].textContent,
                nombre: fila.cells[1].textContent,
                precio: fila.cells[2].textContent,
                stock: fila.cells[3].textContent
            };

            tabla.appendChild(crearFila(producto));
        });

        guardarProductos();
    }
}

// ======================================
// REGISTRAR PRODUCTO
// ======================================

formulario.addEventListener("submit", function(event) {
    event.preventDefault();

    const codigo = document.getElementById("codigo").value.trim();
    const nombre = document.getElementById("nombre").value.trim();
    const precio = Number(document.getElementById("precio").value);
    const stock = Number(document.getElementById("stock").value);
    if (codigo === "" || nombre === "") {
    alert("Debes ingresar el código y el nombre del producto.");
    return;
}

if (!Number.isFinite(precio) || precio <= 0) {
    alert("El precio debe ser mayor que cero.");
    return;
}

if (!Number.isInteger(stock) || stock < 0) {
    alert("El stock debe ser un número entero igual o mayor que cero.");
    return;
}

    const filas = tabla.querySelectorAll("tr");

    for (const fila of filas) {
        if (fila.cells[0].textContent === codigo) {
            alert("Ese código ya existe. Usa otro código.");
            return;
        }
    }

    const producto = {
        codigo: codigo,
        nombre: nombre,
        precio: "C$ " + precio.toLocaleString("es-NI"),
        stock: stock
    };

    tabla.appendChild(crearFila(producto));

    guardarProductos();
    actualizarResumen();
    actualizarEstadisticas();

    formulario.reset();

    alert("Producto registrado correctamente.");
});

// ======================================
// BUSCAR PRODUCTOS
// ======================================

buscador.addEventListener("input", function() {
    const texto = buscador.value.toLowerCase();
    const filas = tabla.querySelectorAll("tr");

    filas.forEach(function(fila) {
        const contenido = fila.textContent.toLowerCase();

        fila.style.display = contenido.includes(texto) ? "" : "none";
    });
});

// ======================================
// ACTUALIZAR RESUMEN Y ALERTAS
// ======================================

function actualizarResumen() {
    const filas = tabla.querySelectorAll("tr");

    const resumen = document.querySelector(".resumen");

    if (!resumen) return;

    const tarjetas = resumen.querySelectorAll(".tarjeta");

    let unidades = 0;
    let stockBajo = 0;

    filas.forEach(function(fila) {
        const stock = Number(fila.cells[3].textContent);

        unidades += stock;

        if (stock <= 5) {
            stockBajo++;
        }
    });

    if (tarjetas[0]) {
        tarjetas[0].querySelector("p").textContent = filas.length;
    }

    if (tarjetas[1]) {
        tarjetas[1].querySelector("p").textContent = unidades;
    }

    if (tarjetas[2]) {
        tarjetas[2].querySelector("p").textContent = stockBajo;
    }

    // ALERTAS DE STOCK BAJO
    const listaAlertas = document.getElementById("listaAlertas");

    if (listaAlertas) {
        listaAlertas.innerHTML = "";

        const productosBajos = [];

        filas.forEach(function(fila) {
            const stock = Number(fila.cells[3].textContent);

            if (stock <= 5) {
                productosBajos.push({
                    nombre: fila.cells[1].textContent,
                    stock: stock
                });
            }
        });

        if (productosBajos.length === 0) {
            listaAlertas.textContent =
                "No hay alertas por el momento.";
        } else {
            productosBajos.forEach(function(producto) {
                const alerta = document.createElement("p");

                alerta.textContent =
                    producto.nombre + " - Solo quedan " +
                    producto.stock + " unidades.";

                listaAlertas.appendChild(alerta);
            });
        }
    }
}

// ======================================
// GENERAR REPORTE
// ======================================

const btnReporte = document.getElementById("btnReporte");

if (btnReporte) {
    btnReporte.addEventListener("click", function() {
        const filas = tabla.querySelectorAll("tr");

        let contenido = "Codigo,Producto,Precio,Stock\n";

        filas.forEach(function(fila) {
            contenido +=
                `"${fila.cells[0].textContent}",` +
                `"${fila.cells[1].textContent}",` +
                `"${fila.cells[2].textContent}",` +
                `"${fila.cells[3].textContent}"\n`;
        });

        const archivo = new Blob(
            ["\uFEFF" + contenido],
            { type: "text/csv;charset=utf-8;" }
        );

        const url = URL.createObjectURL(archivo);

        const enlace = document.createElement("a");
        enlace.href = url;
        enlace.download = "Reporte_Inventario.csv";

        document.body.appendChild(enlace);
        enlace.click();
        document.body.removeChild(enlace);

        setTimeout(function() {
            URL.revokeObjectURL(url);
        }, 1000);

        alert("Reporte generado correctamente.");
    });
}

// ======================================
// REGISTRAR MOVIMIENTOS
// ======================================

function registrarMovimiento(producto, tipo, cantidad, stockFinal) {
    const movimientos = JSON.parse(
        localStorage.getItem("historialMovimientos") || "[]"
    );

    const movimiento = {
        fecha: new Date().toLocaleString("es-NI"),
        codigo: producto.codigo,
        nombre: producto.nombre,
        tipo: tipo,
        cantidad: cantidad,
        stockFinal: stockFinal
    };

    movimientos.push(movimiento);

    localStorage.setItem(
        "historialMovimientos",
        JSON.stringify(movimientos)
    );

    mostrarMovimientos();
    actualizarEstadisticas();
}

// ======================================
// MOSTRAR HISTORIAL DE MOVIMIENTOS
// ======================================

function mostrarMovimientos() {
    const movimientos = JSON.parse(
        localStorage.getItem("historialMovimientos") || "[]"
    );

    // Elementos de las tres tablas
    const tablaMovimientos = document.getElementById("tablaMovimientos");
    const tablaEntradas = document.getElementById("tablaEntradas");
    const tablaSalidas = document.getElementById("tablaSalidas");

    // Filtros del historial
    const buscadorMov = document.getElementById("buscarMovimiento");
    const filtro = document.getElementById("filtroTipo");

    const texto = buscadorMov ? buscadorMov.value.toLowerCase() : "";
    const tipoSeleccionado = filtro ? filtro.value : "Todos";

    // Función para crear las filas
    function crearFilaMovimiento(movimiento, tabla) {
        const fila = document.createElement("tr");

        const datos = [
            movimiento.fecha,
            movimiento.codigo,
            movimiento.nombre,
            movimiento.cantidad,
            movimiento.stockFinal
        ];

        datos.forEach(function(dato) {
            const celda = document.createElement("td");
            celda.textContent = dato;
            fila.appendChild(celda);
        });

        tabla.appendChild(fila);
    }

    // Mostrar todos los movimientos de entrada
    if (tablaEntradas) {
        tablaEntradas.innerHTML = "";

        const entradas = movimientos.filter(function(movimiento) {
            return movimiento.tipo === "Entrada";
        });

        entradas.forEach(function(movimiento) {
            crearFilaMovimiento(movimiento, tablaEntradas);
        });
    }

    // Mostrar todos los movimientos de salida
    if (tablaSalidas) {
        tablaSalidas.innerHTML = "";

        const salidas = movimientos.filter(function(movimiento) {
            return movimiento.tipo === "Salida";
        });

        salidas.forEach(function(movimiento) {
            crearFilaMovimiento(movimiento, tablaSalidas);
        });
    }

    // Mostrar el historial general con sus filtros
    if (tablaMovimientos) {
        tablaMovimientos.innerHTML = "";

        const movimientosFiltrados = movimientos.filter(function(movimiento) {
            const coincideTexto =
                movimiento.codigo.toLowerCase().includes(texto) ||
                movimiento.nombre.toLowerCase().includes(texto);

            const coincideTipo =
                tipoSeleccionado === "Todos" ||
                movimiento.tipo === tipoSeleccionado;

            return coincideTexto && coincideTipo;
        });

        if (movimientosFiltrados.length === 0) {
            const fila = document.createElement("tr");
            const celda = document.createElement("td");

            celda.colSpan = 6;
            celda.textContent = "No se encontraron movimientos.";

            fila.appendChild(celda);
            tablaMovimientos.appendChild(fila);
        } else {
            movimientosFiltrados.forEach(function(movimiento) {
                const fila = document.createElement("tr");

                const datos = [
                    movimiento.fecha,
                    movimiento.codigo,
                    movimiento.nombre,
                    movimiento.tipo,
                    movimiento.cantidad,
                    movimiento.stockFinal
                ];

                datos.forEach(function(dato) {
                    const celda = document.createElement("td");
                    celda.textContent = dato;
                    fila.appendChild(celda);
                });

                tablaMovimientos.appendChild(fila);
            });
        }
    }
}
// EVENTOS DE LOS FILTROS

const buscarMovimiento = document.getElementById("buscarMovimiento");
const filtroTipo = document.getElementById("filtroTipo");

if (buscarMovimiento) {
    buscarMovimiento.addEventListener("input", mostrarMovimientos);
}

if (filtroTipo) {
    filtroTipo.addEventListener("change", mostrarMovimientos);
}

// ======================================
// ESTADISTICAS DEL INVENTARIO
// ======================================

function actualizarEstadisticas() {
    const filas = tabla.querySelectorAll("tr");

    let valorTotal = 0;

    filas.forEach(function(fila) {
        const precioTexto = fila.cells[2].textContent;

        const precio = Number(
            precioTexto.replace(/[^\d.-]/g, "")
        );

        const stock = Number(fila.cells[3].textContent);

        valorTotal += precio * stock;
    });

    const movimientos = JSON.parse(
        localStorage.getItem("historialMovimientos") || "[]"
    );

    const entradas = movimientos.filter(function(movimiento) {
        return movimiento.tipo === "Entrada";
    }).length;

    const salidas = movimientos.filter(function(movimiento) {
        return movimiento.tipo === "Salida";
    }).length;

    const valorElemento = document.getElementById("valorInventario");
    const entradasElemento = document.getElementById("totalEntradas");
    const salidasElemento = document.getElementById("totalSalidas");

    if (valorElemento) {
        valorElemento.textContent =
            "C$ " + valorTotal.toLocaleString("es-NI");
    }

    if (entradasElemento) {
        entradasElemento.textContent = entradas;
    }

    if (salidasElemento) {
        salidasElemento.textContent = salidas;
    }
}

// ======================================
// INICIAR EL SISTEMA
// ======================================

cargarProductos();
actualizarResumen();
mostrarMovimientos();
actualizarEstadisticas();
