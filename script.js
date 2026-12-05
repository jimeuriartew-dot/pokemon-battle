async function obtenerPokemon(nombre) {
    const respuesta = await fetch(
    `https://pokeapi.co/api/v2/pokemon/${nombre}`
    );
    if (!respuesta.ok) {
        throw new Error("Falló encontrar los pokes")
    }
    const datos = await respuesta.json();

    return datos;


}

async function testingPokemon() {
  try {
    const pokemon = await obtenerPokemon("pikachu");

    console.log(pokemon);
    console.log(pokemon.name);
    console.log(pokemon.sprites.front_default);
  } catch (error) {
    console.error(error.message);
  }
}

testingPokemon();

function mostrarPokemon(pokemon, jugador) {



}

function atacar(jugadorAtacante) {


}

function reiniciarJuego() {
}