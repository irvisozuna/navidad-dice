# La familia dice: Navidad 🎄

Juego de concurso para la cena de Nochebuena. La tele es el tablero, cada celular es un botón y el conductor lleva el juego desde su propio celular. Corre en una laptop con Node.js: no hay que instalar nada más y **funciona sin internet**.

Además de lo navideño, trae preguntas de Sonora y de México: costumbres, comida, lugares y datos del Censo 2020 del INEGI.

**¿Tienes Mac con chip Apple?** [Descarga el juego listo para abrir](https://github.com/irvisozuna/navidad-dice/releases/latest) (37 MB, no hay que instalar nada). Para otras computadoras, ve a [Cómo arrancarlo](#cómo-arrancarlo).

![Menú de juegos en la tele](docs/capturas/menu.jpg)

## Qué trae

- **18 juegos:** encuestas tipo concurso, trivias, el impostor, mímica, baile congelado, retos de un minuto y cartas para platicar. La lista completa está en [Los juegos](#los-juegos).
- **Sala con fotos y ruleta:** cada quien escanea un QR, pone su nombre y su foto, y cuando ya están todos, una ruleta arma los equipos al azar. Nadie escoge equipo.
- **Un botón justo:** cada celular sincroniza su reloj con la laptop, así que gana quien presionó primero aunque su WiFi sea más lento.
- **Sin internet:** las letras, los sonidos y el generador de QR vienen en el proyecto. Basta con un router.
- **Sin dependencias:** un solo `server.js` que usa solo los módulos que ya trae Node. No hay `npm install`, hay lanzadores para abrirlo con doble clic en Mac y Windows, y se puede armar un ejecutable que no necesita Node.
- **La partida no se pierde:** los puntos, los nombres y los jugadores se guardan con cada cambio. Si se reinicia la laptop, el juego sigue donde iba.
- **Gente sin celular:** el conductor la agrega a mano y también entra a la ruleta.

## Lo que necesitas

- Una laptop con **Node.js 18 o más nuevo** (probado con Node 24). Se descarga en [nodejs.org](https://nodejs.org).
- Una tele conectada a la laptop por HDMI, o la pura pantalla de la laptop.
- Un WiFi al que se conecten la laptop y todos los celulares. No necesita tener internet.
- Celulares con navegador (iPhone o Android). No se instala ninguna app.

## Cómo arrancarlo

Solo hace falta instalar **Node.js** una vez. Descarga la versión LTS de [nodejs.org](https://nodejs.org) y dale siguiente a todo. Después, elige la forma que te acomode.

### Opción 1: con doble clic (la más fácil)

1. En esta página de GitHub, toca el botón verde **Code → Download ZIP** y descomprime el archivo.
2. Abre la carpeta y da doble clic en el lanzador de tu sistema:
   - **Mac:** `iniciar.command`. Si la Mac lo bloquea por ser de un desarrollador no identificado, ve a **Ajustes del Sistema → Privacidad y seguridad** y toca **Abrir de todos modos** (en versiones viejas de macOS: clic derecho → **Abrir**).
   - **Windows:** `iniciar.bat`. Si sale el aviso azul de SmartScreen, toca **Más información** → **Ejecutar de todas formas**. Si el firewall pregunta, permite el acceso en **redes privadas**.
   - **Linux:** en una terminal, `sh iniciar.command`.
3. Se abre una ventana negra (la terminal) y la tele se abre sola en el navegador. Deja esa ventana abierta mientras juegan; para apagar el juego, ciérrala.

Si a la computadora le falta Node.js o lo tiene muy viejo, el lanzador avisa y abre la página de descarga.

### Opción 2: un solo comando en la terminal

Descarga el juego y lo arranca. **Mac o Linux:**

```bash
curl -L https://github.com/irvisozuna/navidad-dice/archive/refs/heads/main.tar.gz | tar xz && cd navidad-dice-main && node server.js --abrir
```

**Windows** (en PowerShell):

```powershell
curl.exe -L -o navidad-dice.zip https://github.com/irvisozuna/navidad-dice/archive/refs/heads/main.zip; tar -xf navidad-dice.zip; cd navidad-dice-main; node server.js --abrir
```

Las siguientes veces ya no hay que descargar nada: entra a la carpeta con `cd navidad-dice-main` y corre `node server.js --abrir`. Si vuelves a correr el comando de descarga, se actualiza el juego y la partida guardada se conserva.

### Opción 3: con git

```bash
git clone https://github.com/irvisozuna/navidad-dice.git
cd navidad-dice
node server.js --abrir
```

Para recibir actualizaciones después: `git pull`.

### Opción 4: un ejecutable que no necesita Node

Si quieres llevarlo a una computadora donde no se va a instalar nada, puedes usar un solo archivo que ya trae Node adentro. Para Mac con chip Apple ya está armado en [Releases](https://github.com/irvisozuna/navidad-dice/releases/latest). Para otro sistema, ármalo tú. Se arma una vez, en una compu que sí tenga Node 20 o más nuevo (la primera vez necesita internet):

```bash
node herramientas/ejecutable.js
```

Queda en `dist/La familia dice` (en Windows, `dist/La familia dice.exe`). Pesa unos 115 MB porque lleva Node adentro. Cópialo a donde quieras, por ejemplo a una USB, y dale doble clic: se abre la terminal y la tele se abre sola en el navegador. La partida y las fotos se guardan en la misma carpeta donde esté el ejecutable.

- Se arma para el sistema donde lo corres: el que se arma en una Mac con chip Apple solo funciona en Macs con chip Apple. Para Windows, ármalo en una Windows.
- No está firmado por Apple ni por Microsoft. En otra Mac, la primera vez ve a **Ajustes del Sistema → Privacidad y seguridad → Abrir de todos modos**. En Windows: **Más información → Ejecutar de todas formas**.
- Si el puerto 3000 está ocupado, usa el siguiente libre. Si el juego ya estaba abierto, solo abre la tele.

### Qué vas a ver

La tele se abre sola gracias a `--abrir`. Sin esa opción, abre a mano el enlace que muestra la terminal:

```
  Pantalla (tele o laptop):  http://localhost:3000/tv?k=1a2b3c4d
  Red detectada:             192.168.1.70
  Los QR para conductor y jugadores salen en la pantalla.
  Para apagar el juego: Ctrl+C o cierra esta ventana.
```

- En Mac, si pregunta si Node puede aceptar conexiones entrantes, responde **Permitir**.
- Para usar otro puerto: `PORT=3001 node server.js` (en PowerShell: `$env:PORT=3001; node server.js`).
- La `k` del enlace es la clave del conductor. Se genera la primera vez y protege la tele y el panel del conductor. Los jugadores no la necesitan.

## Cómo se juega

1. **La tele.** Abre en la laptop el enlace `/tv?k=...` que salió en la terminal y ponlo en pantalla completa.
2. **El conductor.** La tele muestra un QR para el conductor. Lo escanea quien va a leer las preguntas. En su celular salen las respuestas, así que nadie más debe verlo. Luego, en la tele, toca **«Ya escaneé, abrir el juego»**.
3. **La sala.** Ahora la tele muestra el QR de jugadores. Cada quien lo escanea, escribe su nombre, se toma una selfie o escoge una foto (es opcional) y toca **«Entrar a la sala»**. En la tele van apareciendo las caras. A quien no tenga celular, el conductor lo agrega en **«Alguien sin celular»**.
4. **La ruleta.** Cuando estén todos, el conductor toca **«¡Estamos completos! Armar equipos»**. La tele gira las fotos y va mandando a cada persona a un equipo, y cada celular avisa «¡Te tocó…!». Si no les gusta cómo quedó, el conductor toca **«Volver a sortear»**. Quien llegue tarde entra solo al equipo con menos gente.
5. **A jugar.** El conductor elige el juego en su celular y la tele lo muestra con sus reglas. El conductor marca los aciertos y los errores, y los puntos se suman solos. Si se equivoca, toca **«Deshacer»**. También puede sumar o quitar 10 puntos a mano.

En **«Nombres y partida»** el conductor puede cambiar el nombre de los equipos, volver a mostrar el QR, borrar los puntos o vaciar la sala (esto último borra los jugadores y sus fotos).

<p align="center">
  <img src="docs/capturas/cel-entrar.png" width="240" alt="Celular: entrar a la sala con nombre y foto">
  <img src="docs/capturas/cel-boton.png" width="240" alt="Celular: el botón y el equipo que te tocó">
  <img src="docs/capturas/conductor.png" width="240" alt="Celular del conductor: la sala con quienes llegaron">
</p>

![La ruleta ya armó los equipos](docs/capturas/ruleta.jpg)

## Los juegos

| Juego | Cómo se juega | Puntos |
|---|---|---|
| **La familia dice** | Encuesta al estilo de los concursos de la tele. Uno de cada familia se enfrenta con el botón, y el que gana decide si su familia juega. Tienen que atinarle a todas las respuestas antes de juntar 3 errores. Si llegan a 3, la otra familia puede robar los puntos con una sola respuesta. | La suma de las respuestas descubiertas (el conductor puede hacer que valga doble o triple) |
| **Trivia navideña** | El primero en presionar contesta. | 20 |
| **Trivia de Sonora y México** | Costumbres, lugares y datos del censo. El primero en presionar contesta. | 20 |
| **Adivina con emojis** | ¿Qué película, canción, comida o cosa es? | 20 |
| **Adivina el villancico** | La tele toca la melodía. Presiona cuando la sepas. | 20 |
| **Adivinanzas** | El conductor la lee y el primero en presionar contesta. | 20 |
| **El impostor** | Todos reciben la misma palabra secreta menos el impostor (2 impostores si son 9 o más). Se pasan el celular del equipo: cada quien toca «Ver mi palabra», la memoriza y lo pasa. Dan pistas por turnos y señalan al impostor. | 30 |
| **¡Botón!** | Toca lo que diga la tele. Al oír «¡Botón!», presiona. Si te adelantas, pierdes. | 10 |
| **Baile congelado** | Bailen con la música. Cuando se corta, nadie se mueve. El último en pie gana. | 30 |
| **Reto de baile** | Uno de cada familia baila lo mismo durante 30 segundos. Gana el que reciba más aplausos. | 20 |
| **Mímica** | Uno actúa sin hablar y su familia adivina todas las que pueda en un minuto. | 10 por palabra |
| **Dilo sin decirlo** | Uno describe la palabra hablando, sin decirla ni hacer señas, durante un minuto. | 10 por palabra |
| **Tararea la canción** | Uno tararea sin decir la letra y su familia adivina todas las canciones que pueda en un minuto. | 10 por canción |
| **Retos de un minuto** | Uno contra uno, con cosas de la casa. | 30 |
| **Basta navideño** | Escriban una palabra por categoría con la letra que salga. | 20 |
| **¿Quién es más probable?** | A la cuenta de tres, todos señalan a alguien. | Sin puntos |
| **Levanta la mano si…** | Levanta la mano si te ha pasado. Puro chisme. | Sin puntos |
| **Dos verdades y una mentira** | Uno cuenta tres cosas sobre sí mismo y una es mentira. | Sin puntos |

<p align="center">
  <img src="docs/capturas/pregunta.jpg" width="49%" alt="Una pregunta de la trivia de Sonora con la foto de quien ganó el botón">
  <img src="docs/capturas/impostor.jpg" width="49%" alt="El impostor: la tele cuenta cuántos ya vieron su palabra">
</p>

## Agregar o cambiar preguntas

Todo se edita en dos archivos. Después de cambiarlos hay que reiniciar el servidor (`Ctrl+C` y otra vez `node server.js`); la partida guardada no se pierde.

**`preguntas.js`**: en «La familia dice», cada respuesta es `[texto, puntos]`, ordenadas de mayor a menor y con un máximo de 8 por pregunta. Los puntos son inventados: si encuestas a tu familia, ponle los suyos.

```js
exports.dice = [
  { q: 'Menciona algo que nunca falta en la cena de Navidad',
    a: [['Tamales', 34], ['Pavo', 24], ['Ponche', 15], ['Ensalada de manzana', 11]] },
];

// Trivias: [pregunta, respuesta]
exports.sonora = [
  ['¿Con qué estado de Estados Unidos comparte Sonora la misma hora todo el año?', 'Arizona'],
];
```

**`juegos.js`**: el menú de juegos. Cada juego tiene su nombre, su tipo, los puntos, los segundos del reloj, las reglas (`como`) y sus `cartas`. Para añadir palabras de mímica, retos o cartas, agrégalas a la lista `cartas` del juego.

## Cómo funciona por dentro

```
navidad-dice/
├── iniciar.command    lanzador con doble clic para Mac (y Linux con sh)
├── iniciar.bat        lanzador con doble clic para Windows
├── herramientas/
│   └── ejecutable.js    arma el ejecutable que no necesita Node
├── server.js          servidor HTTP, estado del juego y reglas
├── juegos.js          el menú de juegos, sus reglas y sus cartas
├── preguntas.js       preguntas de «La familia dice» y de las trivias
├── public/
│   ├── tv.html          la tele: tablero, sala, ruleta y sonidos
│   ├── conductor.html   el panel del conductor
│   ├── boton.html       el celular de cada jugador
│   ├── base.css         colores y letras compartidas
│   ├── qrcode.js        generador de QR
│   └── *.woff2          letras Lilita One y Rubik
├── partida.json       (se crea solo) la partida guardada; no se sube a git
└── fotos/             (se crea sola) las fotos de los jugadores; no se sube a git
```

- **Un estado y tres vistas.** El servidor guarda la partida en memoria y la escribe en `partida.json` con cada cambio. Cada pantalla recibe por Server-Sent Events (`/api/events`) solo lo que le toca: la tele no ve las respuestas antes de tiempo, los jugadores no ven lo que ve el conductor, y la palabra del impostor solo viaja al celular que la pide.
- **El botón.** Al abrir la página, el celular mide la diferencia entre su reloj y el de la laptop (`/api/time`). Cada vez que alguien presiona, se envía la hora ya corregida. El servidor espera 150 ms para comparar pulsaciones casi simultáneas y le reconoce hasta 250 ms de retraso a una red lenta.
- **Las fotos.** Se recortan y comprimen en el mismo celular (320×320 en JPEG) antes de enviarse. El servidor revisa que de verdad sea un JPEG de menos de 300 KB y lo guarda en `fotos/`. Las listas usan un id público; el id secreto de cada celular nunca se comparte.
- **La ruleta** se sortea en el servidor: baraja a los jugadores y los reparte alternando equipos. La tele solo la anima.
- **Reconexión.** Si se reinicia el servidor o un celular pierde la señal, el celular se vuelve a unir solo, con su nombre, su foto y su equipo.
- **Sonidos y melodías** se generan en la tele con Web Audio. No hay archivos de audio.

| Ruta | Para qué sirve |
|---|---|
| `GET /` | La página del jugador |
| `GET /tv?k=…` | La tele (pide la clave) |
| `GET /conductor?k=…` | El panel del conductor (pide la clave) |
| `GET /api/events?role=tv\|host\|player` | Actualizaciones en vivo (SSE) |
| `GET /api/time` | Reloj para sincronizar el botón |
| `GET /api/info?k=…` | Las IP de la laptop, para los QR |
| `POST /api/join` | Entrar a la sala o cambiar el nombre |
| `POST /api/foto` | Subir la foto |
| `POST /api/buzz` | Presionar el botón |
| `POST /api/peek` | Ver la palabra del impostor |
| `POST /api/act?k=…` | Las acciones del conductor |
| `GET /foto/<id>.jpg` | La foto de un jugador |

## Jugar sin internet (con un router propio)

1. Conecta la laptop al WiFi del router **antes** de correr `node server.js`, porque la IP se detecta al arrancar.
2. El router no debe tener activado el aislamiento de clientes (AP isolation) ni ser la red de invitados.
3. En los celulares, apaguen los datos móviles, o acepten «Mantener conexión» cuando avise que la red no tiene internet.
4. Si el QR no abre, elige la IP del router en el selector de la tele.

## Si algo falla

- **Un celular no abre la página:** acepta el permiso del firewall para Node en redes privadas, no uses la red de invitados (suele aislar los dispositivos entre sí) y revisa que el celular esté en el mismo WiFi y con los datos apagados.
- **En Windows:** córrelo desde PowerShell, no desde WSL2, porque la IP de WSL no se ve desde el WiFi.
- **Un celular se queda en «Reconectando…» o su botón no responde:** recarga la página, o bloquea y desbloquea el teléfono.
- **El puerto está ocupado:** usa otro con `PORT=3001 node server.js`.

## Privacidad

Todo se queda en la laptop. Las fotos se guardan en `fotos/` y la partida (con la clave del conductor y los nombres) en `partida.json`. Los dos están en el `.gitignore` para que nunca se suban al repositorio. Para borrar las fotos, en el conductor ve a «Nombres y partida» → «Vaciar la sala».

## ¿Y si lo quiero en internet?

El juego está pensado para la red de la casa. Para subirlo a la web se necesita un servidor Node que mantenga conexiones abiertas (por SSE) y que corra en una sola instancia, como un VPS o Render. Las plataformas serverless como Vercel o Netlify no sirven para esto. Ojo: en internet, cualquiera con el enlace de jugador podría entrar a la sala.

## Créditos y licencias

El código del juego tiene licencia **MIT** (ver [`LICENSE`](LICENSE)): cualquiera puede usarlo, cambiarlo y compartirlo, siempre que conserve el aviso de la licencia. Las letras y el generador de QR conservan sus propias licencias:

- Letras **Rubik** (The Rubik Project Authors) y **Lilita One** (Juan Montoreano), con licencia SIL Open Font License 1.1. Ver `LICENCIA-Rubik-OFL.txt` y `LICENCIA-Lilita-OFL.txt`.
- Generador de QR de **Kazuhiko Arase**, con licencia MIT (el aviso está dentro de `public/qrcode.js`). «QR Code» es marca registrada de DENSO WAVE.
- Datos de población del Censo de Población y Vivienda 2020 del INEGI. Los puntos de las encuestas son inventados.

Hecho en Sonora. ¡Feliz Navidad! 🌵🎄
