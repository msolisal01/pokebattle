const MAX_POKEMON_POR_EQUIPO = 6;
const TAMANO_EQUIPO_IA = 3;

const IDS_EQUIPO_IA = [3, 6, 9, 12, 25, 26, 38, 59, 65, 68, 76, 94, 103, 112, 130, 131, 143, 149];

let perfiles = leerPerfiles();
let perfilActivoId = leerPerfilActivoId();
let perfilEnEdicionId = null;
let equipoEnEdicionId = null;
let fichaActual = null;
let duelo = null;
let accionPendiente = null;

const vistasElementos = document.querySelectorAll(".vista");
const botonesNav = document.querySelectorAll(".boton-nav");
const indicadorPerfil = document.querySelector("#indicador-perfil");
const avisoGlobal = document.querySelector("#aviso-global");

const panelConfirmacion = document.querySelector("#confirmacion");
const textoConfirmacion = document.querySelector("#texto-confirmacion");
const botonConfirmarSi = document.querySelector("#confirmar-si");
const botonConfirmarNo = document.querySelector("#confirmar-no");

const formPerfil = document.querySelector("#form-perfil");
const inputPerfil = document.querySelector("#input-perfil");
const errorPerfil = document.querySelector("#error-perfil");
const etiquetaPerfil = document.querySelector("#etiqueta-perfil");
const botonPerfil = document.querySelector("#boton-perfil");
const botonCancelarPerfil = document.querySelector("#cancelar-perfil");
const listaPerfiles = document.querySelector("#lista-perfiles");

const nombrePerfilEquipos = document.querySelector("#nombre-perfil-equipos");
const formEquipo = document.querySelector("#form-equipo");
const inputEquipo = document.querySelector("#input-equipo");
const errorEquipo = document.querySelector("#error-equipo");
const etiquetaEquipo = document.querySelector("#etiqueta-equipo");
const botonEquipo = document.querySelector("#boton-equipo");
const botonCancelarEquipo = document.querySelector("#cancelar-equipo");
const listaEquipos = document.querySelector("#lista-equipos");

const formBusqueda = document.querySelector("#form-busqueda");
const inputBusqueda = document.querySelector("#input-busqueda");
const errorBusqueda = document.querySelector("#error-busqueda");
const botonBusqueda = document.querySelector("#boton-busqueda");
const cargandoBusqueda = document.querySelector("#cargando-busqueda");
const contenedorFicha = document.querySelector("#contenedor-ficha");

const preparacionDuelo = document.querySelector("#preparacion-duelo");
const formDuelo = document.querySelector("#form-duelo");
const selectEquipoDuelo = document.querySelector("#select-equipo-duelo");
const errorDuelo = document.querySelector("#error-duelo");
const botonDuelo = document.querySelector("#boton-duelo");
const cargandoDuelo = document.querySelector("#cargando-duelo");
const arena = document.querySelector("#arena");
const panelJugador = document.querySelector("#panel-jugador");
const panelRival = document.querySelector("#panel-rival");
const botonesMovimientos = document.querySelector("#botones-movimientos");
const logDuelo = document.querySelector("#log-duelo");
const resultadoDuelo = document.querySelector("#resultado-duelo");
const botonNuevoDuelo = document.querySelector("#boton-nuevo-duelo");

function obtenerPerfilActivo() {
  const perfil = perfiles.find((p) => p.id === perfilActivoId);
  return perfil === undefined ? null : perfil;
}

function buscarPerfilPorId(id) {
  const perfil = perfiles.find((p) => p.id === id);
  return perfil === undefined ? null : perfil;
}

function crearId() {

  return Date.now() * 1000 + Math.floor(Math.random() * 1000);
}

function actualizarIndicadorPerfil() {
  const perfil = obtenerPerfilActivo();
  indicadorPerfil.textContent = perfil === null ? "Sin perfil activo" : "Perfil activo: " + perfil.nombre;
}

