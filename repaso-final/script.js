const formulario = document.getElementById("formularioMatricula");
const resultado = document.getElementById("resultado");
const mensajeError = document.getElementById("mensajeError");

// Objeto que relaciona cada opción de beca con su porcentaje.
const becas = {
    ninguna: { nombre: "Sin beca", porcentaje: 0 },
    parcial: { nombre: "Beca parcial", porcentaje: 0.25 },
    completa: { nombre: "Beca completa", porcentaje: 0.5 }
};

// El evento evita que el navegador recargue la página al enviar el formulario.
formulario.addEventListener("submit", registrarMatricula);

function registrarMatricula(evento) {
    evento.preventDefault();
    ocultarError();
    resultado.hidden = true;
    resultado.replaceChildren();

    // Reunimos los valores del formulario en un objeto para validarlos y calcularlos.
    const datos = {
        nombre: document.getElementById("nombre").value.trim(),
        curso: document.getElementById("curso").value.trim(),
        creditos: Number(document.getElementById("creditos").value),
        costoPorCredito: Number(document.getElementById("costoCredito").value),
        tipoBeca: document.getElementById("tipoBeca").value
    };

    const errorValidacion = validarDatos(datos);
    if (errorValidacion) {
        mostrarError(errorValidacion);
        return;
    }

    try {
        const matricula = calcularMatricula(datos);
        mostrarResultado(matricula);

        // JSON.stringify convierte el objeto de matrícula en texto JSON.
        console.log("Registro de matrícula (JSON):", JSON.stringify(matricula, null, 2));
    } catch (error) {
        console.error("Error al registrar la matrícula:", error);
        mostrarError("No se pudo completar el registro. Verifica los datos e inténtalo nuevamente.");
    }
}

function validarDatos(datos) {
    if (!datos.nombre) {
        return "Ingresa el nombre del estudiante.";
    }

    if (!datos.curso) {
        return "Ingresa el nombre del curso.";
    }

    if (!Number.isInteger(datos.creditos) || datos.creditos <= 0) {
        return "La cantidad de créditos debe ser un número entero mayor que cero.";
    }

    if (!Number.isFinite(datos.costoPorCredito) || datos.costoPorCredito <= 0) {
        return "El costo por crédito debe ser un número mayor que cero.";
    }

    if (!Object.prototype.hasOwnProperty.call(becas, datos.tipoBeca)) {
        return "Selecciona un tipo de beca válido.";
    }

    return "";
}

function calcularMatricula(datos) {
    const subtotal = datos.creditos * datos.costoPorCredito;
    const beca = becas[datos.tipoBeca];
    const descuentoBeca = subtotal * beca.porcentaje;

    // El descuento adicional se calcula después de restar la beca.
    const saldoLuegoDeBeca = subtotal - descuentoBeca;
    const descuentoAdicional = datos.creditos > 20 ? saldoLuegoDeBeca * 0.15 : 0;
    const derechoAdministrativo = 50;
    const total = saldoLuegoDeBeca - descuentoAdicional + derechoAdministrativo;

    if (![subtotal, descuentoBeca, descuentoAdicional, total].every(Number.isFinite)) {
        throw new Error("Los valores ingresados generan un cálculo fuera de rango.");
    }

    return {
        estudiante: datos.nombre,
        curso: datos.curso,
        creditos: datos.creditos,
        costoPorCredito: datos.costoPorCredito,
        tipoBeca: beca.nombre,
        porcentajeBeca: beca.porcentaje * 100,
        subtotal,
        descuentoBeca,
        descuentoAdicional,
        derechoAdministrativo,
        total
    };
}

function mostrarResultado(matricula) {
    const titulo = document.createElement("h2");
    titulo.className = "resultado-titulo";
    titulo.textContent = "Matrícula registrada correctamente";

    const lista = document.createElement("dl");
    lista.className = "resultados-lista";

    const filas = [
        ["Estudiante", matricula.estudiante],
        ["Curso", matricula.curso],
        ["Créditos", String(matricula.creditos)],
        ["Costo por crédito", formatearMoneda(matricula.costoPorCredito)],
        ["Tipo de beca", `${matricula.tipoBeca} (${matricula.porcentajeBeca}%)`],
        ["Subtotal", formatearMoneda(matricula.subtotal)],
        ["Descuento por beca", formatearMoneda(matricula.descuentoBeca)],
        ["Descuento adicional por créditos", formatearMoneda(matricula.descuentoAdicional)],
        ["Derecho administrativo", formatearMoneda(matricula.derechoAdministrativo)]
    ];

    // textContent inserta los datos como texto, sin interpretarlos como HTML.
    filas.forEach(([etiqueta, valor]) => {
        const fila = document.createElement("div");
        fila.className = "fila-resultado";

        const termino = document.createElement("dt");
        termino.textContent = etiqueta;

        const descripcion = document.createElement("dd");
        descripcion.textContent = valor;

        fila.append(termino, descripcion);
        lista.append(fila);
    });

    const total = document.createElement("div");
    total.className = "total-final";

    const etiquetaTotal = document.createElement("span");
    etiquetaTotal.textContent = "Total a pagar";

    const valorTotal = document.createElement("strong");
    valorTotal.textContent = formatearMoneda(matricula.total);

    total.append(etiquetaTotal, valorTotal);
    resultado.replaceChildren(titulo, lista, total);
    resultado.hidden = false;
}

function formatearMoneda(valor) {
    return new Intl.NumberFormat("es-PE", {
        style: "currency",
        currency: "PEN"
    }).format(valor);
}

function mostrarError(mensaje) {
    mensajeError.textContent = mensaje;
    mensajeError.hidden = false;
}

function ocultarError() {
    mensajeError.textContent = "";
    mensajeError.hidden = true;
}
