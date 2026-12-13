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
let escudoJugador = 6;
const escudoMaximoJugador = 6;
let ultimaRecuperacion = 0;
let ultimoDano = -Infinity;
let ultimoAtaque = -Infinity;
const tiempoAtaque = 400;
const danoJugador = 1;
const radioAtaqueJugador = 8;
const velocidad = 0.5;
const velocidadX = velocidad * (928 / 1648);

const contenedorEnemigos = document.getElementById("enemigos");
const enemigos = [];
const proyectiles = [];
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
        velocidad: tipo === "muneco_nieve" ? 0.12 : 0.25,
        estado: "patrullar",
        origenX: posicionX,
        origenY: posicionY,
        destinoX: posicionX,
        destinoY: posicionY,
        radioDeteccion: tipo === "muneco_nieve" ? 30 : 25,
        radioPatrulla: 8,
        radioAtaque: tipo === "muneco_nieve" ? 20 : 8,
        tiempoAviso: tipo === "muneco_nieve" ? 800 : 500,
        tiempoEnfriamiento: tipo === "muneco_nieve" ? 2000 : 1000,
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
    ultimaRecuperacion = ahora;

    if (escudoJugador > 0) {
        escudoJugador = Math.max(0, escudoJugador - cantidad);
    } else {
        vidaJugador = Math.max(0, vidaJugador - cantidad);
    }
    document.getElementById("escudo").textContent =
        "🛡 " + escudoJugador + "/" + escudoMaximoJugador;

    const porcentajeEscudo =
        (escudoJugador / escudoMaximoJugador) * 100;
    document.getElementById("escudo").style.backgroundSize =
        porcentajeEscudo + "% 100%";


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


function lanzarBolaNieve(enemigo) {
    const dx = (x - enemigo.x) * (1648 / 928);
    const dy = y - enemigo.y;
    const distancia = Math.hypot(dx, dy);

    if (distancia === 0) {
        return;
    }

    const bola = document.createElement("div");
    bola.classList.add("bolaNieve");

    bola.style.left = enemigo.x + "%";
    bola.style.top = enemigo.y + "%";

    document.getElementById("mazmorra").appendChild(bola);
    console.log("Bola de nieve creada");

    proyectiles.push({
        elemento: bola,
        x: enemigo.x,
        y: enemigo.y,
        vx: (dx / distancia) * 0.65 * (928 / 1648),
        vy: (dy / distancia) * 0.65,
        dano: 1
    });
}



function moverProyectiles() {
    for (let i = proyectiles.length - 1; i >= 0; i--) {
        const proyectil = proyectiles[i];

        proyectil.x += proyectil.vx;
        proyectil.y += proyectil.vy;

        proyectil.elemento.style.left = proyectil.x + "%";
        proyectil.elemento.style.top = proyectil.y + "%";

        const distanciaJugador = Math.hypot(
            (x - proyectil.x) * (1648 / 928),
            y - proyectil.y
        );

        if (distanciaJugador < 3.5) {
            recibirDano(proyectil.dano);

            proyectil.elemento.remove();
            proyectiles.splice(i, 1);
            continue;
        }

        if (proyectil.x < 13 || proyectil.x > 87 ||
            proyectil.y < 23 || proyectil.y > 87) {

            proyectil.elemento.remove();
            proyectiles.splice(i, 1);
        }
    }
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
            if (ahora - enemigo.tiempoEstado >= enemigo.tiempoAviso) {
                enemigo.estado = "atacar";
                enemigo.tiempoEstado = ahora;

                enemigo.elemento.classList.remove("avisar");
                enemigo.elemento.classList.add("atacar");
                if (enemigo.tipo === "muneco_nieve") {
                    lanzarBolaNieve(enemigo);
                }                
            }
            return;
        }
        

        if (enemigo.estado === "atacar") {
            if (ahora - enemigo.tiempoEstado >= 300) {
                enemigo.estado = "enfriamiento";
                enemigo.tiempoEstado = ahora;

                enemigo.elemento.classList.remove("atacar");
            } else {
                if (enemigo.tipo === "elfo" &&
                    distanciaJugador <= enemigo.radioAtaque) {
                    recibirDano(1);
                }
            }
            return;
        }


        if (enemigo.estado === "enfriamiento") {
            if (ahora - enemigo.tiempoEstado < enemigo.tiempoEnfriamiento) {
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


function recuperarEscudo() {
    const ahora = performance.now();

    if (vidaJugador <= 0 ||
        escudoJugador >= escudoMaximoJugador ||
        ahora - ultimoDano < 5000) {
        return;
    }

    if (ahora - ultimaRecuperacion >= 1000) {
        escudoJugador++;
        ultimaRecuperacion = ahora;

        document.getElementById("escudo").textContent =
            "🛡 " + escudoJugador + "/" + escudoMaximoJugador;

        const porcentajeEscudo =
            (escudoJugador / escudoMaximoJugador) * 100;

        document.getElementById("escudo").style.backgroundSize =
            porcentajeEscudo + "% 100%";
    }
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
    moverProyectiles();
    recuperarEscudo();
    requestAnimationFrame(moverJugador);
    }
moverJugador();


const ataque = document.getElementById("ataque");

document.addEventListener("mousedown", function (event) {
    const ahora = performance.now();
    if (ahora - ultimoAtaque < tiempoAtaque) {
        return;
    }
    ultimoAtaque = ahora;

    if (event.button === 0 && vidaJugador > 0) {
        const sala = document.getElementById("mazmorra");
        const rect = sala.getBoundingClientRect();

        const rectJugador = jugador.getBoundingClientRect();
        const jugadorX =
            rectJugador.left + rectJugador.width / 2 - rect.left;

        const jugadorY =
            rectJugador.top + rectJugador.height / 2 - rect.top;

        const ratonX = event.clientX - rect.left;
        const ratonY = event.clientY - rect.top;

        const angulo = Math.atan2(
            ratonY - jugadorY,
            ratonX - jugadorX
        );
        const distanciaAtaque = rect.height * 0.085;

        ataque.style.left =
            jugadorX + Math.cos(angulo) * distanciaAtaque + "px";

        ataque.style.top =
            jugadorY + Math.sin(angulo) * distanciaAtaque + "px";

        ataque.classList.add("activo");

        setTimeout(function () {
            ataque.classList.remove("activo");
        }, 200);
    }
});