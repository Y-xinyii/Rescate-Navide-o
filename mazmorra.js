let juegoPausado = false;
let inicioPausa = 0;
let tiempoPausado = 0;

function tiempoJuego() {
    return (juegoPausado ? inicioPausa : performance.now())
        - tiempoPausado;
}

function esperarJuego(accion, demora) {
    const final = tiempoJuego() + demora;

    function comprobar() {
        const restante = final - tiempoJuego();

        if (juegoPausado || restante > 0) {
            window.setTimeout(
                comprobar,
                juegoPausado ? 100 : Math.max(1, restante)
            );
            return;
        }

        accion();
    }

    window.setTimeout(comprobar, demora);
}


const jugador = document.getElementById("jugador");
const personaje = localStorage.getItem("personaje");

if (personaje === "chica") {
    jugador.src = "assets/characters/chica.png";
} else {
    jugador.src = "assets/characters/chico.png";
}

let x = 50;
let y = 65;
let vidaMaximaJugador = 6 + Number(
    localStorage.getItem("mejorasVida") || 0
);

let vidaJugador = vidaMaximaJugador;
const escudoMaximoJugador = 6 + Number(
    localStorage.getItem("mejorasEscudo") || 0
);

let escudoJugador = escudoMaximoJugador;

document.getElementById("escudo").textContent =
    "🛡 " + escudoJugador + "/" + escudoMaximoJugador;
let ultimaRecuperacion = 0;
let ultimoDano = -Infinity;
let ultimoAtaque = -Infinity;
const tiempoAtaque = 250;
const danoJugador = 2;
const radioAtaqueJugador = 15;
const velocidad = 0.5;
const velocidadX = velocidad * (928 / 1648);

const contenedorEnemigos = document.getElementById("enemigos");
const enemigos = [];
const proyectiles = [];

let monedasJugador = 0;
let monedasPartidaGuardadas = false;

function guardarMonedasPartida() {
    if (monedasPartidaGuardadas) {
        return;
    }

    monedasPartidaGuardadas = true;

    const total = Number(
        localStorage.getItem("monedasTotales") || 0
    );

    localStorage.setItem(
        "monedasTotales",
        total + monedasJugador
    );
}
const monedasSuelo = [];

let manaMaximoJugador = 250 + Number(
    localStorage.getItem("mejorasMana") || 0
) * 50;

let manaJugador = manaMaximoJugador;

document.getElementById("vida").textContent =
    "♥ " + vidaJugador + "/" + vidaMaximaJugador;

document.getElementById("mana").textContent =
    "◆ " + manaJugador + "/" + manaMaximoJugador;
const energiaSuelo = [];
let armaActual = null;
let ratonPulsado = false;
let ratonX = 0;
let ratonY = 0;

let ultimoDanoLaser = -Infinity;

const danoLaser = 3;
const intervaloLaser = 200;
const costeLaser = 1;
const maxRebotesLaser = 3;

let salaTieneMoneda = Math.random() < 0.5;
let monedaSoltada = false;
let salaInicial = true;
let enPasillo = false;
let inicioCombate = Infinity;
let totalOleadas = 1 + Math.floor(Math.random() * 2);
let oleadaActual = 0;
let esperandoOleada = false;
let salaCompletada = false;
let numeroHabitacion = 0;

let nivelActual = 1;
let subnivelActual = 1;

const modoInfinito =
    new URLSearchParams(window.location.search)
        .get("modo") === "infinito" &&
    localStorage.getItem("llaveRefugio") === "true";

function dificultadInfinita() {
    return (nivelActual - 1) * 5 + subnivelActual - 1;
}

const subnivelMaximo = 5;

let maximoHabitaciones = 6;

let habitaciones = [];

let habitacionActual = null;

const direcciones = [
    "arriba",
    "abajo",
    "izquierda",
    "derecha"
];

let direccionPasillo = "arriba";
let habitacionDestino = null;

const nivelMaximo = 5;

const movimientosMapa = {
    arriba: { x: 0, y: -1 },
    abajo: { x: 0, y: 1 },
    izquierda: { x: -1, y: 0 },
    derecha: { x: 1, y: 0 }
};

document.getElementById("salidaArriba").style.display = "block";
document.getElementById("cierreAbajo").style.display = "block";
document.getElementById("cierreIzquierda").style.display = "block";
document.getElementById("cierreDerecha").style.display = "block";

function crearEnemigo(tipo, posicionX, posicionY) {
    const elemento = document.createElement("div");

    elemento.classList.add("enemigo");
    elemento.classList.add(tipo);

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
        vida: tipo === "arbol_navidad" ? 5 :
            tipo === "mimico" ? 4 : 3,

        vidaMaxima: tipo === "arbol_navidad" ? 5 :
            tipo === "mimico" ? 4 : 3,
        velocidad: tipo === "arbol_navidad" ? 0.06 :
            tipo === "muneco_nieve" ? 0.09 :
            tipo === "mimico" ? 0.15 : 0.18,
        estado: "patrullar",
        origenX: posicionX,
        origenY: posicionY,
        destinoX: posicionX,
        destinoY: posicionY,
        radioDeteccion: tipo === "muneco_nieve" ? 30 : 25,
        radioPatrulla: 8,
        radioAtaque: tipo === "arbol_navidad" ? 18 :
            tipo === "muneco_nieve" ? 20 : 8,
        tiempoAviso: tipo === "arbol_navidad" ? 300 :
            tipo === "mimico" ? 200 : 100,
        tiempoEnfriamientoCerca: tipo === "arbol_navidad" ? 1500 :
            tipo === "muneco_nieve" ? 1000 : 800,

        tiempoEnfriamientoLejos: tipo === "arbol_navidad" ? 4000 :
            tipo === "muneco_nieve" ? 3000 : 2500,
        tiempoEstado: 0,
        direccionAtaqueX: 0,
        direccionAtaqueY: 0,
        velocidadEmbestida: 1.0,
        danoEmbestida: 2,
        embestidaImpactada: false
    });
}
function generarEnemigos() {
    oleadaActual++;

    if (habitacionActual.tipo === "boss") {
        totalOleadas = 1;

        crearEnemigo("rey_nieves", 50, 42);

        const jefe = enemigos[enemigos.length - 1];

        jefe.vida = 150;
        jefe.vidaMaxima = 150;
        jefe.estado = "jefe";
        jefe.inicioJefe = tiempoJuego() + 2000;
        jefe.siguienteAtaque = jefe.inicioJefe + 450;
        jefe.faseJefe = "espera";
        jefe.turnoJefe = 0;
        jefe.hielos = [];

        mostrarIntroJefe();

        return;
    }

    document.getElementById("numeroSala").textContent =
        "Nivel " + nivelActual + "-" + subnivelActual + " | Oleada " + oleadaActual + "/" + totalOleadas;
    let cantidad = armaActual
        ? 5 + Math.floor(Math.random() * 3)
        : 3 + Math.floor(Math.random() * 3);

    if (modoInfinito) {
        cantidad += Math.min(12, 2 + dificultadInfinita());
    }
    const tipos = [
        "muneco_nieve",
        "elfo",
        "arbol_navidad",
        "mimico"
    ];
    for (let i = 0; i < cantidad; i++) {
        const tipo = tipos[Math.floor(Math.random() * tipos.length)];
        const posicionX = 25 + Math.random() * 50;
        const posicionY = 30 + Math.random() * 30;

        crearEnemigo(tipo, posicionX, posicionY);

        if (modoInfinito) {
            const enemigo = enemigos[enemigos.length - 1];

            const factor = 1 + dificultadInfinita() * 0.12;

            enemigo.tiempoEnfriamientoCerca = Math.max(
                300,
                enemigo.tiempoEnfriamientoCerca / factor
            );

            enemigo.tiempoEnfriamientoLejos = Math.max(
                600,
                enemigo.tiempoEnfriamientoLejos / factor
            );
        }
    }
}

const teclas = {};

const teclasMovimiento = [
    "w", "a", "s", "d",
    "arrowup", "arrowdown",
    "arrowleft", "arrowright"
];

document.addEventListener("keydown", function (event) {
        if (juegoPausado) return;
    const tecla = event.key.toLowerCase();
        if (tecla === "e" && !event.repeat) {
        abrirCofre();
    }

    if (teclasMovimiento.includes(tecla)) {
        event.preventDefault();
        teclas[tecla] = true;
    }
});

