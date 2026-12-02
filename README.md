# PokéBattle

**Enunciado escogido: Opción A (PokéBattle)**

Aplicación web de batallas Pokémon por turnos contra una IA. SPA de un solo `index.html`, HTML/CSS/JavaScript puro, sin backend ni librerías. Los datos vienen de la PokéAPI y todo se guarda en `localStorage`.

**Repositorio público de GitHub:** https://github.com/msolisal01/pokebattle

## ¿Cómo correr el proyecto?

1. Descomprimir el ZIP.
2. Abrir `index.html` en el navegador (requiere conexión a internet para consultar la PokéAPI).

## Estructura

```
index.html        Las 4 vistas (Inicio/perfiles, Equipos, Buscador, Duelo)
css/estilos.css   Estilos propios: custom properties, Flexbox/Grid, breakpoints (600, 900 y 1300px)
js/storage.js     Único archivo que usa localStorage
js/api.js         fetch a la PokéAPI, elección de movimientos y caché
js/ui.js          Crea y cambia elementos del DOM
js/app.js         Estado, validaciones, eventos, navegación y lógica de batalla
img/              logo.png y sin_sprite.png (imagen de respaldo)
```

## Endpoints de la PokéAPI usados

- `GET https://pokeapi.co/api/v2/pokemon/{nombre o número}`: sprite, tipos, stats y lista de movimientos.

- `GET https://pokeapi.co/api/v2/move/{nombre o número}`: poder, precisión y tipo de movimiento.

Cada Pokémon consultado se almacena en `localStorage` junto con sus 4 movimientos; en caso de estar almacenado no se repite `fetch`.

## ¿Qué se almacena en localStorage?

`pokebattle.perfiles` (perfiles con récord y equipos), 
`pokebattle.perfilActivo`
`pokebattle.cachePokemon`. 
`storage.js` corrige o descarta datos guardados con formato viejo al cargar para que nada se rompa.

## Mecánica de batalla

- Daño: `Math.max(1, Math.floor((poder * ataque) / defensa * 0.5))`.

- Primero ataca el Pokémon con mayor `speed`, si empatan, el del jugador. Si el primer ataque deja al rival en 0 HP, este no ataca.

- Cuando un Pokémon llega a 0 HP entra el siguiente del equipo. El duelo termina cuando todo un bando queda en 0 HP y se actualiza el récord del perfil.

- La IA usa 3 Pokémon al azar de una lista fija de números (`IDS_EQUIPO_IA` en `app.js`) y elige sus movimientos al azar.

- Rutas protegidas: Equipos y Duelo requieren perfil activo, ya que no se pueden iniciar duelos con un equipo vacío.

## Uso de IA

Por medio de la inteligencia artificial base44 y Grok build logré organizar el código de todos los archivos y verificar el funcionamiento del proyecto según lo solicitado en los enunciados de la opción A-Pókemon e instrucciones generales.
