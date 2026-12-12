const jugador = document.getElementById("jugador");
const personaje = localStorage.getItem("personaje");

if (personaje === "chica") {
    jugador.src = "assets/characters/chica.png";
} else {
    jugador.src = "assets/characters/chico.png";
}

let x = 50;
let y = 65;
const velocidad = 0.5;
const velocidadX = velocidad * (928 / 1648);

const teclas = {};

document.addEventListener("keydown", function (event) {
    teclas[event.key.toLowerCase()] = true;
});

document.addEventListener("keyup", function (event) {
    teclas[event.key.toLowerCase()] = false;
});

function moverJugador() {

    if (teclas["w"] || teclas["arrowup"]) {
        y -= velocidad;
    }

    if (teclas["s"] || teclas["arrowdown"]) {
        y += velocidad;
    }

    if (teclas["a"] || teclas["arrowleft"]) {
        x -= velocidadX;
        jugador.style.transform = "translate(-50%, -50%) scaleX(-1)";
    }

    if (teclas["d"] || teclas["arrowright"]) {
        x += velocidadX;
        jugador.style.transform = "translate(-50%, -50%) scaleX(1)";
    }

    x = Math.max(13, Math.min(87, x));
    y = Math.max(23, Math.min(87, y));
    jugador.style.left = x + "%";
    jugador.style.top = y + "%";

    requestAnimationFrame(moverJugador);
}
moverJugador();