document.addEventListener("keyup", function (event) {
    teclas[event.key.toLowerCase()] = false;
});

function limpiarTeclas() {
    Object.keys(teclas).forEach(tecla => {
        teclas[tecla] = false;
    });
}

window.addEventListener("blur", limpiarTeclas);

document.addEventListener("visibilitychange", function () {
    limpiarTeclas();
});


function recibirDano(cantidad) {

    if (modoInfinito) {
        cantidad += Math.floor(dificultadInfinita() / 3);
    }
    const ahora = tiempoJuego();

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

    esperarJuego(function () {
        jugador.classList.remove("herido");
    }, 1000);
}



function hayColision(nuevoX, nuevoY) {
    return enemigos.some(function (enemigo) {
                if (enemigo.vida <= 0) {
                    return false;
                }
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
                if (otro.vida <= 0) {
                    return false;
                }
        if (otro === enemigo) {
            return false;
        }

        const dx = Math.abs(nuevoX - otro.x);
        const dy = Math.abs(nuevoY - otro.y);

        return dx < 3 && dy < 3;
    });
}


function lanzarBolaNieve(enemigo) {
    let dx = (x - enemigo.x) * (1648 / 928);
    let dy = y - enemigo.y;

    if (Math.hypot(dx, dy) > enemigo.radioAtaque) {
        const angulo = Math.random() * Math.PI * 2;

        dx = Math.cos(angulo);
        dy = Math.sin(angulo);
    }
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


function patrullarEnemigo(enemigo) {
    const dx = enemigo.destinoX - enemigo.x;
        const dy = enemigo.destinoY - enemigo.y;
        const distancia = Math.hypot(dx, dy);

        if (distancia < 0.5) {
            enemigo.destinoX = 15 + Math.random() * 70;
            enemigo.destinoY = 25 + Math.random() * 57;
        } else {
            enemigo.x += (dx / distancia) * 0.06;
            enemigo.y += (dy / distancia) * 0.06;

            if (dx < 0) {
                enemigo.elemento.querySelector("img").style.transform = "scaleX(-1)";
            }
            if (dx > 0) {
                enemigo.elemento.querySelector("img").style.transform = "scaleX(1)";
            }
        }
        enemigo.elemento.style.left = enemigo.x + "%";
        enemigo.elemento.style.top = enemigo.y + "%";
}


function soltarMonedas(enemigo) {
    if (!salaTieneMoneda || monedaSoltada) {
        return;
    }

    monedaSoltada = true;

    const moneda = document.createElement("div");
    moneda.classList.add("moneda");

    moneda.style.left = enemigo.x + "%";
    moneda.style.top = enemigo.y + "%";

    document.getElementById("mazmorra").appendChild(moneda);

    monedasSuelo.push({
        elemento: moneda,
        x: enemigo.x,
        y: enemigo.y
    });
}


function actualizarMonedas() {
    const indicador = document.getElementById("cantidadMonedas");

    if (indicador) {
        indicador.textContent = monedasJugador;
    }
}



const radioAtraccion = 25;
const velocidadAtraccion = 0.65;

function atraerObjeto(objeto) {
    const dx = (x - objeto.x) * (1648 / 928);
    const dy = y - objeto.y;
    const distancia = Math.hypot(dx, dy);

    objeto.atrayendo = distancia <= radioAtraccion;

    if (objeto.atrayendo && distancia > 2) {
        const paso = Math.min(velocidadAtraccion, distancia);

        objeto.x += (dx / distancia) * paso * (928 / 1648);
        objeto.y += (dy / distancia) * paso;

        objeto.elemento.style.left = objeto.x + "%";
        objeto.elemento.style.top = objeto.y + "%";
    }
}



function recogerMonedas() {
    for (let i = monedasSuelo.length - 1; i >= 0; i--) {
        const moneda = monedasSuelo[i];
        atraerObjeto(moneda);

        const distancia = Math.hypot(
            (x - moneda.x) * (1648 / 928),
            y - moneda.y
        );

        if (distancia <= 2) {
            monedasJugador++;

            moneda.elemento.remove();
            monedasSuelo.splice(i, 1);

            actualizarMonedas();
        }
    }
}


function soltarEnergia(
    enemigo,
    cantidad = 3 + Math.floor(Math.random() * 4)
) {

    for (let i = 0; i < cantidad; i++) {
        const orbe = document.createElement("div");
        orbe.classList.add("orbeMana");

        const posicionX = enemigo.x + (Math.random() - 0.5) * 6;
        const posicionY = enemigo.y + (Math.random() - 0.5) * 6;

        orbe.style.left = posicionX + "%";
        orbe.style.top = posicionY + "%";

        document.getElementById("mazmorra").appendChild(orbe);

        energiaSuelo.push({
            elemento: orbe,
            x: posicionX,
            y: posicionY
        });
    }
}


function recogerEnergia() {
    for (let i = energiaSuelo.length - 1; i >= 0; i--) {
        const orbe = energiaSuelo[i];
        atraerObjeto(orbe);

        const distancia = Math.hypot(
            (x - orbe.x) * (1648 / 928),
            y - orbe.y
        );

        if (distancia <= 2) {
            manaJugador = Math.min(
                manaMaximoJugador,
                manaJugador + 15
            );

            orbe.elemento.remove();
            energiaSuelo.splice(i, 1);

            document.getElementById("mana").textContent =
                "◆ " + manaJugador + "/" + manaMaximoJugador;

            document.getElementById("mana").style.backgroundSize =
                (manaJugador / manaMaximoJugador * 100) + "% 100%";
        }
    }
}


function moverEnemigos() {
    enemigos.forEach(function (enemigo) {

        if (enemigo.tipo === "rey_nieves" && enemigo.vida > 0) {
            moverJefe(enemigo);
            return;
        }
        if (enemigo.vida > 0) {
            const ahora = tiempoJuego();

            if (ahora < inicioCombate) {
                patrullarEnemigo(enemigo);
                return;
            }
            if (ahora < inicioCombate + 500) {
                enemigo.elemento.classList.add("preparando");
                return;
            }
            enemigo.elemento.classList.remove("preparando");
        }

        enemigo.y = Math.min(82, enemigo.y);
            if (enemigo.vida <= 0) {
                if (enemigo.estado === "muerto") {
                    return;
                }
                enemigo.estado = "muerto";
                if (enemigo.tipo === "rey_nieves") {
                    document.getElementById("introJefe")?.remove();
                    document.getElementById("hudJefe")?.remove();

                    enemigo.elemento.classList.remove("saltando");

                    document.querySelectorAll(".hieloJefe")
                        .forEach(hielo => hielo.remove());

                    habitacionActual.portalDisponible =
                        tiempoJuego() + 1000;

                    habitacionActual.portalPreparado = false;
                }
                soltarMonedas(enemigo);
                soltarEnergia(enemigo);
                enemigo.elemento.classList.remove("avisar");
                enemigo.elemento.classList.remove("preparando");
                enemigo.elemento.classList.remove("atacar");
                enemigo.elemento.classList.remove("herido");
                enemigo.elemento.classList.add("muerto");
                const salaDeMuerte = habitacionActual;

                const datosRestos = {
                    src: "assets/effects/" + enemigo.tipo + "_muerto.png",
                    left: enemigo.x + "%",
                    top: enemigo.y + "%"
                };

                const restos = document.createElement("img");

                restos.src = datosRestos.src;
                restos.classList.add("restos");
                restos.style.left = datosRestos.left;
                restos.style.top = datosRestos.top;
                restos.style.opacity = "0";

                document.getElementById("mazmorra").appendChild(restos);

                setTimeout(function () {
                    enemigo.elemento.remove();

                    if (!enPasillo && habitacionActual === salaDeMuerte) {
                        restos.style.opacity = "1";
                    }
                }, 500);
                enemigo.elemento.style.zIndex = "1";
                return;
            }
                if (enemigo.vida <= 0) {
                    return;
                }
        const anteriorX = enemigo.x;
        const anteriorY = enemigo.y;
        const distanciaJugador = Math.hypot(
            (x - enemigo.x) * (1648 / 928),
            y - enemigo.y
        );
        

        const ahora = tiempoJuego();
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
            if (enemigo.tipo === "arbol_navidad") {
                if (ahora - enemigo.tiempoEstado >= 500) {
                    enemigo.estado = "enfriamiento";
                    enemigo.tiempoEstado = ahora;
                    enemigo.elemento.classList.remove("atacar");
                    return;
                }
                enemigo.x += enemigo.direccionAtaqueX
                    * enemigo.velocidadEmbestida * (928 / 1648);

                enemigo.y += enemigo.direccionAtaqueY
                    * enemigo.velocidadEmbestida;

                enemigo.x = Math.max(13, Math.min(87, enemigo.x));
                enemigo.y = Math.max(23, Math.min(82, enemigo.y));
            

                enemigo.elemento.style.left = enemigo.x + "%";
                enemigo.elemento.style.top = enemigo.y + "%";

                const distanciaImpacto = Math.hypot(
                    (x - enemigo.x) * (1648 / 928),
                    y - enemigo.y
                );

                if (distanciaImpacto < 6 &&
                    !enemigo.embestidaImpactada) {

                    recibirDano(enemigo.danoEmbestida);
                    enemigo.embestidaImpactada = true;
                }
                return;
            }
            if (ahora - enemigo.tiempoEstado >= 300) {
                enemigo.estado = "enfriamiento";
                enemigo.tiempoEstado = ahora;

                enemigo.elemento.classList.remove("atacar");
            } else {
                if ((enemigo.tipo === "elfo" ||
                    enemigo.tipo === "mimico") &&
                    distanciaJugador <= enemigo.radioAtaque) {
                    recibirDano(1);
                }
            }
            return;
        }


        if (enemigo.estado === "enfriamiento") {
            const tiempoEspera =
                distanciaJugador <= enemigo.radioAtaque
                    ? enemigo.tiempoEnfriamientoCerca
                    : enemigo.tiempoEnfriamientoLejos;

            if (ahora - enemigo.tiempoEstado < tiempoEspera) {
                patrullarEnemigo(enemigo);
                return;
            }
            enemigo.estado = "patrullar";
        }
        if (distanciaJugador <= enemigo.radioAtaque ||
            enemigo.tipo === "muneco_nieve" ||
            enemigo.tipo === "arbol_navidad") {
            enemigo.estado = "avisar";
            enemigo.tiempoEstado = ahora;

            enemigo.elemento.classList.add("avisar");

            if (enemigo.tipo === "arbol_navidad") {
                let dx = (x - enemigo.x) * (1648 / 928);
                let dy = y - enemigo.y;

                if (distanciaJugador > enemigo.radioAtaque) {
                    const angulo = Math.random() * Math.PI * 2;
                    dx = Math.cos(angulo);
                    dy = Math.sin(angulo);
                }
                const distancia = Math.hypot(dx, dy);

                if (distancia > 0) {
                    enemigo.direccionAtaqueX = dx / distancia;
                    enemigo.direccionAtaqueY = dy / distancia;
                } else {
                    enemigo.direccionAtaqueX = 0;
                    enemigo.direccionAtaqueY = 1;
                }
                enemigo.embestidaImpactada = false;
            }
            return;
        }
        if (distanciaJugador < enemigo.radioDeteccion) {
            enemigo.estado = "perseguir";
        } else {
            enemigo.estado = "patrullar";
            patrullarEnemigo(enemigo);
            return;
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

        
    });
}


function comprobarOleadas() {
    if (salaInicial || enPasillo || esperandoOleada ||
        salaCompletada || vidaJugador <= 0 ||
        oleadaActual === 0) {
        return;
    }

    const todosMuertos = enemigos.every(
        enemigo => enemigo.vida <= 0
    );

    if (!todosMuertos) {
        return;
    }

    if (oleadaActual < totalOleadas) {
        esperandoOleada = true;

    setTimeout(function () {
        if (vidaJugador <= 0) return;

        generarEnemigos();
        inicioCombate = tiempoJuego() + 2000;
        esperandoOleada = false;
        }, 2000);


    } else {
        salaCompletada = true;
        habitacionActual.completada = true;

        crearSalaBossFinal();
        generarCofre();

        proyectiles.forEach(p => p.elemento.remove());
        proyectiles.length = 0;

        actualizarPuertas();
        actualizarMapa();
        //actualizarPortal();

        document.getElementById("numeroSala").textContent =
            "Nivel " + nivelActual + "-" +
            subnivelActual + " | Sala completada";
    }
}



function generarCofre() {
    if (habitacionActual.tipo !== "combate" ||
        habitacionActual.cofreGenerado) {
        return;
    }

    habitacionActual.cofreGenerado = true;

    
    habitacionActual.cofre = {
        x: 25 + Math.random() * 50,
        y: 32 + Math.random() * 40,
        abierto: false
    };

    mostrarCofre(true);
}

function mostrarCofre(animar = false) {
    const datos = habitacionActual.cofre;

    if (!datos || enPasillo) {
        return;
    }

    if (document.querySelector(".cofre")) {
        return;
    }

    const cofre = document.createElement("img");

    cofre.src = datos.abierto
        ? "assets/items/cofre_abierto.png"
        : "assets/items/cofre.png";
    cofre.classList.add("cofre");
    if (animar) {
        cofre.classList.add("nuevo");
    }

    cofre.style.left = datos.x + "%";
    cofre.style.top = datos.y + "%";

    document.getElementById("mazmorra").appendChild(cofre);
}



function actualizarAvisoCofre() {

    let aviso = document.getElementById("avisoCofre");

    if (!aviso) {
        aviso = document.createElement("div");
        aviso.id = "avisoCofre";
        aviso.textContent = "E - Abrir cofre";

        document.getElementById("mazmorra")
            .appendChild(aviso);
    }

    aviso.hidden = true;
    if (Number(localStorage.getItem("cofresAprendidos") || 0) >= 2) {
        return;
    }

    const cofre = habitacionActual?.cofre;

    if (
        juegoPausado ||
        partidaTerminada ||
        enPasillo ||
        vidaJugador <= 0 ||
        !cofre ||
        cofre.abierto ||
        !document.querySelector(".cofre")
    ) {
        return;
    }

    const distancia = Math.hypot(
        (x - cofre.x) * (1648 / 928),
        y - cofre.y
    );

    if (distancia <= 12) {
        aviso.hidden = false;
        aviso.style.left = cofre.x + "%";
        aviso.style.top = (cofre.y - 6) + "%";
    }
}



function abrirCofre() {
    if (enPasillo || vidaJugador <= 0) {
        return;
    }

    const cofre = habitacionActual.cofre;

    if (!cofre || cofre.abierto) {
        return;
    }

    const distancia = Math.hypot(
        (x - cofre.x) * (1648 / 928),
        y - cofre.y
    );

    if (distancia > 12) {
        return;
    }

    const imagenCofre = document.querySelector(".cofre");

    if (!imagenCofre) {
        return;
    }

    cofre.abierto = true;
    const aprendidos = Number(
        localStorage.getItem("cofresAprendidos") || 0
    );

    if (aprendidos < 2) {
        localStorage.setItem("cofresAprendidos", aprendidos + 1);
    }

    imagenCofre.src = "assets/items/cofre_abierto.png";

    const azar = Math.random();
    let tipo;

    if (habitacionActual.id === 1 && armaActual === null) {
        tipo = "unicornio";
    } else if (azar < 0.40) {
        tipo = "unicornio";
    } else if (azar < 0.60) {
        tipo = "pocion_vida";
    } else if (azar < 0.80) {
        tipo = "pocion_mana";
    } else {
        tipo = "mejora";
    }

    const objeto = {
        tipo: tipo,
        x: cofre.x,
        y: cofre.y + 8
    };

    habitacionActual.objetosGuardados.push(objeto);

    mostrarObjeto(objeto);
}

function mostrarObjeto(objeto) {
    const imagen = document.createElement("img");

    imagen.src = objeto.tipo === "unicornio"
        ? "assets/weapons/unicornio.png"
        : "assets/items/" + objeto.tipo + ".png";
    imagen.classList.add("objetoSuelo");
    imagen.style.zIndex = "6";

    imagen.onerror = function () {
        console.error("Error al cargar:", imagen.src);
    };

    imagen.style.left = objeto.x + "%";
    imagen.style.top = objeto.y + "%";

    objeto.elemento = imagen;

    document.getElementById("mazmorra").appendChild(imagen);
}



function usarObjeto(tipo) {
    if (tipo === "unicornio") {
        armaActual = "unicornio";
        return;
    }
    if (tipo === "pocion_vida") {
        vidaJugador = Math.min(
            vidaMaximaJugador,
            vidaJugador + 3
        );
    } else if (tipo === "pocion_mana") {
        manaJugador = Math.min(
            manaMaximoJugador,
            manaJugador + 150
        );
    } else if (tipo === "mejora") {
        if (Math.random() < 0.5) {
            vidaMaximaJugador += 3;
            vidaJugador += 3;
        } else {
            manaMaximoJugador += 200;
            manaJugador += 200;
        }
    }

    document.getElementById("vida").textContent =
        "♥ " + vidaJugador + "/" + vidaMaximaJugador;

    document.getElementById("vida").style.backgroundSize =
        (vidaJugador / vidaMaximaJugador * 100) + "% 100%";

    document.getElementById("mana").textContent =
        "◆ " + manaJugador + "/" + manaMaximoJugador;

    document.getElementById("mana").style.backgroundSize =
        (manaJugador / manaMaximoJugador * 100) + "% 100%";
}



function recogerObjetos() {
    if (enPasillo || vidaJugador <= 0) {
        return;
    }

    const objetos = habitacionActual.objetosGuardados;

    for (let i = objetos.length - 1; i >= 0; i--) {
        const objeto = objetos[i];

        const distancia = Math.hypot(
            (x - objeto.x) * (1648 / 928),
            y - objeto.y
        );

        if (distancia <= 4) {
            usarObjeto(objeto.tipo);

            objeto.elemento?.remove();
            objetos.splice(i, 1);
        }
    }
}



function calcularRebotesLaser(origenX, origenY, dx, dy) {
    const minX = 13;
    const maxX = 87;
    const minY = 23;
    const maxY = 82;

    const segmentos = [];

    for (let i = 0; i <= maxRebotesLaser; i++) {
        const tx = dx > 0
            ? (maxX - origenX) / dx
            : dx < 0
                ? (minX - origenX) / dx
                : Infinity;

        const ty = dy > 0
            ? (maxY - origenY) / dy
            : dy < 0
                ? (minY - origenY) / dy
                : Infinity;

        const distancia = Math.min(tx, ty);

        if (!Number.isFinite(distancia)) {
            break;
        }

        const finalX = origenX + dx * distancia;
        const finalY = origenY + dy * distancia;

        segmentos.push({
            x1: origenX,
            y1: origenY,
            x2: finalX,
            y2: finalY
        });

        if (Math.abs(tx - distancia) < 0.0001) {
            dx = -dx;
        }

        if (Math.abs(ty - distancia) < 0.0001) {
            dy = -dy;
        }

        origenX = finalX;
        origenY = finalY;
    }

    return segmentos;
}
const coloresLaser = [
    "#ff3030",
    "#ff932b",
    "#ffff36",
    "#45ef48",
    "#38e5ff",
    "#376aff",
    "#ba46ff"
];



function mostrarArmaJugador() {
    let arma = document.getElementById("armaJugador");

    if (armaActual !== "unicornio" || vidaJugador <= 0) {
        arma?.remove();
        return;
    }

    if (!arma) {
        arma = document.createElement("img");
        arma.id = "armaJugador";
        arma.src = "assets/weapons/unicornio.png";

        document.getElementById("mazmorra").appendChild(arma);
    }

    const rect = document.getElementById("mazmorra")
        .getBoundingClientRect();

    const angulo = Math.atan2(
        ratonY - rect.top - y * rect.height / 100,
        ratonX - rect.left - x * rect.width / 100
    );

    arma.style.left = (x + Math.cos(angulo) * 3) + "%";
    arma.style.top = (y + Math.sin(angulo) * 5) + "%";

    arma.style.transform =
        "translate(-50%, -50%) rotate(" + angulo + "rad)";
}


function dibujarLaser(segmentos) {
    let laser = document.getElementById("laserArcoiris");

    if (!laser) {
        laser = document.createElementNS(
            "http://www.w3.org/2000/svg", "svg"
        );

        laser.id = "laserArcoiris";
        laser.setAttribute("viewBox", "0 0 1648 928");

        document.getElementById("mazmorra").appendChild(laser);
    }

    let contenido = "";

    segmentos.forEach(segmento => {
        const x1 = segmento.x1 * 16.48;
        const y1 = segmento.y1 * 9.28;
        const x2 = segmento.x2 * 16.48;
        const y2 = segmento.y2 * 9.28;

        const angulo = Math.atan2(y2 - y1, x2 - x1);

        coloresLaser.forEach((color, i) => {
            const desplazamiento = (i - 3) * 6;

            const ox = -Math.sin(angulo) * desplazamiento;
            const oy = Math.cos(angulo) * desplazamiento;

            contenido += `
                <line
                    x1="${x1 + ox}"
                    y1="${y1 + oy}"
                    x2="${x2 + ox}"
                    y2="${y2 + oy}"
                    stroke="${color}"
                    stroke-width="8"
                    stroke-linecap="round"
                />
            `;
        });
    });

    laser.innerHTML = contenido;
}


function distanciaAlLaser(enemigo, segmento) {
    const px = enemigo.x * 16.48;
    const py = enemigo.y * 9.28;

    const ax = segmento.x1 * 16.48;
    const ay = segmento.y1 * 9.28;

    const bx = segmento.x2 * 16.48;
    const by = segmento.y2 * 9.28;

    const dx = bx - ax;
    const dy = by - ay;

    const longitud = dx * dx + dy * dy;

    if (longitud === 0) {
        return Math.hypot(px - ax, py - ay);
    }

    const t = Math.max(0, Math.min(1,
        ((px - ax) * dx + (py - ay) * dy) / longitud
    ));

    return Math.hypot(
        px - (ax + t * dx),
        py - (ay + t * dy)
    );
}



function actualizarLaser() {
    if (
        armaActual !== "unicornio" ||
        !ratonPulsado ||
        manaJugador <= 0 ||
        vidaJugador <= 0 ||
        enPasillo ||
        salaInicial ||
        introduccionJefeActiva()
    ) {
        document.getElementById("laserArcoiris")?.remove();
        return;
    }

    const rect = document.getElementById("mazmorra")
        .getBoundingClientRect();

    const angulo = Math.atan2(
        ratonY - rect.top - y * rect.height / 100,
        ratonX - rect.left - x * rect.width / 100
    );

    const dx = Math.cos(angulo) * (928 / 1648);
    const dy = Math.sin(angulo);

    const origenX = Math.max(13, Math.min(87, x + dx * 9));
    const origenY = Math.max(23, Math.min(82, y + dy * 9));

    const segmentos = calcularRebotesLaser(
        origenX,
        origenY,
        dx,
        dy
    );

    dibujarLaser(segmentos);

    const ahora = tiempoJuego();

    if (ahora - ultimoDanoLaser < intervaloLaser) {
        return;
    }

    ultimoDanoLaser = ahora;

    manaJugador = Math.max(0, manaJugador - costeLaser);

    document.getElementById("mana").textContent =
        "◆ " + manaJugador + "/" + manaMaximoJugador;

    document.getElementById("mana").style.backgroundSize =
        (manaJugador / manaMaximoJugador * 100) + "% 100%";

    enemigos.forEach(enemigo => {
        if (enemigo.vida <= 0) {
            return;
        }

        const impacto = segmentos.some(segmento =>
            distanciaAlLaser(enemigo, segmento) <= 35
        );

        if (impacto) {
            enemigo.vida = Math.max(
                0,
                enemigo.vida - danoLaser
            );

            enemigo.elemento.classList.add("herido");

            enemigo.elemento.querySelector(".vidaActual")
                .style.width =
                (enemigo.vida / enemigo.vidaMaxima * 100) + "%";
        }
    });
}



function actualizarPortal() {
    const portal = document.getElementById("portal");

    const portalBoss =
        habitacionActual.tipo === "boss" &&
        habitacionActual.completada &&
        tiempoJuego() >= habitacionActual.portalDisponible;

    if (
        enPasillo ||
        (habitacionActual.tipo !== "portal" && !portalBoss) ||
        vidaJugador <= 0
    ) {
        portal?.remove();
        return;
    }

    if (!portal) {
        const nuevoPortal = document.createElement("div");

        nuevoPortal.id = "portal";

        document.getElementById("mazmorra")
            .appendChild(nuevoPortal);
    }

    const distancia = Math.hypot(
        (x - 50) * (1648 / 928),
        y - 50
    );

    if (portalBoss && !habitacionActual.portalPreparado) {
        if (distancia > 5) {
            habitacionActual.portalPreparado = true;
        }

        return;
    }

    if (distancia <= 5) {
        siguienteNivel();
    }
}



let partidaTerminada = false;
const victoria = document.getElementById("victoria");

document.getElementById("volverLobby")
    .addEventListener("click", function () {
        window.location.href = "lobby.html";
    });

victoria.addEventListener("cancel", function (event) {
    event.preventDefault();
});

function siguienteNivel() {
    if (partidaTerminada) {
        return;
    }

    if (subnivelActual >= 5 && !modoInfinito) {
        partidaTerminada = true;
        ratonPulsado = false;

        guardarMonedasPartida();

        document.getElementById("monedasGanadas").textContent =
            monedasJugador;

        document.getElementById("totalVictoria").textContent =
            localStorage.getItem("monedasTotales") || 0;

        sessionStorage.setItem("monedasRescate", monedasJugador);

        window.location.href = "rescate.html";

        return;
    }

    if (modoInfinito) {

        const record = Number(
            localStorage.getItem("recordInfinito") || 0
        );

        localStorage.setItem(
            "recordInfinito",
            Math.max(record, dificultadInfinita() + 1)
        );
    }

    if (modoInfinito && subnivelActual >= 5) {
        nivelActual++;
        subnivelActual = 1;
    } else {
        subnivelActual++;
    }

    limpiarSala();

    document.getElementById("portal")?.remove();
    document.getElementById("laserArcoiris")?.remove();

    ratonPulsado = false;

    salaInicial = true;
    enPasillo = false;
    salaCompletada = true;

    numeroHabitacion = 0;
    oleadaActual = 0;
    esperandoOleada = false;

    inicioCombate = Infinity;

    x = 50;
    y = 65;

    const sala = document.getElementById("mazmorra");

    sala.classList.remove("pasillo", "horizontal");

    sala.style.backgroundImage =
        'url("assets/backgrounds/mazmorra.png")';

    generarMapa();
    actualizarPuertas();
    actualizarMapa();

    document.getElementById("numeroSala").textContent =
        "Nivel " + nivelActual + "-" +
        subnivelActual + " | Sala inicial";

    jugador.style.left = x + "%";
    jugador.style.top = y + "%";
}



function recuperarEscudo() {
    const ahora = tiempoJuego();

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


function crearHabitacion(id, x, y, tipo) {
    return {
        id: id,
        x: x,
        y: y,
        tipo: tipo,
        visitada: false,
        completada: false,
        salidas: {},
        restosGuardados: [],
        monedasGuardadas: [],
        energiaGuardada: [],
        cofreGenerado: false,
        cofre: null,
        objetosGuardados: []
    };
}
function buscarHabitacion(x, y) {
    return habitaciones.find(
        habitacion => habitacion.x === x &&
                      habitacion.y === y
    );
}
function direccionOpuesta(direccion) {
    const opuestas = {
        arriba: "abajo",
        abajo: "arriba",
        izquierda: "derecha",
        derecha: "izquierda"
    };

    return opuestas[direccion];
}


function esNivelBoss() {
    return subnivelActual === 5;
}



function conservaEspacioBoss(nuevoX, nuevoY) {
    const salas = [
        ...habitaciones,
        { x: nuevoX, y: nuevoY, tipo: "combate" }
    ];

    return salas.filter(h => h.tipo === "combate")
        .every(h => direcciones.some(direccion => {
            const m = movimientosMapa[direccion];

            return !salas.some(otra =>
                otra.x === h.x + m.x &&
                otra.y === h.y + m.y
            );
        }));
}


function crearSalaBossFinal() {
    if (
        !esNivelBoss() ||
        habitacionActual.tipo !== "combate" ||
        habitaciones.some(h => h.tipo === "boss") ||
        habitaciones.some(h =>
            h.tipo === "combate" && !h.completada
        )
    ) {
        return;
    }

    const disponibles = direcciones.filter(direccion => {
        const m = movimientosMapa[direccion];

        return !buscarHabitacion(
            habitacionActual.x + m.x,
            habitacionActual.y + m.y
        );
    });

    if (disponibles.length === 0) return;

    const direccion = disponibles[
        Math.floor(Math.random() * disponibles.length)
    ];

    const m = movimientosMapa[direccion];

    const nueva = crearHabitacion(
        maximoHabitaciones,
        habitacionActual.x + m.x,
        habitacionActual.y + m.y,
        "boss"
    );

    habitacionActual.salidas[direccion] = nueva.id;

    nueva.salidas[direccionOpuesta(direccion)] =
        habitacionActual.id;

    habitaciones.push(nueva);
}


function generarMapa() {
    habitaciones = [];
    maximoHabitaciones = 5 + Math.floor(Math.random() * 3);

    const inicial = crearHabitacion(0, 0, 0, "inicio");

    inicial.visitada = true;
    inicial.completada = true;

    habitaciones.push(inicial);
    
    const limiteHabitaciones = esNivelBoss()
        ? maximoHabitaciones - 1
        : maximoHabitaciones;

    for (let id = 1; id <= limiteHabitaciones; id++) {
        const opciones = [];

        habitaciones.forEach(origen => {
            const limite = origen.id === 0 ? 1 : 3;

            if (Object.keys(origen.salidas).length >= limite) {
                return;
            }

            direcciones.forEach(direccion => {
                if (origen.id === 0 && direccion !== "arriba") {
                    return;
                }

                const movimiento = movimientosMapa[direccion];

                const nuevoX = origen.x + movimiento.x;
                const nuevoY = origen.y + movimiento.y;

                if (
                    !buscarHabitacion(nuevoX, nuevoY) &&
                    (!esNivelBoss() || conservaEspacioBoss(nuevoX, nuevoY))
                ) {
                    opciones.push({
                        origen,
                        direccion,
                        x: nuevoX,
                        y: nuevoY
                    });
                }
            });
        });

        const opcion = opciones[
            Math.floor(Math.random() * opciones.length)
        ];

        const nueva = crearHabitacion(
            id,
            opcion.x,
            opcion.y,
            id === maximoHabitaciones
                ? (esNivelBoss() ? "boss" : "portal")
                : "combate"
        );
        if (nueva.tipo === "portal") {
            nueva.completada = true;
        }

        opcion.origen.salidas[opcion.direccion] = nueva.id;

        nueva.salidas[direccionOpuesta(opcion.direccion)] =
            opcion.origen.id;

        habitaciones.push(nueva);
    }

    habitacionActual = inicial;
}


function actualizarMapa() {
    const mapa = document.getElementById("mapa");

    const portalDesbloqueado = habitaciones.every(
        h => h.tipo !== "combate" || h.completada
    );

    const visibles = habitaciones.filter(h => {
        if (h.tipo === "portal" || h.tipo === "boss") {
            return portalDesbloqueado;
        }

        return h.visitada ||
            habitaciones.some(otra =>
                otra.visitada &&
                otra.completada &&
                Object.values(otra.salidas).includes(h.id)
            );
    });

    let contenido = "";

    function posicion(h) {
        return {
            x: 120 + h.x * 32,
            y: 120 + h.y * 32
        };
    }

    visibles.forEach(h => {
        const a = posicion(h);

        Object.values(h.salidas).forEach(id => {
            const otra = visibles.find(s => s.id === id);

            if (!otra || h.id >= otra.id) return;
            if (!h.completada && !otra.completada) return;

            const b = posicion(otra);

            contenido += `
                <line x1="${a.x}" y1="${a.y}"
                      x2="${b.x}" y2="${b.y}"
                      stroke="#92949c"
                      stroke-width="7"/>
            `;
        });
    });

    visibles.forEach(h => {
        const p = posicion(h);

        contenido += `
            <rect x="${p.x - 11}"
                  y="${p.y - 11}"
                  width="22" height="22"
                  fill="${h.visitada ? "#a6a8ad" : "#51465d"}"/>
        `;

        if (h.tipo === "inicio") {
            contenido += `
                <path d="M${p.x - 8} ${p.y}
                         l8 -8 l8 8 v8
                         h-5 v-6 h-6 v6 h-5 Z"
                      fill="#45e86c"/>
            `;
        }

        if (h.tipo === "boss") {
            contenido += `
                <path d="
                    M${p.x - 8} ${p.y - 6}
                    h3 v4 h3 v-6 h4
                    v6 h3 v-4 h3 v11
                    h-16 Z"
                    fill="#c77dff"/>

                <rect x="${p.x - 8}"
                    y="${p.y + 6}"
                    width="16" height="2"
                    fill="#9b42df"/>
            `;
        }
        if (h.tipo === "portal" && portalDesbloqueado) {
            contenido += `
                <ellipse cx="${p.x}" cy="${p.y}"
                         rx="6" ry="9"
                         fill="#326eb8"
                         stroke="#83c7ff"
                         stroke-width="3"/>
            `;
        }

        if (h.id === habitacionActual.id) {
            contenido += `
                <path d="
                    M${p.x - 15} ${p.y - 8} v-7 h7
                    M${p.x + 8} ${p.y - 15} h7 v7
                    M${p.x - 15} ${p.y + 8} v7 h7
                    M${p.x + 8} ${p.y + 15} h7 v-7"
                    fill="none"
                    stroke="white"
                    stroke-width="2.5"/>
            `;
        }
    });

    const xs = visibles.map(h => posicion(h).x);
    const ys = visibles.map(h => posicion(h).y);

    const ancho = Math.max(240, Math.max(...xs) - Math.min(...xs) + 40);
    const alto = Math.max(240, Math.max(...ys) - Math.min(...ys) + 40);

    const centroX = (Math.min(...xs) + Math.max(...xs)) / 2;
    const centroY = (Math.min(...ys) + Math.max(...ys)) / 2;

    mapa.innerHTML = `
        <svg viewBox="${centroX - ancho / 2}
                      ${centroY - alto / 2}
                      ${ancho} ${alto}">
            ${contenido}
        </svg>
    `;
}



function salidaAbierta(direccion) {
    const idDestino = habitacionActual.salidas[direccion];

    if (!habitacionActual.completada ||
        idDestino === undefined) {
        return false;
    }

    const destino = habitaciones.find(
        h => h.id === idDestino
    );

    if (destino.tipo === "portal" || destino.tipo === "boss") {
        return habitaciones.every(h =>
            h.tipo !== "combate" || h.completada
        );
    }

    return true;
}



function actualizarPuertas() {
    document.getElementById("salidaArriba").style.display =
        salidaAbierta("arriba") ? "block" : "none";

    document.getElementById("cierreAbajo").style.display =
        salidaAbierta("abajo") ? "none" : "block";

    document.getElementById("cierreIzquierda").style.display =
        salidaAbierta("izquierda") ? "none" : "block";

    document.getElementById("cierreDerecha").style.display =
        salidaAbierta("derecha") ? "none" : "block";
}



function guardarObjetosSala() {
    habitacionActual.restosGuardados = Array.from(
        document.querySelectorAll(".restos")
    ).map(resto => ({
        src: resto.getAttribute("src"),
        left: resto.style.left,
        top: resto.style.top
    }));

    habitacionActual.monedasGuardadas =
        monedasSuelo.map(moneda => ({
            x: moneda.x,
            y: moneda.y
        }));

    habitacionActual.energiaGuardada =
        energiaSuelo.map(orbe => ({
            x: orbe.x,
            y: orbe.y
        }));
}


function restaurarObjetosSala() {
    const sala = document.getElementById("mazmorra");
    mostrarCofre();

    habitacionActual.objetosGuardados.forEach(objeto => {
        if (!objeto.elemento?.isConnected) {
            mostrarObjeto(objeto);
        }
    });

    habitacionActual.restosGuardados.forEach(datos => {
        const resto = document.createElement("img");

        resto.src = datos.src;
        resto.classList.add("restos");
        resto.style.left = datos.left;
        resto.style.top = datos.top;

        sala.appendChild(resto);
    });

    habitacionActual.monedasGuardadas.forEach(datos => {
        const moneda = document.createElement("div");

        moneda.classList.add("moneda");
        moneda.style.left = datos.x + "%";
        moneda.style.top = datos.y + "%";

        sala.appendChild(moneda);

        monedasSuelo.push({
            elemento: moneda,
            x: datos.x,
            y: datos.y
        });
    });

    habitacionActual.energiaGuardada.forEach(datos => {
        const orbe = document.createElement("div");

        orbe.classList.add("orbeMana");
        orbe.style.left = datos.x + "%";
        orbe.style.top = datos.y + "%";

        sala.appendChild(orbe);

        energiaSuelo.push({
            elemento: orbe,
            x: datos.x,
            y: datos.y
        });
    });
}


function limpiarSala() {
    document.getElementById("introJefe")?.remove();
    document.getElementById("hudJefe")?.remove();

    document.querySelectorAll(".hieloJefe")
        .forEach(hielo => hielo.remove());
    document.querySelectorAll(".cofre, .objetoSuelo")
        .forEach(elemento => elemento.remove());
    monedasSuelo.forEach(moneda => moneda.elemento.remove());
    energiaSuelo.forEach(orbe => orbe.elemento.remove());
    proyectiles.forEach(p => p.elemento.remove());
    enemigos.forEach(enemigo => enemigo.elemento.remove());

    document.querySelectorAll(".restos, .moneda, .orbeMana, .bolaNieve")
        .forEach(elemento => elemento.remove());

    enemigos.length = 0;
    proyectiles.length = 0;
    monedasSuelo.length = 0;
    energiaSuelo.length = 0;

    contenedorEnemigos.innerHTML = "";
}

function moverJugador() {
    actualizarAvisoCofre();
    if (juegoPausado) {
        requestAnimationFrame(moverJugador);
        return;
    }

    if (partidaTerminada) {
        return;
    }
if (vidaJugador <= 0) {
    document.getElementById("laserArcoiris")?.remove();
    document.getElementById("armaJugador")?.remove();

    ratonPulsado = false;

    jugador.classList.remove("herido");
    jugador.classList.add("muerto");

    guardarMonedasPartida();

    setTimeout(function () {
        window.location.href = "lobby.html";
    }, 1500);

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

    
    if (salaInicial) {
        x = Math.max(37, Math.min(57, x));
        y = Math.max(15, Math.min(76, y));

        if (y < 27) {
            x = Math.max(47, Math.min(53, x));
        }

        if (y <= 15) {
            salaInicial = false;
            enPasillo = true;
            direccionPasillo = "arriba";

            document.getElementById("mazmorra")
                .classList.add("pasillo");
                document.getElementById("mazmorra").style.backgroundImage =
                    'url("assets/maps/pasillo_vertical.png")';

            document.getElementById("numeroSala")
                .textContent = "Nivel " + nivelActual + "-" + subnivelActual;

            x = 50;
            y = 65;
        }

    } else if (enPasillo) {
        const regresar =
            (direccionPasillo === "arriba" && y >= 67) ||
            (direccionPasillo === "abajo" && y <= 32) ||
            (direccionPasillo === "derecha" && x <= 32) ||
            (direccionPasillo === "izquierda" && x >= 68);

        if (regresar) {
            limpiarSala();

            enPasillo = false;
            salaInicial = habitacionActual.tipo === "inicio";
            salaCompletada = habitacionActual.completada;

            const sala = document.getElementById("mazmorra");

            sala.classList.remove("pasillo", "horizontal");

            sala.style.backgroundImage =
                'url("assets/backgrounds/mazmorra.png")';

            if (direccionPasillo === "arriba") {
                x = 50;
                y = 30;
            } else if (direccionPasillo === "abajo") {
                x = 50;
                y = 73;
            } else if (direccionPasillo === "derecha") {
                x = 82;
                y = 50;
            } else {
                x = 18;
                y = 50;
            }

            actualizarPuertas();
            actualizarMapa();
            restaurarObjetosSala();

            document.getElementById("numeroSala").textContent =
                salaInicial
                    ? "Nivel " + nivelActual + "-" +
subnivelActual + " | Sala inicial"
                    : "Nivel " + nivelActual + "-" +
                    subnivelActual + " | Sala completada";

            jugador.style.left = x + "%";
            jugador.style.top = y + "%";

            requestAnimationFrame(moverJugador);
            return;
        }

        if (direccionPasillo === "arriba" ||
            direccionPasillo === "abajo") {

            x = Math.max(49, Math.min(51, x));
            y = Math.max(32, Math.min(67, y));

        } else {

            x = Math.max(32, Math.min(68, x));
            y = Math.max(48, Math.min(50, y));
        }

        if (
            (direccionPasillo === "arriba" && y <= 32) ||
            (direccionPasillo === "abajo" && y >= 67) ||
            (direccionPasillo === "derecha" && x >= 68) ||
            (direccionPasillo === "izquierda" && x <= 32)
        ) {
                
            limpiarSala();
            enPasillo = false;

            document.getElementById("mazmorra")
                .classList.remove("pasillo", "horizontal");
                document.getElementById("mazmorra").style.backgroundImage =
                    'url("assets/backgrounds/mazmorra.png")';

            document.getElementById("salidaArriba")
                .style.display = "none";

            document.getElementById("cierreAbajo")
                .style.display = "block";

            document.getElementById("cierreIzquierda")
                .style.display = "block";

            document.getElementById("cierreDerecha")
                .style.display = "block";

            document.getElementById("numeroSala")
                .textContent = "Nivel " + nivelActual + "-" + subnivelActual;

            if (direccionPasillo === "arriba") {
                x = 50;
                y = 73;
            } else if (direccionPasillo === "abajo") {
                x = 50;
                y = 30;
            } else if (direccionPasillo === "derecha") {
                x = 18;
                y = 50;
            } else if (direccionPasillo === "izquierda") {
                x = 82;
                y = 50;
            }

            const idDestino =
                habitacionActual.salidas[direccionPasillo];

            habitacionActual = habitaciones.find(
                h => h.id === idDestino
            );

            habitacionActual.visitada = true;

            numeroHabitacion = habitacionActual.id;
            salaInicial = false;
            salaCompletada = habitacionActual.completada;

            oleadaActual = 0;
            esperandoOleada = false;

            totalOleadas = 1 + Math.floor(Math.random() * 2);
            salaTieneMoneda = Math.random() < 0.5;
            monedaSoltada = false;

            actualizarPuertas();
            actualizarMapa();
            restaurarObjetosSala();

            salaInicial = habitacionActual.tipo === "inicio";

            if (habitacionActual.tipo === "portal") {
                inicioCombate = Infinity;
                salaCompletada = true;

                document.getElementById("numeroSala").textContent =
                    "Nivel " + nivelActual + "-" +
                    subnivelActual + " | Portal";

            } else if (!habitacionActual.completada) {
                generarEnemigos();
                inicioCombate = tiempoJuego() + 2000;
            } else {
                inicioCombate = Infinity;

                document.getElementById("numeroSala").textContent =
                    salaInicial
                        ? "Nivel " + nivelActual + "-" +
subnivelActual + " | Sala inicial"
                        : "Nivel " + nivelActual + "-" +
                        subnivelActual + " | Sala completada";
            }
        }

    } else {
        let minX = 13;
        let maxX = 87;
        let minY = 23;
        let maxY = 82;
            if (salaCompletada) {
                if (
                    (salidaAbierta("izquierda") && anteriorX < 13) ||
                    (salidaAbierta("derecha") && anteriorX > 87)
                ) {
                    y = Math.max(50, Math.min(58, y));
                }

                if (salidaAbierta("arriba") && x >= 47 && x <= 53) {
                    minY = 15;
                }

                if (salidaAbierta("abajo") && x >= 47 && x <= 53) {
                    maxY = 94;
                }

                if (salidaAbierta("izquierda") && y >= 50 && y <= 58) {
                    minX = 5;
                }

                if (salidaAbierta("derecha") && y >= 50 && y <= 58) {
                    maxX = 95;
                }
            }

            x = Math.max(minX, Math.min(maxX, x));
            y = Math.max(minY, Math.min(maxY, y));

            if (salaCompletada && (
                (salidaAbierta("arriba") && y <= 15) ||
                (salidaAbierta("abajo") && y >= 94) ||
                (salidaAbierta("izquierda") && x <= 5) ||
                (salidaAbierta("derecha") && x >= 95)
            )) {

            direccionPasillo = direcciones.find(direccion =>
                salidaAbierta(direccion) && (
                    (direccion === "arriba" && y <= 15) ||
                    (direccion === "abajo" && y >= 94) ||
                    (direccion === "izquierda" && x <= 5) ||
                    (direccion === "derecha" && x >= 95)
                )
            );
            guardarObjetosSala();

            enPasillo = true;
            inicioCombate = Infinity;

            limpiarSala();

            document.getElementById("mazmorra")
                .classList.add("pasillo");

            if (direccionPasillo === "izquierda" ||
                direccionPasillo === "derecha") {

                document.getElementById("mazmorra")
                    .classList.add("horizontal");

                document.getElementById("mazmorra").style.backgroundImage =
                    'url("assets/maps/pasillo_horizontal.png")';

            } else {
                document.getElementById("mazmorra")
                    .classList.remove("horizontal");

                document.getElementById("mazmorra").style.backgroundImage =
                    'url("assets/maps/pasillo_vertical.png")';
            }

            document.getElementById("numeroSala")
                .textContent = "Nivel " + nivelActual + "-" +
    subnivelActual + " | Pasillo";

            if (direccionPasillo === "arriba") {
                x = 50;
                y = 65;
            } else if (direccionPasillo === "abajo") {
                x = 50;
                y = 35;
            } else if (direccionPasillo === "derecha") {
                x = 33;
                y = 50;
            } else if (direccionPasillo === "izquierda") {
                x = 67;
                y = 50;
            }
        }
    }
    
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
    comprobarOleadas();
    moverProyectiles();
    recuperarEscudo();
    recogerMonedas();
    recogerEnergia();
    recogerObjetos();
    mostrarArmaJugador();
    actualizarLaser();
    actualizarPortal();
    requestAnimationFrame(moverJugador);
    }
    generarMapa();
    actualizarPuertas();
    actualizarMonedas();
    actualizarMapa();

    moverJugador();


const ataque = document.getElementById("ataque");
document.addEventListener("mousemove", function (event) {
    ratonX = event.clientX;
    ratonY = event.clientY;
});

document.addEventListener("mousedown", function (event) {
        if (juegoPausado || event.target.closest("#pausarJuego, dialog")) {
            return;
        }
    if (event.button === 0) {
        ratonPulsado = true;
        ratonX = event.clientX;
        ratonY = event.clientY;
    }
});

document.addEventListener("mouseup", function (event) {
    if (event.button === 0) {
        ratonPulsado = false;
    }
});

window.addEventListener("blur", function () {
    ratonPulsado = false;
});

document.addEventListener("visibilitychange", function () {
    ratonPulsado = false;
});

document.addEventListener("mousedown", function (event) {
        if (juegoPausado || event.target.closest("#pausarJuego, dialog")) {
            return;
        }
    if (armaActual !== null || introduccionJefeActiva()) {
        return;
    }
    const ahora = tiempoJuego();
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
        const distanciaAtaque = rect.height * 0.10;

        ataque.style.left =
            jugadorX + Math.cos(angulo) * distanciaAtaque + "px";

        ataque.style.top =
            jugadorY + Math.sin(angulo) * distanciaAtaque + "px";


            enemigos.forEach(function (enemigo) {
                if (enemigo.vida <= 0) {
                    return;
                }

                const dx = (enemigo.x - x) * (1648 / 928);
                const dy = enemigo.y - y;
                const distancia = Math.hypot(dx, dy);

                const anguloEnemigo = Math.atan2(dy, dx);
                const diferencia = Math.acos(
                    Math.cos(anguloEnemigo - angulo)
                );

                if (distancia <= radioAtaqueJugador &&
                    diferencia <= Math.PI / 2) {
                    enemigo.vida = Math.max(0, enemigo.vida - danoJugador);
                    enemigo.elemento.classList.add("herido");
                    const porcentajeVida =
                        (enemigo.vida / enemigo.vidaMaxima) * 100;

                    enemigo.elemento.querySelector(".vidaActual")
                        .style.width = porcentajeVida + "%";
                }
            });
        ataque.classList.add("activo");

        setTimeout(function () {
            ataque.classList.remove("activo");
        }, 200);
    }
});


function mostrarIntroJefe() {
    const intro = document.createElement("div");

    intro.id = "introJefe";

    intro.innerHTML = `
        <img src="assets/enemies/rey_nieves.png">
        <h2>REY DE LAS NIEVES</h2>
        <p>Guardián del castillo helado</p>
    `;

    document.getElementById("mazmorra").appendChild(intro);

    const hud = document.createElement("div");

    hud.id = "hudJefe";
    hud.style.display = "none";

    hud.innerHTML = `
        <div class="nombreJefe">Rey de las Nieves</div>
        <div class="barraJefe">
            <div id="rellenoJefe"></div>
            <span id="textoJefe">150/150</span>
        </div>
    `;

    document.getElementById("mazmorra").appendChild(hud);
}

function introduccionJefeActiva() {
    return enemigos.some(jefe =>
        jefe.tipo === "rey_nieves" &&
        jefe.vida > 0 &&
        tiempoJuego() < jefe.inicioJefe
    );
}



function lanzarAbanicoJefe(jefe, angulo) {
    for (let i = 0; i < 8; i++) {
        const a = angulo + i * Math.PI / 4;

        const dx = Math.cos(a) * (928 / 1648);
        const dy = Math.sin(a);

        const bola = document.createElement("div");

        bola.classList.add("bolaNieve", "bolaJefe");

        const origenX = jefe.x + dx * 6;
        const origenY = jefe.y + dy * 6;

        bola.style.left = origenX + "%";
        bola.style.top = origenY + "%";

        document.getElementById("mazmorra").appendChild(bola);

        proyectiles.push({
            elemento: bola,
            x: origenX,
            y: origenY,
            vx: dx * 0.48,
            vy: dy * 0.48,
            dano: 2
        });
    }
}




function crearCoposHielo(jefe) {
    jefe.hielos = [];

    const centroX = jefe.x;
    const centroY = jefe.y + 5;

    function colocar(px, py, anillo) {
        if (px < 14 || px > 86 || py < 24 || py > 81) {
            return;
        }

        jefe.hielos.push({
            x: px,
            y: py,
            retraso: anillo * 220,
            elemento: null,
            terminado: false
        });
    }

    colocar(centroX, centroY, 0);

    for (let anillo = 1; anillo <= 4; anillo++) {
        const r = anillo * 7;

        for (let i = 0; i < 8; i++) {
            const a = i * Math.PI / 4;

            colocar(
                centroX + Math.cos(a) * r * (928 / 1648),
                centroY + Math.sin(a) * r,
                anillo
            );
        }
    }
}




function terminarAtaqueJefe(jefe, ahora) {
    jefe.hielos.forEach(hielo => hielo.elemento?.remove());

    jefe.hielos = [];

    jefe.elemento.classList.remove("saltando");

    jefe.faseJefe = "espera";
    jefe.siguienteAtaque = ahora + 2300;
}



function caminarJefe(jefe) {
    const dx = (jefe.destinoX - jefe.x) * (1648 / 928);
    const dy = jefe.destinoY - jefe.y;

    const distancia = Math.hypot(dx, dy);

    if (distancia < 2) {
        jefe.destinoX = 25 + Math.random() * 50;
        jefe.destinoY = 32 + Math.random() * 35;

        return;
    }

    jefe.x += (dx / distancia) * 0.17 * (928 / 1648);
    jefe.y += (dy / distancia) * 0.17;
    if (dx < 0) {
        jefe.elemento.querySelector("img").style.transform =
            "scaleX(-1)";
    }

    if (dx > 0) {
        jefe.elemento.querySelector("img").style.transform =
            "scaleX(1)";
    }

    jefe.elemento.style.left = jefe.x + "%";
    jefe.elemento.style.top = jefe.y + "%";
}



function moverJefe(jefe) {
    const ahora = tiempoJuego();

    if (ahora < jefe.inicioJefe) {
        return;
    }

    document.getElementById("introJefe")?.remove();

    document.getElementById("hudJefe").style.display = "block";

    document.getElementById("rellenoJefe").style.width =
        (jefe.vida / jefe.vidaMaxima * 100) + "%";

    document.getElementById("textoJefe").textContent =
        jefe.vida + "/" + jefe.vidaMaxima;
        const tramos = Math.floor(
            (jefe.vidaMaxima - jefe.vida) / 25
        );

        while ((jefe.recargasMana || 0) < tramos) {
            soltarEnergia(jefe, 3);

            jefe.recargasMana =
                (jefe.recargasMana || 0) + 1;
        }


    if (jefe.faseJefe === "espera") {
        if (ahora < jefe.siguienteAtaque) {
            caminarJefe(jefe);
            return;
        }

        jefe.inicioFase = ahora;

        if (jefe.turnoJefe % 2 === 0) {
            jefe.faseJefe = "tormenta";
            jefe.rondas = 0;
            jefe.proximaRonda = ahora;
        } else {
            jefe.faseJefe = "salto";
            jefe.elemento.classList.add("saltando");
        }

        jefe.turnoJefe++;
    }


    if (jefe.faseJefe === "tormenta") {
        if (ahora >= jefe.proximaRonda) {
            lanzarAbanicoJefe(jefe, jefe.rondas * 0.18);

            jefe.rondas++;
            jefe.proximaRonda = ahora + 180;
        }

        if (jefe.rondas >= 12) {
            terminarAtaqueJefe(jefe, ahora);
        }
    }


    if (jefe.faseJefe === "salto") {
        if (ahora - jefe.inicioFase >= 600) {
            jefe.elemento.classList.remove("saltando");

            crearCoposHielo(jefe);

            jefe.faseJefe = "hielo";
            jefe.inicioFase = ahora;
        }
    }

    if (jefe.faseJefe === "hielo") {
        const transcurrido = ahora - jefe.inicioFase;

        jefe.hielos.forEach(hielo => {
            if (hielo.terminado) {
                return;
            }

            const edad = transcurrido - hielo.retraso;

            if (edad < 0) {
                return;
            }

            if (edad >= 850) {
                hielo.elemento?.remove();
                hielo.terminado = true;
                return;
            }

            if (!hielo.elemento) {
                const elemento = document.createElement("div");

                elemento.classList.add("hieloJefe", "activo");

                elemento.style.left = hielo.x + "%";
                elemento.style.top = hielo.y + "%";

                document.getElementById("mazmorra")
                    .appendChild(elemento);

                hielo.elemento = elemento;
            }

            if (edad >= 650) {
                hielo.elemento.classList.add("desapareciendo");
                return;
            }

            if (edad >= 180) {
                const distancia = Math.hypot(
                    (x - hielo.x) * (1648 / 928),
                    y - hielo.y
                );

                if (distancia < 3.2) {
                    recibirDano(2);
                }
            }
        });

        if (jefe.hielos.every(hielo => hielo.terminado)) {
            terminarAtaqueJefe(jefe, ahora);
        }
    }
}



const menuPausa = document.getElementById("menuPausa");

function pausarPartida() {
    if (
        juegoPausado ||
        partidaTerminada ||
        vidaJugador <= 0 ||
        document.querySelector("dialog[open]")
    ) {
        return;
    }

    inicioPausa = performance.now();
    juegoPausado = true;

    limpiarTeclas();
    ratonPulsado = false;

    document.getElementById("laserArcoiris")?.remove();

    document.getElementById("mazmorra")
        .classList.add("juegoPausado");

    menuPausa.showModal();
}

function continuarPartida() {
    if (!juegoPausado) return;

    tiempoPausado += performance.now() - inicioPausa;
    juegoPausado = false;

    limpiarTeclas();
    ratonPulsado = false;

    document.getElementById("mazmorra")
        .classList.remove("juegoPausado");

    menuPausa.close();
}

document.getElementById("pausarJuego")
    .addEventListener("click", pausarPartida);

document.getElementById("reanudarJuego")
    .addEventListener("click", continuarPartida);

document.addEventListener("keydown", function (event) {
    if (
        event.key === "Escape" &&
        !event.repeat &&
        !document.querySelector("dialog[open]")
    ) {
        event.preventDefault();
        pausarPartida();
    }
});

menuPausa.addEventListener("cancel", function (event) {
    event.preventDefault();
    continuarPartida();
});





const salirAlLobby = document.getElementById("salirAlLobby");

if (localStorage.getItem("llaveRefugio") === "true") {
    salirAlLobby.hidden = false;
}

salirAlLobby.addEventListener("click", function () {

    const salir = confirm(
        "¿Quieres volver al refugio? Se guardarán tus monedas, pero terminará la partida."
    );

    if (salir) {
        guardarMonedasPartida();

        window.location.href = "lobby.html";
    }
});