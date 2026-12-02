function crearElemento(etiqueta, texto, clase) {
  const elemento = document.createElement(etiqueta);
  if (texto !== "") {
    elemento.textContent = texto;
  }
  if (clase !== "") {
    elemento.className = clase;
  }
  return elemento;
}

function formatearNombre(texto) {
  let resultado = "";
  for (const letra of texto) {
    resultado += letra === "-" ? " " : letra;
  }
  return resultado.charAt(0).toUpperCase() + resultado.slice(1);
}

function crearInsigniaTipo(tipo) {
  return crearElemento("span", formatearNombre(tipo), "insignia tipo-" + tipo);
}

function crearBoton(texto, clase, accion) {
  const boton = crearElemento("button", texto, "boton " + clase);
  boton.type = "button";
  boton.dataset.accion = accion;
  return boton;
}

function mostrarErrorCampo(input, spanError, mensaje) {
  spanError.textContent = mensaje;
  if (mensaje === "") {
    input.classList.remove("invalido");
    input.setAttribute("aria-invalid", "false");
  } else {
    input.classList.add("invalido");
    input.setAttribute("aria-invalid", "true");
  }
}

function mostrarMensaje(elemento, texto, esError) {
  elemento.textContent = texto;
  elemento.classList.remove("mensaje-ok", "mensaje-error");
  elemento.classList.add(esError ? "mensaje-error" : "mensaje-ok");
  elemento.hidden = texto === "";
}

function mostrarCargando(elemento, visible) {
  elemento.hidden = visible === false;
}

function renderizarPerfiles(contenedor, perfiles, perfilActivoId) {
  contenedor.replaceChildren();

  if (perfiles.length === 0) {
    contenedor.append(crearElemento("p", "Todavía no hay perfiles. ¡Creá el primero!", "vacio"));
    return;
  }

  perfiles.forEach((perfil) => {
    const tarjeta = crearElemento("article", "", "tarjeta");
    if (perfil.id === perfilActivoId) {
      tarjeta.classList.add("tarjeta-activa");
    }

    const titulo = crearElemento("h3", perfil.nombre, "");
    if (perfil.id === perfilActivoId) {
      titulo.append(" ", crearElemento("span", "Activo", "insignia insignia-activo"));
    }

    const record = crearElemento(
      "p",
      `Victorias: ${perfil.victorias} · Derrotas: ${perfil.derrotas}`,
      "record"
    );
    const equipos = crearElemento("p", `Equipos: ${perfil.equipos.length}`, "detalle");

    const acciones = crearElemento("div", "", "acciones");
    const seleccionar = crearBoton("Seleccionar", "boton-principal", "seleccionar");
    const renombrar = crearBoton("Renombrar", "boton-secundario", "renombrar");
    const eliminar = crearBoton("Eliminar", "boton-peligro", "eliminar");
    [seleccionar, renombrar, eliminar].forEach((boton) => {
      boton.dataset.id = perfil.id;
    });
    acciones.append(seleccionar, renombrar, eliminar);

    tarjeta.append(titulo, record, equipos, acciones);
    contenedor.append(tarjeta);
  });
}

