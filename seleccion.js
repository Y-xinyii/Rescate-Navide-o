const chico = document.getElementById("chico");
const chica = document.getElementById("chica");
const confirmar = document.getElementById("confirmar");

let personajeSeleccionado = null;

chico.addEventListener("click", function () {
    chico.classList.add("seleccionado");
    chica.classList.remove("seleccionado");

    personajeSeleccionado = "chico";
    confirmar.disabled = false;
});

chica.addEventListener("click", function () {
    chica.classList.add("seleccionado");
    chico.classList.remove("seleccionado");

    personajeSeleccionado = "chica";
    confirmar.disabled = false;
});

confirmar.addEventListener("click", function () {
    localStorage.setItem("personaje", personajeSeleccionado);
    console.log("Personaje guardado:", personajeSeleccionado);
    
    window.location.href = "mazmorra.html";
});

confirmar.addEventListener("click", function () {
    localStorage.setItem("personaje", personajeSeleccionado);
    console.log("Personaje guardado:", personajeSeleccionado);
});