function validarNombrePerfil(nombre, idIgnorado) {
  if (nombre === "") {
    return "El nombre es obligatorio.";
  }
  if (nombre.length < 3 || nombre.length > 20) {
    return "El nombre debe tener entre 3 y 20 caracteres.";
  }
  const repetido = perfiles.some(
    (p) => p.id !== idIgnorado && p.nombre.toLowerCase() === nombre.toLowerCase()
  );
  if (repetido) {
    return "Ya existe un perfil con ese nombre.";
  }
  return "";
}

function validarNombreEquipo(nombre, perfil, idIgnorado) {
  if (nombre === "") {
    return "El nombre es obligatorio.";
  }
  const repetido = perfil.equipos.some(
    (e) => e.id !== idIgnorado && e.nombre.toLowerCase() === nombre.toLowerCase()
  );
  if (repetido) {
    return "Ya tenés un equipo con ese nombre.";
  }
  return "";
}

function validarAgregarPokemon(equipo, pokemon) {
  if (equipo.pokemon.length >= MAX_POKEMON_POR_EQUIPO) {
    return "Ese equipo ya tiene 6 Pokémon.";
  }
  const repetido = equipo.pokemon.some((p) => p.id === pokemon.id);
  if (repetido) {
    return formatearNombre(pokemon.nombre) + " ya está en ese equipo.";
  }
  return "";
}

function mostrarAvisoGlobal(texto) {
  mostrarMensaje(avisoGlobal, texto, true);
}

function mostrarVista(nombre) {
  mostrarAvisoGlobal("");

  if ((nombre === "equipos" || nombre === "duelo") && obtenerPerfilActivo() === null) {
    nombre = "inicio";
    mostrarAvisoGlobal("Primero seleccioná un perfil para entrar a esa sección.");
  }

  vistasElementos.forEach((vista) => {
    vista.hidden = vista.id !== "vista-" + nombre;
  });
  botonesNav.forEach((boton) => {
    if (boton.dataset.vista === nombre) {
      boton.classList.add("activo");
    } else {
      boton.classList.remove("activo");
    }
  });

  if (nombre === "inicio") {
    mostrarPerfiles();
  } else if (nombre === "equipos") {
    mostrarEquipos();
  } else if (nombre === "buscador") {
    mostrarFicha();
  } else if (nombre === "duelo") {
    prepararVistaDuelo();
  }
}

function pedirConfirmacion(texto, accion) {
  accionPendiente = accion;
  textoConfirmacion.textContent = texto;
  panelConfirmacion.hidden = false;
}

function cerrarConfirmacion() {
  accionPendiente = null;
  panelConfirmacion.hidden = true;
}

botonConfirmarSi.addEventListener("click", () => {
  const accion = accionPendiente;
  cerrarConfirmacion();
  if (accion !== null) {
    accion();
  }
});
botonConfirmarNo.addEventListener("click", cerrarConfirmacion);

function mostrarPerfiles() {
  renderizarPerfiles(listaPerfiles, perfiles, perfilActivoId);
  actualizarIndicadorPerfil();
}

function salirEdicionPerfil() {
  perfilEnEdicionId = null;
  inputPerfil.value = "";
  etiquetaPerfil.textContent = "Nuevo perfil";
  botonPerfil.textContent = "Crear perfil";
  botonCancelarPerfil.hidden = true;
  mostrarErrorCampo(inputPerfil, errorPerfil, "");
}

formPerfil.addEventListener("submit", (evento) => {
  evento.preventDefault();
  const nombre = inputPerfil.value.trim();
  const mensaje = validarNombrePerfil(nombre, perfilEnEdicionId);
  mostrarErrorCampo(inputPerfil, errorPerfil, mensaje);
  if (mensaje !== "") {
    return;
  }

  if (perfilEnEdicionId === null) {
    perfiles.push({ id: crearId(), nombre: nombre, victorias: 0, derrotas: 0, equipos: [] });
  } else {
    buscarPerfilPorId(perfilEnEdicionId).nombre = nombre;
  }
  guardarPerfiles(perfiles);
  salirEdicionPerfil();
  mostrarPerfiles();
});

botonCancelarPerfil.addEventListener("click", salirEdicionPerfil);

