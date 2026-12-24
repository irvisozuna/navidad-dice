// Panel de juegos. Agrega, quita o cambia cartas; reinicia el servidor después.
// tipo quiz: [pregunta, respuesta] · tipo reloj/cartas: texto o [título, detalle]
// tipo impostor: [categoría, palabra] · tipo mimica: palabras; «verbo» es lo que hace el que pasa
const { rapida, sonora } = require('./preguntas.js');

// Melodías de dominio público: [nota MIDI, tiempos]
const n = s => s.trim().split(/\s+/).map(x => x.split(':').map(Number));
exports.musica = [
  ['Jingle Bells', 200, n('64:1 64:1 64:2 64:1 64:1 64:2 64:1 67:1 60:1 62:1 64:4 65:1 65:1 65:1 65:1 65:1 64:1 64:1 64:1 64:1 62:1 62:1 64:1 62:2 67:2')],
  ['Noche de paz', 110, n('67:1.5 69:.5 67:1 64:3 67:1.5 69:.5 67:1 64:3 74:2 74:1 71:3 72:2 72:1 67:3')],
  ['Deck the Halls (el del fa la la la)', 160, n('72:1.5 70:.5 69:1 67:1 65:1 67:1 69:1 65:1 67:.5 69:.5 70:.5 67:.5 69:1.5 67:.5 65:1 64:1 65:2')],
  ['We Wish You a Merry Christmas', 150, n('62:1 67:1 67:.5 69:.5 67:.5 66:.5 64:1 64:1 64:1 69:1 69:.5 71:.5 69:.5 67:.5 66:1 62:1 62:1 71:1 71:.5 72:.5 71:.5 69:.5 67:1 64:1 62:.5 62:.5 64:1 69:1 66:1 67:2')],
  ['Al mundo paz (Joy to the World)', 110, n('72:1 71:.75 69:.25 67:1.5 65:.5 64:1 62:1 60:1.5 67:.5 69:1.5 69:.5 71:1.5 71:.5 72:3')],
  ['Oh árbol de Navidad (O Tannenbaum)', 100, n('67:.5 72:.75 72:.25 72:1 74:.5 76:.75 76:.25 76:1.5 76:.5 74:.5 76:.5 77:1 71:1 74:1 72:1.5')],
  ['Adeste fideles (Venid, fieles todos)', 120, n('67:1 67:2 62:1 67:1 69:2 62:2 71:1 69:1 71:1 72:1 71:2 69:1 67:1 67:2 66:1 64:1 66:1 67:1 69:1 71:1 66:2 64:1.5 62:.5 62:3')],
  ['Auld Lang Syne (la del abrazo de Año Nuevo)', 110, n('60:1 65:1.5 65:.5 65:1 69:1 67:1.5 65:.5 67:1 69:1 65:1.5 65:.5 69:1 72:1 74:3')],
];

