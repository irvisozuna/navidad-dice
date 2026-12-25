# La familia dice: Navidad

Requiere Node 18+ (sin `npm install`). Laptop y celulares en el mismo WiFi. Funciona sin internet: todo (letras, sonidos, QR) está en el proyecto.

    node server.js --abrir

O con doble clic: `iniciar.command` en Mac, `iniciar.bat` en Windows. La tele se abre sola en el navegador.

En Mac: si pregunta si Node puede aceptar conexiones entrantes, responde Permitir.

1. Abre en la laptop o tele el enlace `/tv?k=...` que imprime la terminal.
2. El conductor escanea el primer QR. Después toca "Ya escaneé, abrir el juego".
3. Cada quien escanea el segundo QR con su celular, pone su nombre y su foto (opcional) y entra a la sala; en la tele van apareciendo las caras. Cuando estén todos, el conductor toca «¡Estamos completos! Armar equipos» y la ruleta los reparte al azar. Quien llegue tarde entra solo al equipo con menos gente. Si alguien no tiene celular, el conductor escribe su nombre en «Alguien sin celular» y entra igual a la ruleta.

Las fotos se guardan en la carpeta `fotos/` de la laptop y no salen de tu red. Para borrarlas: en el conductor, «Nombres y partida» → «Vaciar la sala».

## Si un celular no carga
- Acepta el permiso del firewall para Node en redes privadas.
- No uses la red de invitados: suele aislar los dispositivos entre sí.
- En Windows córrelo desde PowerShell, no desde WSL2: la IP de WSL no se ve desde el WiFi.
- Puerto ocupado: `PORT=3001 node server.js` (PowerShell: `$env:PORT=3001; node server.js`).

La partida se guarda en `partida.json`. Las preguntas se editan en `preguntas.js` y el panel de juegos en `juegos.js`; reinicia después de cambiarlas.

## Juegos que se agregaron
- **El impostor:** todos reciben la misma palabra secreta, menos el impostor (2 si son 9 o más). En el conductor pon cuántos van a jugar. Luego se pasan el celular de equipo: cada quien toca «Ver mi palabra», la memoriza y toca «Ya la vi, pásalo». Se puede usar el celular de los dos equipos al mismo tiempo. Den pistas por turnos, señalen al impostor y el conductor revela la palabra y da los puntos.
- **Trivia de Sonora y México:** costumbres, lugares y datos del Censo 2020 del INEGI.
- **Dilo sin decirlo** y **Tararea la canción:** funcionan igual que la mímica, con reloj de un minuto.
- **Levanta la mano si…** y **Dos verdades y una mentira:** para platicar, sin puntos.
- *La familia dice* ahora incluye preguntas de Sonora y de México, y el conductor las saca en orden aleatorio.

## Sin internet (con un router propio)
1. Conecta la laptop al WiFi del router **antes** de correr `node server.js`: la IP se detecta al arrancar.
2. El router no debe tener activado el aislamiento de clientes (AP isolation) ni ser la red de invitados.
3. En los celulares, apaguen los datos móviles o acepten «Mantener conexión» cuando avise que la red no tiene internet.
4. Si el QR no abre, elige la IP del router en el selector de la tele.