listaPerfiles.addEventListener("click", (evento) => {
  const boton = evento.target.closest("button[data-accion]");
  if (boton === null) {
    return;
  }
  const id = Number(boton.dataset.id);
  const perfil = buscarPerfilPorId(id);
  const accion = boton.dataset.accion;

  if (accion === "seleccionar") {
    if (perfilActivoId !== id) {
      duelo = null; 
    }
    perfilActivoId = id;
    guardarPerfilActivoId(id);
    actualizarIndicadorPerfil();
    mostrarVista("equipos");
  } else if (accion === "renombrar") {
    perfilEnEdicionId = id;
    inputPerfil.value = perfil.nombre;
    etiquetaPerfil.textContent = "Nuevo nombre para " + perfil.nombre;
    botonPerfil.textContent = "Guardar nombre";
    botonCancelarPerfil.hidden = false;
    mostrarErrorCampo(inputPerfil, errorPerfil, "");
    inputPerfil.focus();
  } else if (accion === "eliminar") {
    pedirConfirmacion(`¿Eliminar el perfil "${perfil.nombre}" con todos sus equipos?`, () => {
      perfiles = perfiles.filter((p) => p.id !== id);
      guardarPerfiles(perfiles);
      if (perfilActivoId === id) {
        perfilActivoId = null;
        guardarPerfilActivoId(null);
      }
      if (duelo !== null && duelo.perfilId === id) {
        duelo = null;
      }
      if (perfilEnEdicionId === id) {
        salirEdicionPerfil();
      }
      mostrarPerfiles();
    });
  }
});

function mostrarEquipos() {
  const perfil = obtenerPerfilActivo();
  nombrePerfilEquipos.textContent = perfil.nombre;
  renderizarEquipos(listaEquipos, perfil);
}

function salirEdicionEquipo() {
  equipoEnEdicionId = null;
  inputEquipo.value = "";
  etiquetaEquipo.textContent = "Nuevo equipo";
  botonEquipo.textContent = "Crear equipo";
  botonCancelarEquipo.hidden = true;
  mostrarErrorCampo(inputEquipo, errorEquipo, "");
}

formEquipo.addEventListener("submit", (evento) => {
  evento.preventDefault();
  const perfil = obtenerPerfilActivo();
  if (perfil === null) {
    mostrarVista("inicio");
    return;
  }
  const nombre = inputEquipo.value.trim();
  const mensaje = validarNombreEquipo(nombre, perfil, equipoEnEdicionId);
  mostrarErrorCampo(inputEquipo, errorEquipo, mensaje);
  if (mensaje !== "") {
    return;
  }

  if (equipoEnEdicionId === null) {
    perfil.equipos.push({ id: crearId(), nombre: nombre, pokemon: [] });
  } else {
    const equipo = perfil.equipos.find((e) => e.id === equipoEnEdicionId);
    equipo.nombre = nombre;
  }
  guardarPerfiles(perfiles);
  salirEdicionEquipo();
  mostrarEquipos();
});

botonCancelarEquipo.addEventListener("click", salirEdicionEquipo);

listaEquipos.addEventListener("click", (evento) => {
  const boton = evento.target.closest("button[data-accion]");
  const perfil = obtenerPerfilActivo();
  if (boton === null || perfil === null) {
    return;
  }
  const idEquipo = Number(boton.dataset.equipo);
  const equipo = perfil.equipos.find((e) => e.id === idEquipo);
  const accion = boton.dataset.accion;

  if (accion === "renombrar") {
    equipoEnEdicionId = idEquipo;
    inputEquipo.value = equipo.nombre;
    etiquetaEquipo.textContent = "Nuevo nombre para " + equipo.nombre;
    botonEquipo.textContent = "Guardar nombre";
    botonCancelarEquipo.hidden = false;
    mostrarErrorCampo(inputEquipo, errorEquipo, "");
    inputEquipo.focus();
  } else if (accion === "eliminar") {
    pedirConfirmacion(`¿Eliminar el equipo "${equipo.nombre}"?`, () => {
      perfil.equipos = perfil.equipos.filter((e) => e.id !== idEquipo);
      guardarPerfiles(perfiles);
      if (equipoEnEdicionId === idEquipo) {
        salirEdicionEquipo();
      }
      mostrarEquipos();
    });
  } else if (accion === "quitar") {
    const idPokemon = Number(boton.dataset.pokemon);
    equipo.pokemon = equipo.pokemon.filter((p) => p.id !== idPokemon);
    guardarPerfiles(perfiles);
    mostrarEquipos();
  }
});