exports.juegos = {
  dice: { nombre: 'La familia dice', tipo: 'dice', como: 'Adivinen las respuestas más populares.' },
  rapida: { nombre: 'Trivia navideña', tipo: 'quiz', pts: 20, como: 'El primero en presionar contesta.', cartas: rapida },
  sonora: { nombre: 'Trivia de Sonora y México', tipo: 'quiz', pts: 20, como: 'Costumbres, lugares y datos del censo. El primero en presionar contesta.', cartas: sonora },
  emojis: { nombre: 'Adivina con emojis', tipo: 'quiz', pts: 20, como: '¿Qué película, canción, comida o cosa es?', cartas: [
    ['🏠👦😱', 'Mi pobre angelito'], ['💚😠🎁🐶', 'El Grinch'], ['🚂❄️🎅', 'El Expreso Polar'], ['❄️👸👸⛄', 'Frozen'],
    ['🎃💀🎄', 'El extraño mundo de Jack'], ['🦌🔴👃', 'Rodolfo el reno'], ['🌙🕊️', 'Noche de paz'], ['🐟🐟🐟🌊', 'Los peces en el río'],
    ['🔔⬆️🔔', 'Campana sobre campana'], ['🎅➡️🏙️', 'Santa Claus llegó a la ciudad'], ['⚪🎄', 'Blanca Navidad'], ['👻👻👻👴💰', 'Un cuento de Navidad (Scrooge)'],
    ['👶🍩👑', 'La rosca de Reyes'], ['🍇🕛🎆', 'Las doce uvas'], ['🐪🐪🐪⭐', 'Los Reyes Magos'], ['⭐🏏🍬', 'La piñata'], ['🌽🫔☕', 'Tamales con atole'],
    ['🌭🥓🫘', 'Hot dog sonorense'], ['🔥🥩🧅', 'Carne asada'], ['🦌💃🪘', 'Danza del venado'], ['🌵☀️🥵', 'El calor de Hermosillo'],
    ['🍊⚾', 'Naranjeros de Hermosillo'], ['🏝️🦈', 'Isla Tiburón'], ['🤠🐴🤡', 'Payaso de rodeo'], ['🌮🐷🍍', 'Tacos al pastor'], ['💀🌼🕯️', 'Día de Muertos'] ] },
  villancico: { nombre: 'Adivina el villancico', tipo: 'quiz', pts: 20, como: 'La tele toca la melodía. Presiona cuando la sepas.', cartas: exports.musica.map(m => ['¿Qué canción es?', m[0]]) },
  adivinanza: { nombre: 'Adivinanzas', tipo: 'quiz', pts: 20, como: 'El conductor la lee; el primero contesta.', cartas: [
    ['Me cuelgan con cariño, me pegan sin razón, y cuando me rompo todos corren un montón.', 'La piñata'],
    ['Tengo hojas y no soy libro, me visten y no soy persona, y en enero nadie me perdona.', 'El árbol de Navidad'],
    ['Me desvistes para comerme y mi ropa es de maíz.', 'El tamal'],
    ['Soy redonda y brillante; si me tiras, adiós. Vivo colgada un mes y once guardada en un cajón.', 'La esfera'],
    ['Tengo nariz de zanahoria y le tengo pavor al sol.', 'El muñeco de nieve'],
    ['Entro por donde sale el humo y salgo sin despedirme.', 'Santa Claus'],
    ['Me escondo en el pan y al que me encuentra le sale caro.', 'El niño de la rosca'],
    ['Me sirven hirviendo, llevo fruta y caña, y los grandes me agregan una maña.', 'El ponche'],
    ['Estoy arriba del árbol y no soy pájaro; guié a tres y no soy mapa.', 'La estrella'],
    ['Prendemos y apagamos toda la noche, y si una falla, fallan todas.', 'Las luces de Navidad'],
    ['Ayer fui cena, hoy soy desayuno y dicen que sé mejor.', 'El recalentado'],
    ['Me envuelven, me mueven, me adivinan y al final me rompen el vestido.', 'El regalo'] ] },
  impostor: { nombre: 'El impostor', tipo: 'impostor', pts: 30, como: 'Todos reciben la misma palabra secreta menos el impostor. Den pistas y descúbranlo.', cartas: [
    ['Comida', 'Carne asada'], ['Comida', 'Coyotas'], ['Comida', 'Hot dog sonorense'], ['Comida', 'Tamales'], ['Comida', 'Menudo'], ['Comida', 'Burro de machaca'],
    ['Comida', 'Pozole'], ['Comida', 'Raspado'], ['Comida', 'Caldo de queso'], ['Comida', 'Tacos de cabeza'], ['Comida', 'Elote'], ['Comida', 'Rosca de Reyes'],
    ['Lugar', 'Bahía de Kino'], ['Lugar', 'San Carlos'], ['Lugar', 'Puerto Peñasco'], ['Lugar', 'Álamos'], ['Lugar', 'Cerro de la Campana'], ['Lugar', 'El Oxxo'],
    ['Lugar', 'El tianguis'], ['Lugar', 'La iglesia'], ['Lugar', 'El estadio de béisbol'], ['Lugar', 'El aeropuerto'], ['Lugar', 'El hospital'], ['Lugar', 'Tucson'],
    ['Cosa de la casa', 'El cooler'], ['Cosa de la casa', 'El boiler'], ['Cosa de la casa', 'La chancla'], ['Cosa de la casa', 'La hielera'], ['Cosa de la casa', 'El control de la tele'], ['Cosa de la casa', 'El garrafón'],
    ['Navidad', 'Santa Claus'], ['Navidad', 'El Grinch'], ['Navidad', 'La piñata'], ['Navidad', 'El nacimiento'], ['Navidad', 'El intercambio'], ['Navidad', 'El recalentado'],
    ['Animal', 'La cachora'], ['Animal', 'El coyote'], ['Animal', 'El venado'], ['Animal', 'La víbora de cascabel'], ['Animal', 'El borrego cimarrón'], ['Animal', 'El burro'],
    ['Persona', 'El mariachi'], ['Persona', 'La maestra'], ['Persona', 'El doctor'], ['Persona', 'El señor de los elotes'], ['Persona', 'El beisbolista'], ['Persona', 'La abuela'] ] },
  reflejos: { nombre: '¡Botón!', tipo: 'reflejos', pts: 10, como: 'Toca lo que diga la tele. Al oír «¡Botón!», presiona. Si te adelantas, pierdes.', cartas: ['Cabeza', 'Hombros', 'Rodillas', 'Orejas', 'Nariz', 'Panza', 'Codos', 'Pies', 'Cachetes', '¡Bota!', '¡Botella!'] },
  congelados: { nombre: 'Baile congelado', tipo: 'congelados', pts: 30, como: 'Bailen con la música. Cuando se corta, nadie se mueve. El último en pie gana.' },
  baile: { nombre: 'Reto de baile', tipo: 'reloj', secs: 30, pts: 20, como: 'Uno de cada familia baila lo mismo. Gana el que reciba más aplausos.', cartas: [
    'Baila como Santa atorado en la chimenea', 'Baila cumbia cargando una charola de tamales', 'Baila como tu tío después del tercer ponche', 'Baila como muñeco de nieve derritiéndose',
    'Baila quebradita con una almohada', 'Baila como reno que pisó hielo', 'Baila sin mover los pies', 'Baila como robot al que se le acaba la pila', 'Baila como la abuela en su boda',
    'Baila salsa en cámara lenta', 'Baila como si trajeras un suéter que pica', 'Imiten a otro familiar bailando', 'Inventen un paso y que todos lo copien', 'Baila como piñata a la que le están pegando'] },
  mimica: { nombre: 'Mímica', tipo: 'mimica', secs: 60, pts: 10, como: 'Uno actúa sin hablar y su familia adivina todas las que pueda en un minuto.', cartas: [
    'Romper la piñata', 'Envolver un regalo', 'Pelar un tamal', 'Santa Claus', 'El Grinch', 'Armar el árbol', 'Un reno', 'Muñeco de nieve', 'Pedir posada', 'Quemarse con el ponche',
    'Abrir un regalo feo', 'Comer doce uvas', 'La foto familiar', 'Tío dormido en el sillón', 'Desenredar las luces', 'Probarse ropa que no queda', 'Buscar el niño en la rosca', 'Cargar el hielo',
    'Prender el boiler', 'Mi pobre angelito', 'Los Reyes Magos', 'Un pavo', 'Bailar cumbia', 'Buscar estacionamiento', 'Esconder un regalo', 'Lavar los trastes', 'Tomarse una selfie', 'Regatear en el mercado'] },
  dilo: { nombre: 'Dilo sin decirlo', tipo: 'mimica', verbo: 'Describe', secs: 60, pts: 10, como: 'Uno describe la palabra hablando, sin decirla ni hacer señas, y su familia adivina todas las que pueda en un minuto.', cartas: [
    'Carne asada', 'Coyotas', 'Hot dog', 'Bahía de Kino', 'Abuela', 'Chancla', 'Cooler', 'Boiler', 'Piñata', 'Tamal', 'Mariachi', 'Naranjeros',
    'Celular', 'Selfie', 'Pozole', 'Telenovela', 'Tortillería', 'Quinceañera', 'Boda', 'Bautizo', 'Graduación', 'Dentista', 'Peluquería', 'Lotería',
    'Fútbol', 'Béisbol', 'Playa', 'Desierto', 'Sahuaro', 'Cachora', 'Raspado', 'Tianguis', 'Oxxo', 'Camión', 'Aeropuerto', 'Compadre',
    'Suegra', 'Recalentado', 'Reyes Magos', 'Alberca', 'Hielera', 'Las mañanitas', 'Chiltepín', 'Bacanora', 'Sobaquera', 'Danza del venado', 'Calor', 'Vacaciones'] },
  tararea: { nombre: 'Tararea la canción', tipo: 'mimica', verbo: 'Tararea', secs: 60, pts: 10, como: 'Uno tararea sin decir la letra y su familia adivina todas las canciones que pueda en un minuto.', cartas: [
    'Las mañanitas', 'Cielito lindo', 'La cucaracha', 'El Rey', 'La Bamba', 'Bésame mucho', 'Amor eterno', 'Payaso de rodeo', 'La chona', 'La bikina',
    'Sabor a mí', 'Querida', 'Como la flor', 'El son de la negra', 'México lindo y querido', 'Macarena', 'Feliz Navidad', 'El burrito sabanero', 'Los peces en el río',
    'Campana sobre campana', 'Cumpleaños feliz', 'La Adelita', 'La puerta negra', 'Caminos de Michoacán', 'Te lo pido por favor', 'Si nos dejan',
    'Tragos amargos', 'El triste', 'Baila esta cumbia', 'Despacito', 'Cumbia sobre el río'] },
  minuto: { nombre: 'Retos de un minuto', tipo: 'reloj', secs: 60, pts: 30, como: 'Uno contra uno, con cosas de la casa.', cartas: [
    ['Bombones a ciegas', 'Con los ojos vendados y una espátula, pasa bombones de un plato a otro. Gana quien junte más.'],
    ['Sacude las notitas', 'Pégate 10 notas adhesivas en la ropa y tíralas bailando, sin usar las manos.'],
    ['Jala el vaso', 'Pon un vaso con agua sobre una tira de papel de baño. Acércalo jalando el papel, sin romperlo.'],
    ['Playera y globo', 'Ponte una playera extra mientras mantienes un globo en el aire.'],
    ['Bola de nieve', 'Encesta bolas de papel en una cubeta desde tres pasos. Gana quien meta más.'],
    ['Regalo con guantes', 'Desenvuelve un regalo con muchas capas usando guantes de cocina.'],
    ['Billetes a ciegas', 'Con los ojos vendados, saca billetes de juguete de la mesa usando espátula y plato.'],
    ['Gato con carreritas', 'Marquen un gato en el piso. Por turnos corren a poner su vaso. Gana la primera línea.'],
    ['Torre de vasos', 'Construye la torre más alta que aguante tres segundos en pie.'],
    ['Muñeco de papel', 'Envuelvan a uno del equipo como muñeco de nieve con papel de baño, sin taparle la cara.'] ] },
  basta: { nombre: 'Basta navideño', tipo: 'reloj', secs: 60, pts: 20, como: 'Escriban una palabra por categoría con la letra que salga.', cartas: 'ABCDEFGLMNPRST'.split('').map(l => [l, 'Comida · Regalo · Personaje · Canción o película · Algo que hay en la casa']) },
  quien: { nombre: '¿Quién es más probable?', tipo: 'cartas', como: 'A la cuenta de tres, todos señalan a alguien. Sin puntos.', cartas: [
    '¿Quién se va a dormir antes de las doce?', '¿Quién llega tarde hasta a su propia fiesta?', '¿Quién ya abrió un regalo a escondidas?', '¿Quién repite plato tres veces?', '¿Quién va a llorar en el brindis?',
    '¿Quién regala lo que le regalaron?', '¿Quién compró todo hoy en la mañana?', '¿Quién pone siempre la misma canción?', '¿Quién se lleva más recalentado?', '¿Quién no va a ayudar con los trastes?',
    '¿Quién baila mejor de la familia?', '¿Quién cuenta la misma historia cada Navidad?', '¿Quién sería el peor Santa Claus?', '¿Quién rompería la dieta primero?', '¿Quién se pierde camino al baño?', '¿Quién manda más piolines en el grupo?'] },
  nunca: { nombre: 'Levanta la mano si…', tipo: 'cartas', antes: 'Levanta la mano si…', lema: 'A la cuenta de tres, ¡manos arriba! Y que cuenten la historia.', como: 'Levanta la mano si te ha pasado. Sin puntos, puro chisme.', cartas: [
    'te has quemado con el cinturón del carro en verano', 'has comprado coyotas en la carretera', 'has ido a Tucson solo a comprar ropa', 'te has dormido en misa',
    'has dicho «ahorita voy» y nunca fuiste', 'has regalado algo que te regalaron', 'le has dicho «plebe» a alguien hoy', 'duermes con el abanico prendido aunque haga frío',
    'te ha tocado un chanclazo', 'has fingido que te gustó un regalo', 'llegaste tarde a esta cena', 'has visto la misma película navideña más de tres veces',
    'te sabes el paso de «Payaso de rodeo»', 'tienes una bolsa llena de bolsas en tu casa', 'guardas los moños de los regalos para reusarlos', 'alguna vez mordiste un tamal con todo y hoja',
    'has llorado con una telenovela', 'has dicho «ya voy en camino» sin haber salido', 'ya comiste más de tres tamales hoy', 'has ido a Bahía de Kino en Semana Santa'] },
  verdades: { nombre: 'Dos verdades y una mentira', tipo: 'cartas', antes: 'Dos verdades y una mentira', lema: 'Quien pasa dice tres cosas del tema y la familia adivina cuál es la mentira.', como: 'Uno cuenta tres cosas y una es mentira. Sin puntos.', cartas: [
    'Sobre cuando eras niño', 'Sobre tu primer trabajo', 'Sobre un viaje que hiciste', 'Sobre tu comida favorita', 'Sobre cómo conociste a tu pareja (o tu primer amor)', 'Sobre la escuela',
    'Sobre algo que te da miedo', 'Sobre una Navidad pasada', 'Sobre un talento oculto', 'Sobre algo vergonzoso que te pasó', 'Sobre un famoso que viste en persona', 'Sobre tu primer carro o celular'] },
};
