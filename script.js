
const API = "https://pokeapi.co/api/v2/pokemon/";
let listaPokemon;

async function obtenerListaPokemon() {
  if (listaPokemon) return listaPokemon;
  const respuesta = await fetch(`${API}?limit=1000`);
  if (!respuesta.ok) throw new Error("No se pudo cargar la lista");
  const datos = await respuesta.json();
  listaPokemon = datos.results;
  return listaPokemon;
}

// Llamadas al api
async function obtenerPokemon(nombre) {
  const respuesta = await fetch(`${API}${nombre}`);
  if (!respuesta.ok) throw new Error("Falló encontrar el Pokémon");
  const datos = await respuesta.json();
  return datos;
}

// 2. Estado de los jugadores y de la partida.
const jugadores = [null, null];
const paneles = [...document.querySelectorAll(".jugador")];
const mensaje = document.querySelector("#mensaje");
const botonReiniciar = document.querySelector("#reiniciar");
let fase = "seleccion";
const temporizadores = [null, null];
const versiones = [0, 0];

// 3. Funciones para mostrar información en la página.
function mostrarSugerencias(indice, resultados) {
  const lista = paneles[indice].querySelector(".sugerencias");
  lista.replaceChildren();
  resultados.forEach((pokemon) => {
    const elemento = document.createElement("li");
    const boton = document.createElement("button");
    boton.type = "button";
    boton.textContent = pokemon.name;
    boton.addEventListener("click", () => seleccionarPokemon(indice, pokemon.name));
    elemento.append(boton);
    lista.append(elemento);
  });
}

function mostrarPokemon(indice) {
  const jugador = jugadores[indice];
  const contenedor = paneles[indice].querySelector(".pokemon");
  contenedor.replaceChildren();
  if (!jugador) return;

  const nombre = document.createElement("h2");
  nombre.textContent = jugador.nombre;
  const imagen = document.createElement("img");
  if (jugador.imagen) imagen.src = jugador.imagen;
  imagen.alt = jugador.imagen ? `Imagen de ${jugador.nombre}` : "Imagen no disponible";
  const vida = document.createElement("p");
  vida.className = "vida-texto";
  vida.textContent = `HP ${jugador.hp} / ${jugador.hpMaximo}`;
  const barra = document.createElement("progress");
  barra.max = jugador.hpMaximo;
  barra.value = jugador.hp;
  barra.setAttribute("aria-label", `Vida de ${jugador.nombre}`);
  const movimientos = document.createElement("div");
  movimientos.className = "movimientos";
  jugador.movimientos.forEach((movimiento) => {
    const boton = document.createElement("button");
    boton.type = "button";
    boton.textContent = movimiento;
    boton.disabled = fase !== "batalla";
    boton.addEventListener("click", () => atacar(indice, movimiento));
    movimientos.append(boton);
  });
  contenedor.append(nombre, imagen, vida, barra, movimientos);
}

function actualizarInterfaz() {
  paneles.forEach((panel, indice) => {
    panel.querySelector("input").disabled = fase !== "seleccion";
    mostrarPokemon(indice);
  });
}

// 4. Búsqueda y selección.
async function buscarPokemon(indice, texto, version) {
  const estado = paneles[indice].querySelector(".estado");
  estado.textContent = "Buscando Pokémon...";
  try {
    const lista = await obtenerListaPokemon();
    if (version !== versiones[indice] || fase !== "seleccion") return;
    const coincidencias = lista.filter((pokemon) => pokemon.name.includes(texto)).slice(0, 8);
    mostrarSugerencias(indice, coincidencias);
    estado.textContent = coincidencias.length ? "Elige una sugerencia." : "No se encontraron Pokémon.";
  } catch (error) {
    if (version === versiones[indice]) estado.textContent = "No se pudo cargar la lista. Revisa tu conexión.";
  }
}

async function seleccionarPokemon(indice, nombre) {
  const panel = paneles[indice];
  const estado = panel.querySelector(".estado");
  const version = ++versiones[indice];
  clearTimeout(temporizadores[indice]);
  jugadores[indice] = null;
  mostrarPokemon(indice);
  mostrarSugerencias(indice, []);
  panel.querySelector("input").value = nombre;
  estado.textContent = "Cargando Pokémon...";
  try {
    const datos = await obtenerPokemon(nombre);
    if (version !== versiones[indice] || fase !== "seleccion") return;
    const estadisticaHp = datos.stats.find((stat) => stat.stat.name === "hp");
    if (!estadisticaHp) throw new Error("HP no disponible");
    jugadores[indice] = {
      nombre: datos.name,
      imagen: datos.sprites.front_default,
      hp: estadisticaHp.base_stat,
      hpMaximo: estadisticaHp.base_stat,
      movimientos: datos.moves.slice(0, 4).map((item) => item.move.name)
    };
    estado.textContent = "Pokémon seleccionado.";
    if (jugadores.every(Boolean)) {
      fase = "batalla";
      paneles.forEach((lado, i) => {
        versiones[i]++;
        clearTimeout(temporizadores[i]);
        mostrarSugerencias(i, []);
      });
      mensaje.textContent = "¡Comienza la batalla! Elige un movimiento.";
    }
    actualizarInterfaz();
  } catch (error) {
    if (version === versiones[indice]) estado.textContent = "No se pudo cargar el Pokémon. Inténtalo de nuevo.";
  }
}

paneles.forEach((panel, indice) => {
  const input = panel.querySelector("input");
  input.addEventListener("input", () => {
    const texto = input.value.trim().toLowerCase();
    const version = ++versiones[indice];
    clearTimeout(temporizadores[indice]);
    jugadores[indice] = null;
    mostrarPokemon(indice);
    mostrarSugerencias(indice, []);
    panel.querySelector(".estado").textContent = "";
    if (!texto) return;
    // Debounce: esperamos 300 ms desde la última tecla.
    temporizadores[indice] = setTimeout(() => buscarPokemon(indice, texto, version), 300);
  });
});

// 5. Batalla: el daño se calcula en esta función, sin otra llamada al api
function atacar(atacante, movimiento) {
  if (fase !== "batalla") return;
  const rival = 1 - atacante;
  const dano = Math.floor(Math.random() * 15) + 1;
  jugadores[rival].hp = Math.max(0, jugadores[rival].hp - dano);
  mensaje.textContent = `${jugadores[atacante].nombre} usó ${movimiento}: ¡${dano} de daño!`;
  if (jugadores[rival].hp === 0) {
    fase = "final";
    mensaje.textContent = `¡${jugadores[atacante].nombre} ganó la batalla!`;
    botonReiniciar.hidden = false;
  }
  actualizarInterfaz();
}

function reiniciarJuego() {
  fase = "seleccion";
  jugadores.fill(null); 
  paneles.forEach((panel, indice) => {
    versiones[indice]++;
    clearTimeout(temporizadores[indice]);
    panel.querySelector("input").value = "";
    panel.querySelector(".estado").textContent = "";
    mostrarSugerencias(indice, []);
  });
  mensaje.textContent = "Selecciona un Pokémon para cada jugador.";
  botonReiniciar.hidden = true;
  actualizarInterfaz();
}

botonReiniciar.addEventListener("click", reiniciarJuego);
