(function () {

    const personajeJuego = document.getElementById("jugador");

    if (!personajeJuego) return;

    const fotogramas = {};

    function prepararPersonaje(tipo) {

        const imagen = new Image();

        imagen.onload = function () {

            const lienzo = document.createElement("canvas");

            lienzo.width = imagen.width;
            lienzo.height = imagen.height;

            const ctx = lienzo.getContext("2d");

            ctx.drawImage(imagen, 0, 0);

            try {

                const datos = ctx.getImageData(
                    0, 0, imagen.width, imagen.height
                ).data;

                let izquierda = imagen.width;
                let derecha = 0;
                let arriba = imagen.height;
                let abajo = 0;

                for (let y = 0; y < imagen.height; y++) {
                    for (let x = 0; x < imagen.width; x++) {

                        if (datos[(y * imagen.width + x) * 4 + 3] > 128) {
                            izquierda = Math.min(izquierda, x);
                            derecha = Math.max(derecha, x);
                            arriba = Math.min(arriba, y);
                            abajo = Math.max(abajo, y);
                        }
                    }
                }

                const ancho = derecha - izquierda;
                const alto = abajo - arriba;

                const inicioPie = Math.floor(arriba + alto * 0.86);

                function levantarPie(inicio, final) {

                    ctx.clearRect(0, 0, lienzo.width, lienzo.height);
                    ctx.drawImage(imagen, 0, 0);

                    const px = Math.floor(izquierda + ancho * inicio);
                    const pw = Math.ceil(ancho * (final - inicio));
                    const ph = abajo - inicioPie + 1;

                    ctx.clearRect(px, inicioPie, pw, ph);

                    ctx.imageSmoothingEnabled = false;

                    ctx.drawImage(
                        imagen,
                        px, inicioPie, pw, ph,
                        px, inicioPie, pw, ph * 0.6
                    );

                    return lienzo.toDataURL("image/png");
                }

                const ruta = "assets/characters/" + tipo + ".png";

                const pieIzquierdo = tipo === "chico"
                    ? levantarPie(0.25, 0.50)
                    : levantarPie(0.30, 0.52);

                const pieDerecho = levantarPie(0.59, 0.82);

                fotogramas[tipo] = [
                    ruta,
                    pieIzquierdo,
                    ruta,
                    pieDerecho
                ];

            } catch (error) {
                console.log("Animación no disponible");
            }
        };

        imagen.src = "assets/characters/" + tipo + ".png";
    }

    prepararPersonaje("chico");
    prepararPersonaje("chica");

    let ultimaPosicion = "";
    let ultimoMovimiento = 0;

    function animar() {

        const ahora = performance.now();

        const posicion =
            personajeJuego.style.left + "," +
            personajeJuego.style.top;

        if (posicion !== ultimaPosicion) {
            ultimoMovimiento = ahora;
            ultimaPosicion = posicion;
        }

        const tipo = localStorage.getItem("personaje") === "chica"
            ? "chica"
            : "chico";

        const moviendo =
            ahora - ultimoMovimiento < 80 &&
            !document.querySelector("dialog[open]") &&
            !personajeJuego.classList.contains("muerto");

            const direccion = personajeJuego.style.transform
                .includes("scaleX(-1)") ? -1 : 1;

            const inclinacion = moviendo ? 15 : 0;

            personajeJuego.style.transform =
                "translate(-50%, -50%) scaleX(" +
                direccion + ") rotate(" + inclinacion + "deg)";
        let ruta = "assets/characters/" + tipo + ".png";

        if (moviendo && fotogramas[tipo]) {

            const numero = Math.floor(ahora / 110) % 4;

            ruta = fotogramas[tipo][numero];
        }

        if (personajeJuego.getAttribute("src") !== ruta) {
            personajeJuego.src = ruta;
        }

        requestAnimationFrame(animar);
    }

    requestAnimationFrame(animar);

})();