const jugador = document.getElementById("jugador");
const personaje = localStorage.getItem("personaje");

if (personaje === "chica") {
    jugador.src = "assets/characters/chica.png";
} else {
    jugador.src = "assets/characters/chico.png";
}

let x = 50;
let y = 65;
let vidaJugador = 6;
const vidaMaximaJugador = 6;
let ultimoDano = -Infinity;
const velocidad = 0.5;
const velocidadX = velocidad * (928 / 1648);

const contenedorEnemigos = document.getElementById("enemigos");
const enemigos = [];
function crearEnemigo(tipo, posicionX, posicionY) {
    const elemento = document.createElement("div");

    elemento.classList.add("enemigo");

    elemento.innerHTML = `
        <div class="vidaEnemigo">
            <div class="vidaActual"></div>
        </div>
        <img src="assets/enemies/${tipo}.png" alt="Enemigo">
    `;

    elemento.style.left = posicionX + "%";
    elemento.style.top = posicionY + "%";

    contenedorEnemigos.appendChild(elemento);

    enemigos.push({
        elemento: elemento,
        tipo: tipo,
        x: posicionX,
        y: posicionY,
        vida: 3,
        vidaMaxima: 3,
        velocidad: 0.18,
        estado: "patrullar",
        origenX: posicionX,
        origenY: posicionY,
        destinoX: posicionX,
        destinoY: posicionY,
        radioDeteccion: 25,
        radioPatrulla: 8,
        radioAtaque: 8,
        tiempoEstado: 0
    });
}
crearEnemigo("muneco_nieve", 70, 45);
crearEnemigo("muneco_nieve", 30, 40);
crearEnemigo("elfo", 75, 70);

const teclas = {};

document.addEventListener("keydown", function (event) {
    teclas[event.key.toLowerCase()] = true;
});

document.addEventListener("keyup", function (event) {
    teclas[event.key.toLowerCase()] = false;
});


function recibirDano(cantidad) {
    const ahora = performance.now();

    if (ahora - ultimoDano < 1000 || vidaJugador <= 0) {
        return;
    }
    ultimoDano = ahora;

    vidaJugador = Math.max(0, vidaJugador - cantidad);

    document.getElementById("vida").textContent =
        "♥ " + vidaJugador + "/" + vidaMaximaJugador;

        const porcentajeVida = (vidaJugador / vidaMaximaJugador) * 100;
        document.getElementById("vida").style.backgroundSize =
            porcentajeVida + "% 100%";

    jugador.classList.add("herido");

    setTimeout(function () {
        jugador.classList.remove("herido");
    }, 1000);
}



function hayColision(nuevoX, nuevoY) {
    return enemigos.some(function (enemigo) {
        if (enemigo.estado !== "atacar") {
            return false;
        }

        const dx = Math.abs(nuevoX - enemigo.x);
        const dy = Math.abs(nuevoY - enemigo.y);

        return dx < 2 && dy < 2.5;
    });
}

function colisionEntreEnemigos(enemigo, nuevoX, nuevoY) {
    return enemigos.some(function (otro) {
        if (otro === enemigo) {
            return false;
        }

        const dx = Math.abs(nuevoX - otro.x);
        const dy = Math.abs(nuevoY - otro.y);

        return dx < 3 && dy < 3;
    });
}

