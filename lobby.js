
const jugador = document.getElementById("jugador");
const personaje = localStorage.getItem("personaje");

jugador.src = personaje === "chica"
    ? "assets/characters/chica.png"
    : "assets/characters/chico.png";

document.getElementById("cantidadMonedas").textContent =
    localStorage.getItem("monedasTotales") || 0;

let x = 50;
let y = 65;

const velocidad = 0.5;
const velocidadX = velocidad * (928 / 1648);

const teclas = {};
const confirmarPartida =
    document.getElementById("confirmarPartida");

function cerrarConfirmacion() {
    confirmarPartida.close();

    Object.keys(teclas).forEach(tecla => {
        teclas[tecla] = false;
    });

    y = 37;
    jugador.style.top = y + "%";
}

document.getElementById("aceptarPartida")
    .addEventListener("click", function () {
        window.location.href = "mazmorra.html";
    });

document.getElementById("cancelarPartida")
    .addEventListener("click", cerrarConfirmacion);

confirmarPartida.addEventListener("cancel", function (event) {
    event.preventDefault();
    cerrarConfirmacion();
});

document.addEventListener("keydown", function (event) {
    teclas[event.key.toLowerCase()] = true;
});

document.addEventListener("keyup", function (event) {
    teclas[event.key.toLowerCase()] = false;
});

window.addEventListener("blur", function () {
    Object.keys(teclas).forEach(tecla => {
        teclas[tecla] = false;
    });
});


function hayColision(nuevoX, nuevoY) {

    if (nuevoX < 13 || nuevoX > 87 || nuevoY > 82) {
        return true;
    }

    if (nuevoY < 34 && (nuevoX < 46 || nuevoX > 54)) {
        return true;
    }

    if (nuevoX < 19 && nuevoY > 46 && nuevoY < 76) {
        return true;
    }

    if (nuevoX > 78 && nuevoY > 64) {
        return true;
    }

    return false;
}


function moverJugador() {
    if (document.querySelector("dialog[open]")) {
        requestAnimationFrame(moverJugador);
        return;
    }
    let nuevoX = x;
    let nuevoY = y;

    if (teclas["w"] || teclas["arrowup"]) {
        nuevoY -= velocidad;
    }

    if (teclas["s"] || teclas["arrowdown"]) {
        nuevoY += velocidad;
    }

    if (teclas["a"] || teclas["arrowleft"]) {
        nuevoX -= velocidadX;

        jugador.style.transform =
            "translate(-50%, -50%) scaleX(-1)";
    }

    if (teclas["d"] || teclas["arrowright"]) {
        nuevoX += velocidadX;

        jugador.style.transform =
            "translate(-50%, -50%) scaleX(1)";
    }

    if (!hayColision(nuevoX, y)) {
        x = nuevoX;
    }

    if (!hayColision(x, nuevoY)) {
        y = nuevoY;
    }

    jugador.style.left = x + "%";
    jugador.style.top = y + "%";

    avisoHistoria.hidden = !cercaHistoria();

    if (x >= 46 && x <= 54 && y <= 25) {
        confirmarPartida.showModal();
    }

    requestAnimationFrame(moverJugador);
}





const armario = document.getElementById("armario");
document.getElementById("abrirArmario")
    .addEventListener("click", function () {
        armario.showModal();
    });

document.querySelectorAll("[data-personaje]")
    .forEach(boton => {
        boton.addEventListener("click", function () {
            const elegido = boton.dataset.personaje;

            localStorage.setItem("personaje", elegido);

            jugador.src =
                "assets/characters/" + elegido + ".png";

            armario.close();
        });
    });

document.getElementById("cerrarArmario")
    .addEventListener("click", function () {
        armario.close();
    });

armario.addEventListener("close", function () {
    Object.keys(teclas).forEach(tecla => {
        teclas[tecla] = false;
    });
});



const historia = document.getElementById("historia");
const avisoHistoria = document.getElementById("avisoHistoria");

function cercaHistoria() {
    return x >= 76 && x <= 84 &&
           y >= 33 && y <= 44;
}