function mostrarFicha() {
  const perfil = obtenerPerfilActivo();
  const equipos = perfil === null ? null : perfil.equipos;
  renderizarFicha(contenedorFicha, fichaActual, equipos);
}

formBusqueda.addEventListener("submit", async (evento) => {
  evento.preventDefault();
  const consulta = inputBusqueda.value.toLowerCase().trim();

  if (consulta === "") {
    mostrarErrorCampo(inputBusqueda, errorBusqueda, "Escribí un nombre o un número para buscar.");
    return;
  }
  if (/^[a-z0-9-]+$/.test(consulta) === false) {
    mostrarErrorCampo(inputBusqueda, errorBusqueda, "Usá solo letras (sin tildes), números y guiones. Ej: mr-mime.");
    return;
  }
  mostrarErrorCampo(inputBusqueda, errorBusqueda, "");

  fichaActual = null;
  mostrarFicha();
  mostrarCargando(cargandoBusqueda, true);
  botonBusqueda.disabled = true;

  try {
    fichaActual = await obtenerPokemon(consulta);
    mostrarFicha();
  } catch (error) {
    if (error.estado === 404) {
      mostrarErrorCampo(inputBusqueda, errorBusqueda, `No existe ningún Pokémon con el nombre o número "${consulta}".`);
    } else {
      mostrarErrorCampo(inputBusqueda, errorBusqueda, "No se pudo consultar la PokéAPI. Revisá tu conexión e intentá de nuevo.");
    }
  } finally {
    mostrarCargando(cargandoBusqueda, false);
    botonBusqueda.disabled = false;
  }
});

contenedorFicha.addEventListener("click", (evento) => {
  const boton = evento.target.closest("button[data-accion]");
  if (boton === null || boton.dataset.accion !== "agregar") {
    return;
  }
  const perfil = obtenerPerfilActivo();
  const aviso = document.querySelector("#aviso-ficha");
  if (perfil === null || fichaActual === null) {
    return;
  }

  const idEquipo = Number(document.querySelector("#select-equipo-destino").value);
  const equipo = perfil.equipos.find((e) => e.id === idEquipo);
  const mensaje = validarAgregarPokemon(equipo, fichaActual);
  if (mensaje !== "") {
    mostrarMensaje(aviso, mensaje, true);
    return;
  }

  equipo.pokemon.push({ id: fichaActual.id, nombre: fichaActual.nombre, sprite: fichaActual.sprite });
  guardarPerfiles(perfiles);
  mostrarFicha(); 
  document.querySelector("#select-equipo-destino").value = idEquipo; 
  mostrarMensaje(document.querySelector("#aviso-ficha"), `${formatearNombre(fichaActual.nombre)} se agregó a "${equipo.nombre}".`, false);
});

function prepararVistaDuelo() {
  const perfil = obtenerPerfilActivo();
  mostrarErrorCampo(selectEquipoDuelo, errorDuelo, "");

  if (duelo !== null) {
  
    preparacionDuelo.hidden = true;
    arena.hidden = false;
    dibujarDuelo();
    return;
  }

  preparacionDuelo.hidden = false;
  arena.hidden = true;
  renderizarOpcionesEquipos(selectEquipoDuelo, perfil.equipos);
  if (perfil.equipos.length === 0) {
    mostrarErrorCampo(selectEquipoDuelo, errorDuelo, "No tenés equipos. Creá uno en la vista Equipos.");
  }
}

