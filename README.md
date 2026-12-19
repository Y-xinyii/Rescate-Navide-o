# Rescate Navideño

## Descripción

Rescate Navideño es un videojuego de aventura con temática
navideña. El objetivo principal es rescatar a Papá Noel,
derrotar al Rey de las Nieves y salvar la Navidad.

El jugador debe explorar diferentes mazmorras, enfrentarse
a enemigos, conseguir armas y mejorar sus habilidades.

## Historia

El Rey de las Nieves ha secuestrado a Papá Noel y ha puesto
en peligro la Navidad.

Antes de desaparecer, Papá Noel utilizó su última magia
para convocar al jugador al castillo.

La misión del jugador es derrotar al Rey de las Nieves,
liberar a Papá Noel y salvar la Navidad.

## Tecnologías utilizadas

- HTML5
- CSS3
- JavaScript
- Visual Studio Code
- Git y GitHub

## Cómo ejecutar el juego

Abrir el archivo index.html en un navegador web.

También se puede ejecutar el proyecto utilizando la extensión
Live Server de Visual Studio Code.

## Cómo jugar

En la pantalla inicial, el jugador debe hacer clic en cualquier
parte de la pantalla para continuar.

Después de leer la historia, puede seleccionar su personaje
y comenzar la aventura.

El jugador debe derrotar a los enemigos de las diferentes salas,
abrir cofres, conseguir objetos y avanzar por los niveles.

## Controles

| Tecla | Acción |
|---|---|
| W, A, S, D | Mover al personaje |
| Flechas del teclado | Mover al personaje |
| Clic izquierdo | Atacar |
| Mantener clic izquierdo | Utilizar el arma de maná |
| E | Interactuar y abrir cofres |
| ESC | Pausar o continuar la partida |

## Personajes

El jugador puede elegir entre dos personajes:

- Chico.
- Chica.

Los dos personajes tienen las mismas características.
También es posible cambiar de personaje en el armario
del refugio navideño.

## Enemigos

Durante la aventura aparecen diferentes tipos de enemigos:

- Muñecos de nieve.
- Elfos.
- Árboles de Navidad.
- Mímicos.
- Rey de las Nieves.

Cada enemigo tiene diferentes características y formas
de atacar.

En cada sala de combate pueden aparecer una o dos oleadas
de enemigos de forma aleatoria.

## Sistema de combate

El jugador dispone de tres atributos principales:

- Vida: disminuye cuando el jugador recibe daño sin escudo.
- Escudo: protege al jugador y se recupera con el tiempo.
- Maná: se utiliza para atacar con determinadas armas.

Durante la aventura, el jugador puede conseguir armas,
pociones y otros objetos que le ayudan a sobrevivir.

## Modos de juego

### Modo historia

El objetivo es superar los cinco niveles, derrotar al Rey
de las Nieves y liberar a Papá Noel de su prisión.

Al rescatarlo, Papá Noel invoca su trineo y vuelve a repartir
los regalos.

Antes de marcharse, deja un regalo con una llave mágica
que permite desbloquear el modo infinito.

### Modo infinito

Este modo se desbloquea después de completar la historia.

El jugador puede seguir avanzando por las mazmorras sin
un límite de niveles.

A medida que avanza, los enemigos aumentan en cantidad,
daño y frecuencia de ataque.

También se guarda el récord de niveles superados.

## Refugio navideño

El refugio es un espacio seguro donde el jugador puede:

- Cambiar de personaje.
- Consultar la historia.
- Comprar mejoras en la tienda.
- Consultar los controles.
- Comenzar una nueva partida.
- Acceder al modo infinito después de desbloquearlo.

## Tienda navideña

El jugador puede utilizar las monedas obtenidas durante
las partidas para comprar mejoras permanentes.

| Mejora | Precio |
|---|---|
| Vida +1 | 5 monedas |
| Maná +50 | 6 monedas |
| Escudo +1 | 5 monedas |

Antes de realizar una compra, aparece una ventana de
confirmación para evitar compras accidentales.

## Sistema de guardado

Se utiliza localStorage para guardar los datos del jugador
en el navegador:

- Personaje seleccionado.
- Monedas acumuladas.
- Mejoras compradas.
- Desbloqueo del modo infinito.
- Récord del modo infinito.

De esta forma, algunos datos se mantienen aunque el jugador
cierre el navegador.


### Nota para la competición

Los datos de cada jugador se guardan de forma local en su navegador.

Si varios jugadores utilizan el mismo ordenador, se recomienda
abrir el juego en una ventana de incógnito y cerrar todas las ventanas
de incógnito al finalizar cada partida.

De esta forma, todos los participantes podrán comenzar desde cero
y jugar en igualdad de condiciones.


## Estado del proyecto

Actualmente, el videojuego dispone de una versión funcional
con los siguientes elementos implementados:

- Pantalla inicial con un castillo nevado.
- Animación del título y subtítulo.
- Reproducción de audio en bucle.
- Disminución progresiva del volumen.
- Transición de la pantalla a negro.
- Introducción de la historia.
- Selección de personaje.
- Movimiento y sistema de colisiones.
- Generación aleatoria de mazmorras.
- Minimapa.
- Enemigos y oleadas de combate.
- Armas, cofres y objetos.
- Sistema de vida, escudo y maná.
- Sistema de monedas.
- Refugio y tienda navideña.
- Mejoras permanentes.
- Combate contra el jefe final.
- Rescate de Papá Noel y animación del trineo.
- Modo infinito.
- Sistema de pausa.
- Decoraciones navideñas.

## Posibles mejoras futuras

- Modo multijugador cooperativo.
- Nuevas armas y enemigos.
- Más decoraciones en el refugio.
- Nuevos niveles y jefes.

## Uso de IA

Se ha utilizado ChatGPT como herramienta de apoyo para consultar
conceptos, obtener ejemplos de código HTML, CSS y JavaScript,
resolver errores y recibir sugerencias sobre el diseño del
videojuego.

También se han utilizado herramientas de inteligencia artificial
para generar recursos audiovisuales.

Durante el desarrollo se han realizado pruebas y modificaciones
para adaptar el código y los recursos a las necesidades del
proyecto.