function moverEnemigos() {
    enemigos.forEach(function (enemigo) {
        const anteriorX = enemigo.x;
        const anteriorY = enemigo.y;
        const distanciaJugador = Math.hypot(
            (x - enemigo.x) * (1648 / 928),
            y - enemigo.y
        );
        

        const ahora = performance.now();
        if (enemigo.estado === "avisar") {
            if (ahora - enemigo.tiempoEstado >= 800) {
                enemigo.estado = "atacar";
                enemigo.tiempoEstado = ahora;

                enemigo.elemento.classList.remove("avisar");
                enemigo.elemento.classList.add("atacar");

                
            }
            return;
        }
        

        if (enemigo.estado === "atacar") {
            if (ahora - enemigo.tiempoEstado >= 300) {
                enemigo.estado = "enfriamiento";
                enemigo.tiempoEstado = ahora;

                enemigo.elemento.classList.remove("atacar");
            } else {
                if (distanciaJugador <= enemigo.radioAtaque) {
                    recibirDano(1);
                }
            }
            return;
        }


        if (enemigo.estado === "enfriamiento") {
            if (ahora - enemigo.tiempoEstado < 1500) {
                return;
            }
            enemigo.estado = "patrullar";
        }
        if (distanciaJugador <= enemigo.radioAtaque) {
            enemigo.estado = "avisar";
            enemigo.tiempoEstado = ahora;

            enemigo.elemento.classList.add("avisar");

            return;
        }
        if (distanciaJugador < enemigo.radioDeteccion) {
            enemigo.estado = "perseguir";
        } else {
            enemigo.estado = "patrullar";
        }


        if (enemigo.estado === "perseguir") {
            const dx = (x - enemigo.x) * (1648 / 928);
            const dy = y - enemigo.y;

            if (distanciaJugador > 7) {
                enemigo.x += (dx / distanciaJugador)
                    * enemigo.velocidad * (928 / 1648);

                enemigo.y += (dy / distanciaJugador)
                    * enemigo.velocidad;

                if (dx < 0) {
                    enemigo.elemento.querySelector("img").style.transform = "scaleX(-1)";
                }

                if (dx > 0) {
                    enemigo.elemento.querySelector("img").style.transform = "scaleX(1)";
                }
            }
            if (colisionEntreEnemigos(enemigo, enemigo.x, anteriorY)) {
                enemigo.x = anteriorX;
            }
            if (colisionEntreEnemigos(enemigo, enemigo.x, enemigo.y)) {
                enemigo.y = anteriorY;
            }
            enemigo.elemento.style.left = enemigo.x + "%";
            enemigo.elemento.style.top = enemigo.y + "%";

            return;
        }

        const dx = enemigo.destinoX - enemigo.x;
        const dy = enemigo.destinoY - enemigo.y;
        const distancia = Math.hypot(dx, dy);

        if (distancia < 0.5) {
            enemigo.destinoX = enemigo.origenX +
                (Math.random() * 2 - 1) * enemigo.radioPatrulla;

            enemigo.destinoY = enemigo.origenY +
                (Math.random() * 2 - 1) * enemigo.radioPatrulla;
        } else {
            enemigo.x += (dx / distancia) * 0.08;
            enemigo.y += (dy / distancia) * 0.08;

            if (dx < 0) {
                enemigo.elemento.querySelector("img").style.transform = "scaleX(-1)";
            }
            if (dx > 0) {
                enemigo.elemento.querySelector("img").style.transform = "scaleX(1)";
            }
        }
        enemigo.elemento.style.left = enemigo.x + "%";
        enemigo.elemento.style.top = enemigo.y + "%";
    });
}

function moverJugador() {
    if (vidaJugador <= 0) {
        jugador.classList.remove("herido");
        jugador.classList.add("muerto");
        return;
    }
    let anteriorX = x;
    let anteriorY = y;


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
    
    if (!hayColision(anteriorX, anteriorY)) {
        if (hayColision(x, anteriorY)) {
            x = anteriorX;
        }
        if (hayColision(x, y)) {
            y = anteriorY;
        }
    }

    jugador.style.left = x + "%";
    jugador.style.top = y + "%";

    enemigos.forEach(function (enemigo) {
        enemigo.elemento.style.zIndex = y > enemigo.y ? 1 : 2;
    });
    jugador.style.zIndex = 2;
    moverEnemigos();
    requestAnimationFrame(moverJugador);
}
moverJugador();


const ataque = document.getElementById("ataque");

document.addEventListener("mousedown", function (event) {
    if (event.button === 0 && vidaJugador > 0) {
        ataque.style.left = x + "%";
        ataque.style.top = y + "%";

        ataque.classList.add("activo");

        setTimeout(function () {
            ataque.classList.remove("activo");
        }, 200);
    }
});