function renderizarEquipos(contenedor, perfil) {
  contenedor.replaceChildren();

  if (perfil.equipos.length === 0) {
    contenedor.append(crearElemento("p", "Este perfil todavía no tiene equipos. ¡Creá el primero!", "vacio"));
    return;
  }

  perfil.equipos.forEach((equipo) => {
    const tarjeta = crearElemento("article", "", "tarjeta");
    tarjeta.append(crearElemento("h3", equipo.nombre, ""));
    tarjeta.append(crearElemento("p", `Pokémon: ${equipo.pokemon.length}/6`, "detalle"));

    if (equipo.pokemon.length === 0) {
      tarjeta.append(crearElemento("p", "Equipo vacío. Buscá Pokémon en el Buscador.", "vacio"));
    } else {
      const lista = crearElemento("ul", "", "lista-pokemon");
      equipo.pokemon.forEach((pokemon) => {
        const item = crearElemento("li", "", "item-pokemon");
        const imagen = crearElemento("img", "", "mini-sprite");
        imagen.src = pokemon.sprite;
        imagen.alt = "";
        imagen.width = 48;
        imagen.height = 48;
        const quitar = crearBoton("Quitar", "boton-secundario boton-chico", "quitar");
        quitar.dataset.equipo = equipo.id;
        quitar.dataset.pokemon = pokemon.id;
        quitar.setAttribute("aria-label", "Quitar a " + formatearNombre(pokemon.nombre) + " del equipo");
        item.append(imagen, crearElemento("span", formatearNombre(pokemon.nombre), "nombre-item"), quitar);
        lista.append(item);
      });
      tarjeta.append(lista);
    }

    const acciones = crearElemento("div", "", "acciones");
    const renombrar = crearBoton("Renombrar", "boton-secundario", "renombrar");
    const eliminar = crearBoton("Eliminar", "boton-peligro", "eliminar");
    renombrar.dataset.equipo = equipo.id;
    eliminar.dataset.equipo = equipo.id;
    acciones.append(renombrar, eliminar);
    tarjeta.append(acciones);

    contenedor.append(tarjeta);
  });
}

function renderizarFicha(contenedor, pokemon, equipos) {
  contenedor.replaceChildren();
  if (pokemon === null) {
    return;
  }

  const ficha = crearElemento("article", "", "ficha");

  const imagen = crearElemento("img", "", "sprite-grande");
  imagen.src = pokemon.sprite;
  imagen.alt = "Sprite de " + formatearNombre(pokemon.nombre);
  imagen.width = 160;
  imagen.height = 160;

  const datos = crearElemento("div", "", "datos-ficha");
  datos.append(crearElemento("h3", `${formatearNombre(pokemon.nombre)} #${pokemon.id}`, ""));

  const tipos = crearElemento("p", "", "tipos");
  pokemon.tipos.forEach((tipo) => {
    tipos.append(crearInsigniaTipo(tipo));
  });
  datos.append(tipos);

  const stats = crearElemento("dl", "", "stats");
  const filas = [
    ["HP", pokemon.hp],
    ["Ataque", pokemon.ataque],
    ["Defensa", pokemon.defensa],
    ["Velocidad", pokemon.velocidad],
  ];
  filas.forEach((fila) => {
    stats.append(crearElemento("dt", fila[0], ""), crearElemento("dd", String(fila[1]), ""));
  });
  datos.append(stats);

  datos.append(crearElemento("h4", "Movimientos de batalla", ""));
  const movimientos = crearElemento("ul", "", "lista-movimientos");
  pokemon.movimientos.forEach((movimiento) => {
    const item = crearElemento("li", "", "");
    item.append(
      crearElemento("span", formatearNombre(movimiento.nombre), "nombre-movimiento"),
      crearInsigniaTipo(movimiento.tipo),
      crearElemento("span", `Poder ${movimiento.poder}`, "detalle")
    );
    movimientos.append(item);
  });
  datos.append(movimientos);

  const agregar = crearElemento("div", "", "agregar-equipo");
  if (equipos === null) {
    agregar.append(crearElemento("p", "Seleccioná un perfil en Inicio para agregar Pokémon a un equipo.", "vacio"));
  } else if (equipos.length === 0) {
    agregar.append(crearElemento("p", "Tu perfil no tiene equipos todavía. Creá uno en la vista Equipos.", "vacio"));
  } else {
    const etiqueta = crearElemento("label", "Agregar a un equipo", "");
    etiqueta.htmlFor = "select-equipo-destino";
    const seleccion = document.createElement("select");
    seleccion.id = "select-equipo-destino";
    equipos.forEach((equipo) => {
      const opcion = document.createElement("option");
      opcion.value = equipo.id;
      opcion.textContent = `${equipo.nombre} (${equipo.pokemon.length}/6)`;
      seleccion.append(opcion);
    });
    const fila = crearElemento("div", "", "fila-formulario");
    fila.append(seleccion, crearBoton("Agregar", "boton-principal", "agregar"));
    agregar.append(etiqueta, fila);
  }
  const aviso = crearElemento("p", "", "mensaje");
  aviso.id = "aviso-ficha";
  aviso.setAttribute("role", "status");
  aviso.hidden = true;
  agregar.append(aviso);
  datos.append(agregar);

  ficha.append(imagen, datos);
  contenedor.append(ficha);
}

