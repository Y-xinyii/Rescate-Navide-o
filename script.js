const audio = document.getElementById("audioContinuar");

document.addEventListener("click", function () {
    setTimeout(function () {
        window.location.href = "seleccion.html";
    }, 2000);

    document.getElementById("pantallaNegra").classList.add("activa");

    const fadeOut = setInterval(function () {

        audio.volume = Math.max(0, audio.volume - 0.05);

        if (audio.volume === 0) {
            audio.pause();
            clearInterval(fadeOut);
        }

    }, 100);

}, { once: true });





const nieve = document.querySelector(".nieve");

for (let i = 0; i < 80; i++) {
    const copo = document.createElement("span");

    const tamaño = Math.random() * 5 + 2;
    const duracion = Math.random() * 8 + 5;

    copo.style.width = tamaño + "px";
    copo.style.height = tamaño + "px";
    copo.style.left = Math.random() * 100 + "%";
    copo.style.opacity = Math.random() * 0.7 + 0.3;
    copo.style.animationDuration = duracion + "s";
    copo.style.animationDelay = -Math.random() * duracion + "s";

    nieve.appendChild(copo);
}
console.log(document.querySelectorAll(".nieve span").length);