document.addEventListener("keydown", function (event) {
    if (
        event.key.toLowerCase() === "e" &&
        !event.repeat &&
        cercaHistoria() &&
        !document.querySelector("dialog[open]")
    ) {
        historia.showModal();
    }
});

document.getElementById("cerrarHistoria")
    .addEventListener("click", function () {
        historia.close();
    });

historia.addEventListener("close", function () {
    Object.keys(teclas).forEach(tecla => {
        teclas[tecla] = false;
    });
});



const tienda = document.getElementById("tienda");
const mensajeTienda = document.getElementById("mensajeTienda");
function actualizarLimitesTienda() {
    document.getElementById("vidaMaxTienda").textContent =
        6 + Number(localStorage.getItem("mejorasVida") || 0);

    document.getElementById("manaMaxTienda").textContent =
        250 + Number(localStorage.getItem("mejorasMana") || 0) * 50;

    document.getElementById("escudoMaxTienda").textContent =
        6 + Number(localStorage.getItem("mejorasEscudo") || 0);
}

document.getElementById("abrirTienda")
    .addEventListener("click", function () {
        mensajeTienda.textContent = "";
        actualizarLimitesTienda();
        tienda.showModal();
    });



function confirmarCompra(tipo, precio) {
    const nombres = {
        vida: "Vida +1",
        mana: "Maná +50",
        escudo: "Escudo +1"
    };

    const confirmacion =
        document.getElementById("confirmacionCompra");

    document.getElementById("textoCompra").textContent =
        "¿Comprar " + nombres[tipo] +
        " por " + precio + " monedas?";

    confirmacion.returnValue = "";

    return new Promise(resolve => {
        confirmacion.addEventListener("close", function () {
            resolve(confirmacion.returnValue === "si");
        }, { once: true });

        confirmacion.showModal();
    });
}

document.querySelectorAll("[data-mejora]")
    .forEach(boton => {
        boton.addEventListener("click", async function () {
            const tipo = boton.dataset.mejora;

            const precio = tipo === "mana" ? 6 : 5;

            const clave = tipo === "vida" ? "mejorasVida"
                : tipo === "mana" ? "mejorasMana"
                : "mejorasEscudo";

            const total = Number(
                localStorage.getItem("monedasTotales") || 0
            );

            const mejoras = Number(
                localStorage.getItem(clave) || 0
            );

            if (mejoras >= 3) {
                mensajeTienda.textContent =
                    "Mejora al máximo";

                return;
            }

            if (total < precio) {
                mensajeTienda.textContent =
                    "No tienes suficientes monedas";

                return;
            }

            if (!(await confirmarCompra(tipo, precio))) {
                return;
            }

            localStorage.setItem(clave, mejoras + 1);

            localStorage.setItem(
                "monedasTotales",
                total - precio
            );

            document.getElementById("cantidadMonedas")
                .textContent = total - precio;

            mensajeTienda.textContent = "¡Compra realizada!";
            actualizarLimitesTienda();
        });
    });

document.getElementById("cerrarTienda")
    .addEventListener("click", function () {
        tienda.close();
    });

tienda.addEventListener("close", function () {
    Object.keys(teclas).forEach(tecla => {
        teclas[tecla] = false;
    });
});

moverJugador();



if (localStorage.getItem("llaveRefugio") === "true") {

    const botonInfinito = document.createElement("button");

    botonInfinito.textContent = "Modo infinito";

    botonInfinito.addEventListener("click", function () {
        window.location.href = "mazmorra.html?modo=infinito";
    });

    document.querySelector(".botonesPartida")
        .insertBefore(
            botonInfinito,
            document.getElementById("cancelarPartida")
        );

    document.getElementById("aceptarPartida")
        .textContent = "Historia";

    document.querySelector("#confirmarPartida p")
        .textContent = "Elige un modo. Récord infinito: " +
        (localStorage.getItem("recordInfinito") || 0) +
        " niveles";
}




const controles = document.getElementById("controles");

document.getElementById("abrirControles")
    .addEventListener("click", function () {
        controles.showModal();
    });

document.getElementById("cerrarControles")
    .addEventListener("click", function () {
        controles.close();
    });

controles.addEventListener("close", function () {
    Object.keys(teclas).forEach(tecla => {
        teclas[tecla] = false;
    });
});