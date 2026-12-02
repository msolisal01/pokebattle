const CLAVE_PERFILES = "pokebattle.perfiles";
const CLAVE_PERFIL_ACTIVO = "pokebattle.perfilActivo";
const CLAVE_CACHE_POKEMON = "pokebattle.cachePokemon";

function leerJSON(clave, valorPorDefecto) {
  try {
    const texto = localStorage.getItem(clave);
    if (texto === null) {
      return valorPorDefecto;
    }
    return JSON.parse(texto);
  } catch (error) {

    return valorPorDefecto;
  }
}

function guardarJSON(clave, valor) {
  try {
    localStorage.setItem(clave, JSON.stringify(valor));
    return true;
  } catch (error) {
    return false;
  }
}

function leerPerfiles() {
  return limpiarPerfiles(leerJSON(CLAVE_PERFILES, []), leerCachePokemon());
}

function guardarPerfiles(perfiles) {
  return guardarJSON(CLAVE_PERFILES, perfiles);
}

function leerPerfilActivoId() {
  return leerJSON(CLAVE_PERFIL_ACTIVO, null);
}

function guardarPerfilActivoId(id) {
  return guardarJSON(CLAVE_PERFIL_ACTIVO, id);
}

function leerCachePokemon() {
  return limpiarCache(leerJSON(CLAVE_CACHE_POKEMON, {}));
}

function guardarCachePokemon(cache) {
  return guardarJSON(CLAVE_CACHE_POKEMON, cache);
}

let contadorIds = 0;

function crearIdValido(id) {
  if (typeof id === "number" && isFinite(id)) {
    return id;
  }
  contadorIds++;
  return Date.now() * 1000 + contadorIds;
}

function esObjeto(valor) {
  return typeof valor === "object" && valor !== null && Array.isArray(valor) === false;
}

function buscarSprite(pokemon, cache) {
  if (typeof pokemon.sprite === "string" && pokemon.sprite.indexOf("http") === 0) {
    return pokemon.sprite;
  }
  const guardado = cache[pokemon.id];
  if (esObjeto(guardado) && typeof guardado.sprite === "string") {
    return guardado.sprite;
  }
  return "img/sin_sprite.png";
}

function limpiarPokemonDeEquipo(lista, cache) {
  const limpios = [];
  if (Array.isArray(lista) === false) {
    return limpios;
  }
  for (const p of lista) {
    if (esObjeto(p) && typeof p.id === "number" && typeof p.nombre === "string") {
      limpios.push({
        id: p.id,
        nombre: p.nombre,
        sprite: buscarSprite(p, cache),
      });
    }
  }
  return limpios;
}

function limpiarPerfiles(lista, cache) {
  const limpios = [];
  if (Array.isArray(lista) === false) {
    return limpios;
  }
  for (const p of lista) {
    if (esObjeto(p) === false || typeof p.nombre !== "string") {
      continue;
    }
    const equipos = [];
    if (Array.isArray(p.equipos)) {
      for (const e of p.equipos) {
        if (esObjeto(e) && typeof e.nombre === "string") {
          equipos.push({ id: crearIdValido(e.id), nombre: e.nombre, pokemon: limpiarPokemonDeEquipo(e.pokemon, cache) });
        }
      }
    }
    limpios.push({
      id: crearIdValido(p.id),
      nombre: p.nombre,
      victorias: typeof p.victorias === "number" ? p.victorias : 0,
      derrotas: typeof p.derrotas === "number" ? p.derrotas : 0,
      equipos: equipos,
    });
  }
  return limpios;
}

function limpiarCache(cache) {
  const limpia = {};
  if (esObjeto(cache) === false) {
    return limpia;
  }
  for (const clave of Object.keys(cache)) {
    const p = cache[clave];
    const valido =
      esObjeto(p) &&
      typeof p.id === "number" &&
      typeof p.nombre === "string" &&
      Array.isArray(p.tipos) &&
      typeof p.hp === "number" &&
      typeof p.ataque === "number" &&
      typeof p.defensa === "number" &&
      typeof p.velocidad === "number" &&
      Array.isArray(p.movimientos) &&
      p.movimientos.length === 4;
    if (valido) {
      limpia[clave] = p;
    }
  }
  return limpia;
}
