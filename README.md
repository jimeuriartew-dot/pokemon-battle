# Pokémon Battle

🎮 **Live URL aquí:** [Abrir Pokémon Battle](https://jimeuriartew-dot.github.io/pokemon-battle/)
Pokémon Battle es un juego web para dos jugadores. Cada jugador busca y selecciona un Pokémon; cuando ambos están listos, pueden usar sus movimientos para reducir la vida del rival. Gana quien lleve los puntos de vida del otro Pokémon a cero.
**Video Youtube** [Video y desafíos](https://youtu.be/GxsxzhLf_qw)
## Cómo jugar

1. Escribí el nombre de un Pokémon en el buscador del jugador 1 y seleccioná una sugerencia.
2. Repetí el proceso para el jugador 2.
3. Al seleccionar ambos Pokémon, comienza la batalla y se habilitan los movimientos.
4. Presioná un movimiento para atacar al Pokémon contrario. Cada ataque causa entre 1 y 15 puntos de daño aleatorio.
5. Cuando un Pokémon llega a 0 HP, se muestra el ganador y aparece el botón **Jugar de nuevo**.

La batalla es una versión simplificada: no se controlan turnos y los movimientos causan daño aleatorio, sin considerar su poder, tipo o efectividad en los juegos originales.

## Tecnologías y archivos

- **HTML:** estructura de la página, buscadores, paneles de jugadores y zona de mensajes.
- **CSS:** diseño visual, distribución de las tarjetas, botones y adaptación a pantallas pequeñas.
- **JavaScript:** solicitudes a la API, búsqueda, selección de Pokémon, estado de la partida y actualización de la interfaz.
- **PokéAPI:** fuente de los nombres, imágenes, estadísticas y movimientos de los Pokémon.

```text
pokemon-battle/
├── index.html
├── style.css
├── script.js
├── background-arena.png
└── README.md
```

## Cómo ejecutar el proyecto

Abrí `index.html` en un navegador o usá una extensión de servidor local como Live Server en VS Code. Se necesita conexión a internet para consultar PokéAPI y cargar la fuente externa. No se necesita una clave de API ni instalar dependencias.

## Consumo de PokéAPI

La URL base utilizada es:

```text
https://pokeapi.co/api/v2/pokemon/
```

Las solicitudes se hacen desde JavaScript con `fetch`, `async` y `await`. Después de cada solicitud se verifica `respuesta.ok` y se convierte la respuesta a JSON con `respuesta.json()`. Si ocurre un error, se muestra un mensaje en la interfaz.

### 1. Lista para la búsqueda

`obtenerListaPokemon()` solicita el siguiente recurso:

```text
https://pokeapi.co/api/v2/pokemon/?limit=1000
```

La aplicación guarda `datos.results` en la variable `listaPokemon` para reutilizar la lista mientras la página permanezca abierta. Cuando se escribe en un buscador, JavaScript filtra los nombres de esa lista con `includes()` y muestra hasta ocho coincidencias. La búsqueda está limitada a los primeros 1000 resultados solicitados.

Se usa **debounce**: se esperan 300 milisegundos desde la última tecla antes de buscar. Esto reduce las actualizaciones mientras la persona escribe. La primera búsqueda necesita la solicitud de la lista; una vez cargada, el filtrado se hace en JavaScript, sin una nueva consulta por cada letra.

### 2. Información del Pokémon seleccionado

Al seleccionar una sugerencia, `obtenerPokemon(nombre)` consulta el recurso individual, por ejemplo:

```text
https://pokeapi.co/api/v2/pokemon/pikachu
```

De la respuesta se utilizan:

| Dato | Propiedad de la respuesta | Uso |
| --- | --- | --- |
| Nombre | `name` | Identificar al Pokémon. |
| Imagen | `sprites.front_default` | Mostrar su imagen en la tarjeta. |
| Vida | `stats`, buscando la estadística `hp` | Definir los HP iniciales y máximos. |
| Movimientos | `moves` | Tomar los primeros cuatro nombres con `slice(0, 4)`. |

El navegador carga la imagen desde la URL recibida. Durante los ataques, el daño se calcula en JavaScript y no se hace otra solicitud a PokéAPI.

## Interfaz y lógica

La interfaz se divide en dos tarjetas, una por jugador. Cada tarjeta tiene un buscador, mensajes de estado, sugerencias y un espacio para mostrar al Pokémon, sus HP y movimientos.

El HTML define la estructura inicial. JavaScript crea y actualiza los elementos que dependen de los datos recibidos, como el nombre, la imagen, la barra `<progress>` y los botones de movimientos. CSS usa **Grid** para colocar los jugadores y los movimientos; una media query cambia la distribución de las tarjetas a una columna en pantallas de 680 px o menos.

La apariencia utiliza una imagen de fondo con una capa semitransparente, tarjetas claras, bordes azules y detalles amarillos. Los botones tienen estados visuales para `hover`, `active`, deshabilitado y foco de teclado.

El estado de la partida se guarda en el arreglo `jugadores` y en la variable `fase`, que puede ser `seleccion`, `batalla` o `final`. La función `actualizarInterfaz()` refleja el estado actual en la página. También se usan contadores de versión para evitar que una respuesta anterior de la API actualice una búsqueda que ya cambió.

En accesibilidad, los buscadores tienen etiquetas `<label>`, las imágenes cuentan con texto alternativo, las barras de vida tienen una etiqueta accesible y algunos mensajes usan `aria-live` para anunciar cambios.
