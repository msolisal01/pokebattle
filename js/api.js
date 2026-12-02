const URL_BASE_API = "https://pokeapi.co/api/v2";
const MOVIMIENTOS_POR_POKEMON = 4;
const MAX_MOVIMIENTOS_A_CONSULTAR = 40; 

async function pedirJSON(url) {
  const respuesta = await fetch(url);
  if (respuesta.ok === false) {
    const error = new Error("Respuesta no exitosa: " + respuesta.status);
    error.estado = respuesta.status; 
    throw error;
  }
  const datos = await respuesta.json();
  return datos;
}

function crearMovimientoGenerico() {
  return { nombre: "placaje", poder: 40, precision: 100, tipo: "normal" };
}

async function elegirMovimientos(listaMoves) {
  const elegidos = [];
  let posicion = 0;

  while (
    elegidos.length < MOVIMIENTOS_POR_POKEMON &&
    posicion < listaMoves.length &&
    posicion < MAX_MOVIMIENTOS_A_CONSULTAR
  ) {
    const movimiento = await pedirJSON(listaMoves[posicion].move.url);
    if (movimiento.power !== null) {
      elegidos.push({
        nombre: movimiento.name,
        poder: movimiento.power,
        precision: movimiento.accuracy,
        tipo: movimiento.type.name,
      });
    }
    posicion++;
  }

  while (elegidos.length < MOVIMIENTOS_POR_POKEMON) {
    elegidos.push(crearMovimientoGenerico());
  }
  return elegidos;
}

function valorDeStat(stats, nombreStat) {
  const stat = stats.find((s) => s.stat.name === nombreStat);
  return stat.base_stat;
}

function buscarEnCache(consulta) {
  const cache = leerCachePokemon();

  if (/^\d+$/.test(consulta)) {
    const porNumero = cache[consulta];
    return porNumero === undefined ? null : porNumero;
  }

  const claves = Object.keys(cache);
  for (const clave of claves) {
    if (cache[clave].nombre === consulta) {
      return cache[clave];
    }
  }
  return null;
}

function guardarEnCache(pokemon) {
  const cache = leerCachePokemon();
  cache[pokemon.id] = pokemon;
  guardarCachePokemon(cache);
}

async function obtenerPokemon(entrada) {
  let consulta = entrada.toLowerCase().trim();
  if (/^\d+$/.test(consulta)) {
    consulta = String(Number(consulta)); 
  }

  const guardado = buscarEnCache(consulta);
  if (guardado !== null) {
    return guardado;
  }

  const datos = await pedirJSON(`${URL_BASE_API}/pokemon/${consulta}`);
  const movimientos = await elegirMovimientos(datos.moves);

  const tipos = datos.types.map((t) => t.type.name);
  const sprite = datos.sprites.front_default === null ? "img/sin_sprite.png" : datos.sprites.front_default;

  const pokemon = {
    id: datos.id,
    nombre: datos.name,
    sprite: sprite,
    tipos: tipos,
    hp: valorDeStat(datos.stats, "hp"),
    ataque: valorDeStat(datos.stats, "attack"),
    defensa: valorDeStat(datos.stats, "defense"),
    velocidad: valorDeStat(datos.stats, "speed"),
    movimientos: movimientos,
  };

  guardarEnCache(pokemon);
  return pokemon;
}
