const audio = document.getElementById("audioContinuar");

document.addEventListener("click", function () {
    document.getElementById("pantallaNegra").classList.add("activa");

    const fadeOut = setInterval(function () {

        audio.volume = Math.max(0, audio.volume - 0.05);

        if (audio.volume === 0) {
            audio.pause();
            clearInterval(fadeOut);
        }

    }, 100);

}, { once: true });