function crearBarraHP(combatiente) {
  const porcentaje = Math.round((combatiente.hpActual / combatiente.hpMax) * 100);
  const barra = crearElemento("div", "", "barra-hp");
  barra.setAttribute("role", "img");
  barra.setAttribute("aria-label", `HP ${combatiente.hpActual} de ${combatiente.hpMax}`);
  const relleno = crearElemento("div", "", "relleno-hp");
  if (porcentaje <= 20) {
    relleno.classList.add("hp-bajo");
  } else if (porcentaje <= 50) {
    relleno.classList.add("hp-medio");
  }
  relleno.style.width = porcentaje + "%";
  barra.append(relleno);
  return barra;
}

function renderizarPanelCombatiente(panel, etiqueta, equipo, indice) {
  const combatiente = equipo[indice];
  panel.replaceChildren();

  panel.append(crearElemento("p", etiqueta, "etiqueta-bando"));

  const imagen = crearElemento("img", "", "sprite-duelo");
  imagen.src = combatiente.sprite;
  imagen.alt = formatearNombre(combatiente.nombre);
  imagen.width = 120;
  imagen.height = 120;
  if (combatiente.hpActual === 0) {
    imagen.classList.add("debilitado");
  }

  panel.append(imagen);
  panel.append(crearElemento("h3", formatearNombre(combatiente.nombre), ""));

  const tipos = crearElemento("p", "", "tipos");
  combatiente.tipos.forEach((tipo) => {
    tipos.append(crearInsigniaTipo(tipo));
  });
  panel.append(tipos);

  panel.append(crearBarraHP(combatiente));
  panel.append(crearElemento("p", `HP ${combatiente.hpActual} / ${combatiente.hpMax}`, "texto-hp"));

  const vivos = equipo.filter((p) => p.hpActual > 0).length;
  panel.append(crearElemento("p", `Pokémon en pie: ${vivos}/${equipo.length}`, "detalle"));
}

function renderizarBotonesMovimientos(contenedor, combatiente, deshabilitar) {
  contenedor.replaceChildren();
  combatiente.movimientos.forEach((movimiento, indice) => {
    const boton = crearElemento("button", "", "boton boton-movimiento");
    boton.type = "button";
    boton.dataset.movimiento = indice;
    boton.disabled = deshabilitar;
    boton.append(
      crearElemento("span", formatearNombre(movimiento.nombre), "nombre-movimiento"),
      crearInsigniaTipo(movimiento.tipo),
      crearElemento("span", `Poder ${movimiento.poder}`, "detalle")
    );
    contenedor.append(boton);
  });
}

function renderizarLog(lista, entradas) {
  lista.replaceChildren();
  entradas.forEach((entrada) => {
    lista.append(crearElemento("li", entrada.texto, "log-" + entrada.clase));
  });
  lista.scrollTop = lista.scrollHeight;
}

function renderizarOpcionesEquipos(select, equipos) {
  select.replaceChildren();
  equipos.forEach((equipo) => {
    const opcion = document.createElement("option");
    opcion.value = equipo.id;
    opcion.textContent = `${equipo.nombre} (${equipo.pokemon.length}/6)`;
    select.append(opcion);
  });
}