function crearCombatiente(pokemon) {
  return {
    id: pokemon.id,
    nombre: pokemon.nombre,
    sprite: pokemon.sprite,
    tipos: pokemon.tipos,
    hpMax: pokemon.hp,
    hpActual: pokemon.hp,
    ataque: pokemon.ataque,
    defensa: pokemon.defensa,
    velocidad: pokemon.velocidad,
    movimientos: pokemon.movimientos,
  };
}

function elegirIdsIA() {
  const elegidos = [];
  while (elegidos.length < TAMANO_EQUIPO_IA) {

    const posicion = Math.floor(Math.random() * IDS_EQUIPO_IA.length);
    const id = IDS_EQUIPO_IA[posicion];
    if (elegidos.includes(id) === false) {
      elegidos.push(id);
    }
  }
  return elegidos;
}

formDuelo.addEventListener("submit", async (evento) => {
  evento.preventDefault();
  const perfil = obtenerPerfilActivo();
  if (perfil === null) {
    mostrarVista("inicio");
    return;
  }

  const equipo = perfil.equipos.find((e) => e.id === Number(selectEquipoDuelo.value));
  if (equipo === undefined) {
    mostrarErrorCampo(selectEquipoDuelo, errorDuelo, "Elegí un equipo para el duelo.");
    return;
  }
  if (equipo.pokemon.length === 0) {
    mostrarErrorCampo(selectEquipoDuelo, errorDuelo, "Ese equipo está vacío. Agregale al menos un Pokémon.");
    return;
  }
  mostrarErrorCampo(selectEquipoDuelo, errorDuelo, "");

  mostrarCargando(cargandoDuelo, true);
  botonDuelo.disabled = true;

  try {
    const equipoJugador = [];
    for (const miembro of equipo.pokemon) {
      const pokemon = await obtenerPokemon(String(miembro.id));
      equipoJugador.push(crearCombatiente(pokemon));
    }

    const equipoRival = [];
    for (const id of elegirIdsIA()) {
      const pokemon = await obtenerPokemon(String(id));
      equipoRival.push(crearCombatiente(pokemon));
    }

    duelo = {
      perfilId: perfil.id,
      equipoJugador: equipoJugador,
      equipoRival: equipoRival,
      indiceJugador: 0,
      indiceRival: 0,
      turno: 0,
      terminado: false,
      registro: [{ texto: "¡Comienza el duelo!", clase: "turno" }],
    };
    preparacionDuelo.hidden = true;
    arena.hidden = false;
    dibujarDuelo();
  } catch (error) {
    mostrarErrorCampo(selectEquipoDuelo, errorDuelo, "No se pudieron cargar los Pokémon desde la PokéAPI. Intentá de nuevo.");
  } finally {
    mostrarCargando(cargandoDuelo, false);
    botonDuelo.disabled = false;
  }
});

function dibujarDuelo() {
  renderizarPanelCombatiente(panelJugador, "Tu Pokémon", duelo.equipoJugador, duelo.indiceJugador);
  renderizarPanelCombatiente(panelRival, "Pokémon rival (IA)", duelo.equipoRival, duelo.indiceRival);
  renderizarBotonesMovimientos(botonesMovimientos, duelo.equipoJugador[duelo.indiceJugador], duelo.terminado);
  renderizarLog(logDuelo, duelo.registro);
  botonNuevoDuelo.hidden = duelo.terminado === false;
  if (duelo.terminado === false) {
    resultadoDuelo.hidden = true;
  }
}

function calcularDano(poderDelMovimiento, ataqueDelAtacante, defensaDelDefensor) {
  const danoCalculado = Math.floor((poderDelMovimiento * ataqueDelAtacante) / defensaDelDefensor * 0.5);
  const dano = Math.max(1, danoCalculado);
  return dano;
}

function agregarRegistro(texto, clase) {
  duelo.registro.push({ texto: texto, clase: clase });
}

function atacar(atacante, defensor, movimiento, quien) {
  const dano = calcularDano(movimiento.poder, atacante.ataque, defensor.defensa);
  defensor.hpActual = Math.max(0, defensor.hpActual - dano);

  const nombreAtacante = quien + " " + formatearNombre(atacante.nombre);
  agregarRegistro(
    `${nombreAtacante} usó ${formatearNombre(movimiento.nombre)} y causó ${dano} de daño a ${formatearNombre(defensor.nombre)}. HP restante: ${defensor.hpActual}/${defensor.hpMax}.`,
    quien === "Tu" ? "jugador" : "rival"
  );
  if (defensor.hpActual === 0) {
    agregarRegistro(`${formatearNombre(defensor.nombre)} se debilitó.`, "debilitado");
  }
}

function cambiarSiSeDebilito(esJugador) {
  const equipo = esJugador ? duelo.equipoJugador : duelo.equipoRival;
  const indice = esJugador ? duelo.indiceJugador : duelo.indiceRival;

  if (equipo[indice].hpActual > 0 || indice + 1 >= equipo.length) {
    return;
  }
  if (esJugador) {
    duelo.indiceJugador = indice + 1;
  } else {
    duelo.indiceRival = indice + 1;
  }
  const quien = esJugador ? "Tu equipo" : "El rival";
  agregarRegistro(`${quien} envía a ${formatearNombre(equipo[indice + 1].nombre)}.`, "cambio");
}

function equipoDerrotado(equipo) {
  return equipo.every((pokemon) => pokemon.hpActual === 0);
}

function terminarDuelo(ganoJugador) {
  duelo.terminado = true;

  const perfil = buscarPerfilPorId(duelo.perfilId);
  if (perfil !== null) {
    if (ganoJugador) {
      perfil.victorias++;
    } else {
      perfil.derrotas++;
    }
    guardarPerfiles(perfiles);
  }

  const texto = ganoJugador ? "¡Ganaste el duelo! 🏆" : "Perdiste el duelo. ¡Revancha!";
  agregarRegistro(texto, "turno");
  mostrarMensaje(resultadoDuelo, texto + " Tu récord se actualizó.", ganoJugador === false);
}

function jugarTurno(indiceMovimiento) {
  if (duelo === null || duelo.terminado) {
    return;
  }

  const jugador = duelo.equipoJugador[duelo.indiceJugador];
  const rival = duelo.equipoRival[duelo.indiceRival];

  const movimientoJugador = jugador.movimientos[indiceMovimiento];
  const movimientoRival = rival.movimientos[Math.floor(Math.random() * rival.movimientos.length)];

  duelo.turno++;
  agregarRegistro(`Turno ${duelo.turno}`, "turno");

  const jugadorAtacaPrimero = jugador.velocidad >= rival.velocidad;

  if (jugadorAtacaPrimero) {
    atacar(jugador, rival, movimientoJugador, "Tu");
    if (rival.hpActual > 0) {
      atacar(rival, jugador, movimientoRival, "Rival");
    }
  } else {
    atacar(rival, jugador, movimientoRival, "Rival");
    if (jugador.hpActual > 0) {
      atacar(jugador, rival, movimientoJugador, "Tu");
    }
  }

  cambiarSiSeDebilito(true);
  cambiarSiSeDebilito(false);

  if (equipoDerrotado(duelo.equipoRival)) {
    terminarDuelo(true);
  } else if (equipoDerrotado(duelo.equipoJugador)) {
    terminarDuelo(false);
  }

  dibujarDuelo();
}

botonesMovimientos.addEventListener("click", (evento) => {
  const boton = evento.target.closest("button[data-movimiento]");
  if (boton === null) {
    return;
  }
  jugarTurno(Number(boton.dataset.movimiento));
});

botonNuevoDuelo.addEventListener("click", () => {
  duelo = null;
  resultadoDuelo.hidden = true;
  prepararVistaDuelo();
});

botonesNav.forEach((boton) => {
  boton.addEventListener("click", () => {
    mostrarVista(boton.dataset.vista);
  });
});

if (obtenerPerfilActivo() === null && perfilActivoId !== null) {
  perfilActivoId = null;
  guardarPerfilActivoId(null);
}

mostrarVista("inicio");
