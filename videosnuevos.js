/* Vídeos con sus propias preguntas, para todos los modos. Primero, código de YouTube|nombre|segundos (si no vale el trozo de siempre, hacia el 12 %);
   debajo, sus preguntas: modo o tema|pregunta|correcta|tres falsas. Solo salen si el vídeo está en el almacén. Se ponen en marcha en videospi.js.
   Al final, solo con el código, preguntas para otros modos de vídeos que ya estaban en videospi.js. */
const VIDEOS_NUEVOS = `
zHIIzcWqsP0|Las nutrias que se cogen de la mano
peques|¿Por qué se cogen de la mano las nutrias marinas mientras duermen?|Para no separarse flotando|Para bailar|Porque tienen miedo|Para nadar más deprisa
N7IZmRnAo6s|Snowball, la cacatúa que baila
peques|¿Qué pájaro es este que baila tan bien?|Una cacatúa|Una paloma|Un búho|Una gaviota
tCKstDXMslQ|Tillman, el perro patinador
peques|¿Sobre qué va montado este perro?|Un monopatín|Un trineo|Una bicicleta|Una moto
JOCtdw9FG-s|El hámster que come burritos
peques|¿Qué le han cocinado a este hámster?|Burritos pequeñitos|Una tortilla de patatas|Una paella|Un plato de sopa
sGF6bOi1NfA|Los pandas en el tobogán
peques|¿Qué comen casi todo el día los osos panda?|Bambú|Pescado|Miel|Zanahorias
Tcx6YyXvvRI|Los pingüinos que se caen
peques|¿Qué les pasa a estos pingüinos?|Que no paran de caerse|Que están volando|Que juegan al fútbol|Que se han dormido
9dfWzp7rYR4|Los pingüinos voladores de la BBC|25-57
peques|¿Qué es mentira en este vídeo?|Que los pingüinos vuelen|Que los pingüinos naden|Que haga frío|Que los pingüinos sean pájaros
ES32UFlPOUA|El perezoso que cruza la carretera
peques|¿Qué animal es este, que va tan despacio?|Un perezoso|Un koala|Un oso hormiguero|Un mapache
peques|¿Para qué baja del árbol el perezoso una vez a la semana?|Para hacer caca|Para ir a comprar|Para hacer deporte|Para bañarse
XocHDvHlcJM|El pulpo que se camufla
peques|¿Cuántos corazones tiene un pulpo como este?|Tres|Uno|Ninguno|Ocho
z3oh73amxQo|La lengua del camaleón
peques|¿Con qué caza el camaleón?|Con la lengua|Con la cola|Con las orejas|Con una red
rfbb4yRBH64|El mapache y el algodón de azúcar
peques|¿Qué le ha pasado al algodón de azúcar de este mapache?|Que se ha deshecho en el agua|Que se lo ha quitado un perro|Que ha salido volando|Que se ha hecho más grande
pgtmlVqCKxc|La mariposa que sale de la crisálida
peques|¿Qué era esta mariposa antes de tener alas?|Una oruga|Un gusano de seda|Una abeja|Un caracol
qfxUt9UM0nc|Las cabritas en pijama
peques|¿Cómo se llaman las crías de cabra, como estas?|Cabritos|Corderos|Terneros|Potros
peques|¿Qué llevan puesto estos animales?|Un pijama|Un bañador|Una corbata|Unos patines
ccsvJMkF5Bs|El pez globo hinchándose
peques|¿Por qué se hincha este pez?|Para que no se lo coman|Porque ha comido mucho|Para subir al cielo|Porque tiene hipo
WCcLMNcWZOc|El combate de boxeo de los canguros
peques|¿Dónde lleva mamá canguro a su cría?|En una bolsa en la barriga|En la espalda|En la boca|En la cola
X4fAkxZxHDw|El suricato que se queda dormido
peques|¿Qué personaje de «El rey león» es un animal como este?|Timón|Pumba|Simba|Zazú
uQ05eALMBEo|El récord de cola y caramelos
peques|¿Qué se echa en la botella de cola para que salga este chorro?|Caramelos de menta|Sal y pimienta|Un cubito de hielo|Una aspirina de fresa
vbjko3M0JT4|El récord de las fichas de dominó
peques|¿Cuántos puntos tiene, como mucho, cada mitad de una ficha de dominó?|Seis|Cuatro|Diez|Doce
3BKV7mYhgpI|El récord del cubo de Rubik
peques|¿Cuántos colores tiene un cubo de Rubik?|Seis|Cuatro|Nueve|Doce
fn3KWM1kuAw|Los robots que bailan
peques|¿Quiénes son estos bailarines?|Robots de verdad|Personas disfrazadas|Dibujos animados|Marionetas con hilos
ciencias|¿Qué empresa ha hecho los robots que bailan en este vídeo?|Boston Dynamics|Roomba|Nintendo|Siemens
o8TssbmY-GM|Escurrir un trapo en el espacio|114-146
peques|¿Dónde está este hombre, que el agua no se le cae al suelo?|En el espacio|En el fondo del mar|En un iglú|Dentro de un volcán
ciencias|¿Qué le pasa al agua al escurrir un trapo en la Estación Espacial?|Se queda pegada a las manos|Hierve al momento|Se congela|Cae más despacio
kHBcVlqpvZ8|El perro robot que baila
peques|¿A qué animal se parece este robot?|A un perro|A un pez|A una serpiente|A un pájaro
emXB39CMK8I|Pocoyó baila Gangnam Style
peques|¿Cómo se llama la elefanta amiga de Pocoyó?|Elly|Dumba|Peppa|Trompi
peques|¿De qué color va vestido Pocoyó?|De azul|De verde|De rojo|De amarillo
LGKf4wYsJv8|Pingu
peques|¿Qué animal es Pingu?|Un pingüino|Una foca|Un pato|Un oso polar
VVmYmyxUFok|La oveja Shaun
peques|¿Cómo se llama el perro que cuida de la oveja Shaun?|Bitzer|Pluto|Scooby|Beethoven
vUwaqVmyjaY|Masha y el Oso
peques|¿Dónde trabajaba antes el oso de Masha?|En el circo|En un barco|En el colegio|En una panadería
eNLjdPI9zdE|La vaca Lola
peques|¿Qué nos da una vaca como Lola?|Leche|Huevos|Lana|Miel
fTzTFQbdYEQ|Soy una taza
peques|¿De qué parte de la casa son las cosas de esta canción?|De la cocina|Del baño|Del garaje|Del jardín
wknTDXPpcE0|Peppa Pig y los charcos de barro
peques|¿Cómo se llama el hermano pequeño de Peppa Pig?|George|Pedro|Danny|Freddy
cIIiXPdesWc|La ballena que salta
peques|¿Qué es una ballena?|Un mamífero|Un pez|Un reptil|Un anfibio
gtIz1u8g1F0|El elefantito que estornuda
peques|¿Por qué se asusta este elefantito?|Por su propio estornudo|Porque ve un ratón|Porque hay tormenta|Porque se ha perdido
icFMTB0Pi0g|El guepardo corriendo
peques|¿Cuál es el animal que más corre del mundo?|El guepardo|El caballo|El conejo|El avestruz
GOMIBdM6N7Q|La máquina de pasar la página
peques|¿Para qué sirve todo este lío de máquina?|Para pasar la página del periódico|Para hacer zumo de naranja|Para despertar al vecino|Para lavar los platos
9aKxRzqeVlw|Maru, el gato de las cajas
peques|¿Dónde le gusta meterse a este gato?|En cajas de cartón|En la bañera|En la nevera|En una pecera
50vRlmr04iU|¡Suéltalo!, de Frozen
peques|¿Cómo se llama la hermana de Elsa?|Anna|Rapunzel|Vaiana|Mérida
wTi8yLyHeb8|No se habla de Bruno, de Encanto
peques|¿En qué país viven los Madrigal, la familia de «Encanto»?|Colombia|España|Italia|China
wCkerYMffMo|Los Minions
peques|¿Qué fruta les gusta más a los Minions?|El plátano|La sandía|La piña|El melón
_1f2RLdxQfA|Super Mario Bros., la película
peques|¿Cómo se llama el hermano de Super Mario, que va de verde?|Luigi|Bowser|Toad|Yoshi
peques|¿En qué trabaja Mario?|Es fontanero|Es bombero|Es médico|Es panadero
_hwBE-S1J-c|La Patrulla Canina
peques|¿Cómo se llama el niño que dirige la Patrulla Canina?|Ryder|Chase|Marshall|Rubble
IUBahe3Fe9Q|Hay un amigo en mí, de Toy Story
peques|¿Cómo se llama el vaquero de «Toy Story»?|Woody|Buzz|Andy|Rex
LYdG2w8jbws|Hakuna Matata, de El rey león
peques|¿Qué animal es Pumba?|Un jabalí|Una hiena|Un hipopótamo|Un cerdo de granja
cine|¿Qué significa «Hakuna Matata»?|Sin preocupaciones|Buenos días|Larga vida al rey|Vamos a comer
PmxDgZVenJ8|Bajo del mar, de La sirenita
peques|¿Qué animal es Sebastián, el amigo de Ariel?|Un cangrejo|Un pez|Un pulpo|Una gaviota
dezHhFjj16A|Los delfines que hacen surf
peques|¿Qué animales son estos surfistas?|Delfines|Tiburones|Pingüinos|Focas
RtUQ_pz5wlo|Los colibríes a cámara lenta
peques|¿Qué sabe hacer el colibrí que casi ningún pájaro puede?|Volar hacia atrás|Respirar bajo el agua|Poner huevos cuadrados|Hablar
B-eeNvUEGDk|La cacatúa que maúlla
peques|¿A qué animal imita este pájaro?|A un gato|A una vaca|A un burro|A un león
cgbmbHn1DSg|Los patitos que siguen a un chico
peques|¿Por qué siguen los patitos a quien ven al nacer?|Porque creen que es su mamá|Porque huele a pan|Porque quieren picarle|Porque no ven bien
Lbw9vhICT_g|La carrera de corgis
peques|¿Qué tienen muy cortas los perros corgi?|Las patas|Las orejas|La lengua|Las pestañas
F38tIGO5TFY|El pollito que sale del huevo
peques|¿Cuántos días tarda más o menos en nacer un pollito?|21 días|2 días|100 días|Un año
ZLp-qhRN_Qc|El baño del erizo
peques|¿Qué hace un erizo cuando se asusta?|Se hace una bola|Sale volando|Se tira al agua|Cambia de color
AuOXVxok9n4|Los ajolotes comiendo
peques|¿Qué puede hacer un ajolote si pierde una pata?|Que le crezca otra|Pedir una de madera|Volar con las orejas|Nada, se queda así
6_ClPNdu_rA|El paseo por la Luna del Apolo 11
historia|¿En qué año se grabó esto?|1969|1959|1975|1981
historia|¿Quién se quedó en órbita mientras los otros dos paseaban por la Luna?|Michael Collins|Buzz Aldrin|John Glenn|Yuri Gagarin
z7NiHTh1T20|La caída del muro de Berlín
historia|¿En qué año cayó este muro?|1989|1979|1985|1992
i1ShTUVIzCI|El Concorde despegando
historia|¿Qué tenía de especial este avión de pasajeros?|Volaba más rápido que el sonido|Aterrizaba en el agua|No llevaba piloto|Era eléctrico
historia|¿Qué dos países construyeron el Concorde?|Francia y Reino Unido|Estados Unidos y Canadá|Alemania e Italia|España y Portugal
gmRf41SVHS4|El pebetero de Barcelona 92|30-62
historia|¿Cómo se encendió este pebetero olímpico?|Con una flecha|Con un mechero gigante|Con un rayo láser|Desde un helicóptero
historia|¿Cómo se llamaba la mascota de los Juegos de Barcelona 92?|Cobi|Curro|Naranjito|Petra
FHtvDA0W34I|El salto de Felix Baumgartner|20-52
historia|¿Desde qué altura, más o menos, saltó este hombre en 2012?|39 kilómetros|4 kilómetros|12 kilómetros|100 kilómetros
RI3mpXGnevM|Steve Jobs presenta el primer iPhone|20-52
historia|¿En qué año se presentó el primer iPhone?|2007|2001|2004|2010
vP4iY1TtS3s|Martin Luther King: I have a dream
historia|¿En qué ciudad dio Martin Luther King este discurso?|Washington|Nueva York|Atlanta|Chicago
dmcfsEEogxs|El sodio en el agua
ciencias|¿Qué metal reacciona así al caer en el agua?|El sodio|El oro|El hierro|El cobre
kE0TsMhLEJM|Un, dos, tres... responda otra vez
cine|¿Cómo se llamaba la calabaza del «Un, dos, tres»?|Ruperta|Botilde|Calabacina|Pepona
cine|¿Quién dirigía el «Un, dos, tres»?|Chicho Ibáñez Serrador|Valerio Lazarov|José Luis Moreno|Emilio Aragón
wMZuro21wtE|Tráiler de Titanic
cine|¿Cuántos Óscar ganó «Titanic»?|11|7|9|14
cine|¿Cómo se llama el personaje de Leonardo DiCaprio en «Titanic»?|Jack|Cal|Tom|William
QWBKEmWWL38|Tráiler de Parque Jurásico
cine|¿Quién es el director de «Parque Jurásico»?|Steven Spielberg|George Lucas|James Cameron|Ridley Scott
cine|En «Parque Jurásico», ¿dónde estaba la sangre de dinosaurio?|En un mosquito en ámbar|En un hueso|En un huevo congelado|En una piedra de la Luna
vKQi3bBA1y8|Tráiler de Matrix
cine|¿De qué color es la pastilla que se toma Neo en «Matrix»?|Roja|Azul|Verde|Blanca
qvsgGtivCgs|Tráiler de Regreso al futuro
cine|¿Qué coche es la máquina del tiempo de «Regreso al futuro»?|Un DeLorean|Un Ferrari|Un Mustang|Un Cadillac
cine|¿A qué año viaja Marty en la primera «Regreso al futuro»?|1955|1885|1945|2015
RYk0_U7kf3g|El final de Grease|150-182
cine|¿Qué pareja protagoniza «Grease»?|John Travolta y Olivia Newton-John|Patrick Swayze y Jennifer Grey|Richard Gere y Julia Roberts|Tom Cruise y Kelly McGillis
WpmILPAcRQo|El baile final de Dirty Dancing|188-220
cine|¿Cómo la llaman a ella en «Dirty Dancing»?|Baby|Sandy|Penny|Honey
cine|¿Quién es el bailarín de «Dirty Dancing»?|Patrick Swayze|Kevin Bacon|John Travolta|Richard Gere
Fe93CLbHjxQ|Ghostbusters, de Ray Parker Jr.|95-127
cine|¿De qué película es esta canción?|Cazafantasmas|Gremlins|Los Goonies|Bitelchús
VhCDgv4x_pU|Tráiler de Toy Story
cine|¿Qué tuvo de especial «Toy Story» en 1995?|Fue el primer largo hecho entero por ordenador|Fue la primera película en 3D|Era muda|Se rodó con juguetes de verdad
RXYwKSwbvU8|La cabecera de Verano azul
cine|¿Dónde se rodó «Verano azul»?|En Nerja|En Benidorm|En Cadaqués|En Conil
cine|¿Cómo se llamaba el barco de Chanquete?|La Dorada|La Perla Negra|La Sirena|El Bribón
5ajAKf_I3SQ|La cabecera de El equipo A
cine|¿A qué le tenía pánico M. A. Barracus en «El equipo A»?|A volar|A las arañas|A la oscuridad|A los perros
gfYl6-RyAlM|La cabecera de El coche fantástico
cine|¿Cómo se llamaba el coche fantástico?|KITT|Herbie|Bumblebee|Turbo
O0nqwgu_Us4|La cabecera de Los vigilantes de la playa
cine|¿Quién hacía de Mitch en «Los vigilantes de la playa»?|David Hasselhoff|Don Johnson|Tom Selleck|Lorenzo Lamas
s2TyVQGoCYo|La cabecera de Friends
cine|¿Cómo se llama la cafetería de «Friends»?|Central Perk|Monk's Café|The Bronze|Peach Pit
cine|¿Cuántas temporadas tuvo «Friends»?|10|7|8|12
gYHFiM08vPI|La cabecera de Farmacia de guardia
cine|¿Quién era la farmacéutica de «Farmacia de guardia»?|Concha Cuetos|Lina Morgan|Ana Obregón|Carmen Maura
LVnEt6JZgQQ|La cabecera de Heidi
cine|¿Cómo se llama el perro de Heidi?|Niebla|Copito|Rex|Pichí
PbUTLndrWqE|La cabecera de Oliver y Benji
cine|¿Qué posición juega Benji en «Oliver y Benji»?|Portero|Delantero|Defensa|Árbitro
d3eXSS8NVPw|La cabecera de David el gnomo
cine|¿Cómo se llama el zorro de David el gnomo?|Swift|Lisa|Rufo|Zorry
NKtX8G6D-S8|La cabecera de Willy Fog
cine|¿Qué animal es Willy Fog?|Un león|Un tigre|Un perro|Un gato
mB7qorTexqg|La cabecera de D'Artacán
cine|¿De quién está enamorado D'Artacán?|De Julieta|De Milady|De Constanza|De Romy
0QPj7WaxQ8Q|La cabecera de Aquí no hay quien viva
cine|¿En qué calle estaba el edificio de «Aquí no hay quien viva»?|Desengaño, 21|Percebe, 13|Mirador, 7|Montepinar, 4
BgjpSlzU9oU|La lava del Kilauea
ciencias|¿En qué islas está el volcán Kilauea?|Hawái|Canarias|Islandia|Azores
akQbDX-MMlo|Dentro de un tornado
ciencias|¿Con qué escala se mide la fuerza de los tornados?|Fujita|Richter|Beaufort|Mercalli
E0Li1k5hGBE|El puñetazo de la gamba mantis
ciencias|¿Qué hace la gamba mantis para romper las conchas?|Da puñetazos rapidísimos|Escupe ácido|Las tira contra las rocas|Usa los dientes
AWojYBhvfjM|La levitación cuántica
ciencias|¿Qué hace que este material flote sobre los imanes?|Es un superconductor muy frío|Está lleno de helio|Lleva un ventilador|Es de goma
G10m2ZZRH4U|Un eclipse total de Sol
ciencias|¿Qué se pone delante en un eclipse de Sol?|La Luna|La Tierra|Venus|Una nube
mHZQM9ZBNb4|Un rayo a cámara lenta
ciencias|¿Por qué se ve el rayo antes de oír el trueno?|La luz va más rápido que el sonido|El trueno sale más tarde|El oído es más lento que el ojo|Por el viento
E43-CfukEgs|La bola y las plumas en el vacío|195-227
ciencias|¿Qué cae antes en una sala sin aire, una bola de bolos o unas plumas?|Caen a la vez|La bola|Las plumas|Ninguna, flotan
TIK4wEdMwQM|Los géiseres de Islandia
ciencias|¿En qué país está el géiser que dio nombre a todos los demás?|Islandia|Noruega|Canadá|Japón
OYwr7EGwG58|El metal que se derrite en la mano
ciencias|¿Qué metal se derrite solo con el calor de la mano?|El galio|El plomo|El aluminio|El titanio
O7eQKSf0LmY|La planta que se come las moscas
ciencias|¿Cómo se llama esta planta carnívora?|Venus atrapamoscas|Flor de loto|Ortiga|Orquídea mosquera
peques|¿Qué come esta planta tan rara?|Moscas|Hierba|Caramelos|Pájaros
RYUr-5PYA7s|El cohete que cazan con unos brazos
ciencias|¿De qué empresa es este cohete, que atrapan al volver?|SpaceX|Boeing|Blue Origin|Virgin Galactic
I3gbneDt-S4|La haka de los All Blacks
cultura|¿De qué pueblo viene este baile, la haka?|De los maoríes|De los zulúes|De los vikingos|De los samuráis
cultura|¿A qué deporte juegan los All Blacks?|Al rugby|Al críquet|Al fútbol|Al waterpolo
mN_dpgJPmoA|La Tomatina de Buñol
cultura|¿En qué pueblo valenciano se tiran tomates así?|Buñol|Cullera|Requena|Xàtiva
cultura|¿En qué mes se celebra esta batalla de tomates?|En agosto|En mayo|En marzo|En octubre
RH1qu_jxSno|El encierro de San Fermín
cultura|¿En qué calle de Pamplona suelen caerse los corredores al tomar la curva?|En Estafeta|En Preciados|En Sierpes|En Laurel
cultura|¿Qué día empiezan los encierros de San Fermín?|El 7 de julio|El 1 de julio|El 15 de agosto|El 24 de junio
ds_9rA2nUHs|El concurso de castells de Tarragona
cultura|¿Cómo se llama a quien sube a lo más alto de estas torres humanas?|Enxaneta|Dulzainero|Costalero|Pubilla
j18yZJYMnFY|Una mascletà de las Fallas
cultura|¿En qué plaza de Valencia se dispara la mascletà cada día de Fallas?|La del Ayuntamiento|La de la Virgen|La de España|La de la Reina
Wz8b2xff7s0|Capoeira
cultura|¿De qué país es esta mezcla de lucha y baile?|De Brasil|De Cuba|De Angola|De México
lmukjxi27Bw|Un torneo de sumo
cultura|¿Qué tiran los luchadores de sumo al suelo antes de pelear?|Sal|Arroz|Pétalos de flor|Agua bendita
cultura|¿Cómo se pierde un combate de sumo?|Saliendo del círculo o tocando el suelo|A los puntos|Diciendo «me rindo»|Perdiendo el moño
AbFIkJ8KFZ8|El festival Holi
cultura|¿Qué llega con el Holi, el festival de los colores de la India?|La primavera|El año nuevo chino|La cosecha del té|El invierno
oZ90M55mDac|Machu Picchu desde el aire
cultura|¿Qué pueblo construyó esta ciudad?|Los incas|Los mayas|Los aztecas|Los olmecas
qk7FDWXHsaI|Petra, en Jordania
cultura|¿En qué película busca Indiana Jones el Grial en este sitio?|La última cruzada|El templo maldito|En busca del arca perdida|El dial del destino
Niu4k4QMD9s|El agua alta de Venecia
cultura|¿Cómo se llama la plaza más famosa de esta ciudad, que se inunda?|San Marcos|Navona|España|Del Duomo
Od6EeCWytZo|El cruce de Shibuya
cultura|¿En qué ciudad está este paso de cebra tan famoso?|Tokio|Seúl|Shanghái|Nueva York
par4zqR6n80|El sirtaki
cultura|¿De qué película viene este baile, el sirtaki?|Zorba el griego|Mamma Mia|300|Mi gran boda griega
17vYiDOIGFM|La boda de Diana y Carlos
rosa|¿En qué año fue esta boda?|1981|1975|1986|1990
rosa|¿Qué le pasó a Diana al decir los votos en la boda?|Dijo mal el nombre de Carlos|Se desmayó|Le dio la risa|Se le cayó el anillo
Fl0AWbWIt1A|Los momentazos de Belén Esteban
rosa|¿Cómo se le conoce a Belén Esteban?|La princesa del pueblo|La reina del barrio|La duquesa roja|La novia de España
rosa|¿Con qué torero tuvo una hija Belén Esteban?|Jesulín de Ubrique|Finito de Córdoba|Enrique Ponce|El Cordobés
L0IFDbHBMyo|Lola Flores en la boda de Lolita
rosa|¿Qué gritó Lola Flores en la boda de Lolita?|Si me queréis, irse|Que no pare la fiesta|Me voy a dormir|Aquí mando yo
rosa|¿En qué ciudad se casó Lolita con todo aquel gentío?|Marbella|Jerez|Madrid|Sevilla
ZttMiaF8PDI|Isabel Pantoja: dientes, dientes
rosa|¿Con quién iba Isabel Pantoja cuando dijo lo de «dientes, dientes»?|Con Julián Muñoz|Con Paquirri|Con Diego Gómez|Con Encarna Sánchez
myjEoDypUD8|La bofetada de Will Smith
rosa|¿A quién le dio la bofetada Will Smith en los Óscar?|A Chris Rock|A Jimmy Kimmel|A Kevin Hart|A Ricky Gervais
rosa|¿Por qué película ganó el Óscar Will Smith esa misma noche?|El método Williams|Ali|En busca de la felicidad|Soy leyenda
JhPAZOwEY0I|Massiel y el La, la, la
rosa|¿A quién sustituyó Massiel en Eurovisión 1968?|A Joan Manuel Serrat|A Raphael|A Julio Iglesias|A Salomé
rosa|¿Quiénes compusieron el «La, la, la»?|El Dúo Dinámico|Los Bravos|Los Brincos|Fórmula V
jSQYTt4xg3I|Chanel y SloMo
rosa|¿En qué puesto quedó Chanel en Eurovisión 2022?|Tercera|Primera|Segunda|Quinta
YAtUd-GjCyE|Rosa en Eurovisión 2002
rosa|¿De qué ciudad andaluza es la zona de Rosa, la de «Operación Triunfo»?|De Granada|De Cádiz|De Huelva|De Jaén
rosa|¿En qué puesto quedó Rosa en Eurovisión 2002?|Séptima|Segunda|Primera|Última
lJNtNOC81oA|Raphael y Mi gran noche
rosa|¿Con quién está casado Raphael?|Con Natalia Figueroa|Con Carmen Sevilla|Con Karina|Con Isabel Preysler
ClC42sfrglc|Rocío Jurado y Como una ola|60-92
rosa|¿De qué pueblo gaditano era Rocío Jurado?|De Chipiona|De Rota|De Barbate|De Sanlúcar
rosa|¿Con qué torero se casó Rocío Jurado?|Con Ortega Cano|Con Paquirri|Con Espartaco|Con Palomo Linares
CocEMWdc7Ck|Shakira y Bizarrap|75-107
rosa|¿Por qué coche se cambia un Ferrari en esta canción de Shakira?|Un Twingo|Un Panda|Un Ibiza|Un Dacia
rosa|¿A quién iba dedicada esta sesión de Shakira y Bizarrap?|A Gerard Piqué|A Alejandro Sanz|A Antonio de la Rúa|A Lewis Hamilton
aNxAx3Tv6y4|Martes y Trece: Encarna y las empanadillas|60-92
cine|¿De dónde era la señora de las empanadillas de Martes y Trece?|De Móstoles|De Alcorcón|De Leganés|De Vallecas
hH_Euim5TcM|Un chiste de Chiquito de la Calzada
cine|¿De qué provincia era Chiquito de la Calzada?|De Málaga|De Cádiz|De Sevilla|De Almería
k00rMX9GFR0|Locomía
rosa|¿Qué movían a toda velocidad los de Locomía?|Abanicos|Maracas|Capas|Bastones
rosa|¿En qué isla nació Locomía?|En Ibiza|En Mallorca|En Tenerife|En Formentera
qjSUk9o-D6E|La carrera del queso rodante
canalla|¿Qué coño persigue esta gente rodando ladera abajo?|Un queso|Un barril de cerveza|Un cerdo|Una rueda de tractor
canalla|¿Qué se lleva el ganador de esta carrera, además de las hostias?|El queso|Un jamón|Mil libras|Una vaca
p7IM9f16QZ4|El Mundial de cargar con la mujer
canalla|¿Qué premio se lleva quien gana este Mundial de cargar con la parienta?|El peso de ella en cerveza|Un divorcio gratis|Un viaje a Benidorm|Una faja lumbar
canalla|¿En qué país se inventaron esta carrera de cargar con la mujer?|En Finlandia|En Rusia|En Alemania|En Australia
YTQpE5vhAmY|El Mundial de lucha de dedos de los pies
canalla|¿Con qué se pelean estos tarados?|Con los dedos de los pies|Con las orejas|Con la lengua|Con los codos
7MV7-tMrbiM|Planchar tirándose de un avión
canalla|¿Qué cojones hace este tío en el aire?|Planchar|Freír un huevo|Afeitarse|Tender la ropa
k6xPZW7NY1o|El Mundial de buceo en ciénaga
canalla|¿Por dónde nada esta gente, que hay que tener ganas, joder?|Por una zanja de barro|Por una piscina de cerveza|Por un río helado|Por una alcantarilla
bXezFdC4aqU|El Mundial de guitarra invisible
canalla|¿Qué instrumento tocan estos cracks sin gastarse un puto duro?|Una guitarra invisible|Un piano de cartón|Una zambomba|La flauta
nGeKSiCQkPw|El perro al que vacilan con la comida
canalla|¿Con qué le hacen la putada a este pobre perro?|Con comida que ya se han zampado|Con un gato|Con el veterinario|Con una pelota
qXo3NFqkaRM|Mishka, la husky que habla
canalla|¿Qué dice esta perra, que ya es más cariñosa que tu ex?|Te quiero|Vete a la mierda|Tengo hambre|Sácame a mear
nlYlNF30bVg|Las cabras que gritan como personas
canalla|¿Qué bicho pega estos gritos, que parece mi suegra en rebajas?|La cabra|El burro|La gaviota|El jabalí
YI4hzzepEcI|Las cabras que se desmayan
canalla|¿Qué les pasa a estas cabras cuando se asustan, joder?|Que se quedan tiesas y se caen|Que se cagan encima|Que escupen|Que atacan
agi4geKb8v8|Gatos contra pepinos
canalla|¿Con qué hortaliza se cagan de miedo estos gatos?|Con un pepino|Con una berenjena|Con un calabacín|Con un puerro
4r7wHMg5Yjg|El tejón al que todo le da igual
canalla|¿Qué le importa todo a este tejón de la miel?|Una mierda|Muchísimo|Según el día|Lo que diga su mujer
_OBlgSz8sSM|Charlie me ha mordido el dedo
peques|¿Qué le hace el bebé Charlie a su hermano?|Le muerde el dedo|Le tira del pelo|Le quita el chupete|Le da un beso
Mh4f9AYRCZY|Los niños que se cuelan en la entrevista de la BBC
canalla|¿Quién le jode la entrevista en directo a este hombre?|Sus hijos|Su suegra|El repartidor|El perro
e6Y2uQn_wvc|Guy Goma, el entrevistado equivocado
canalla|¿A qué coño había ido este hombre a la BBC cuando lo sacaron en directo?|A una entrevista de trabajo|A arreglar la fotocopiadora|A llevar una pizza|A ver a su primo
qg1ckCkm8YI|¿Se puede triturar un iPhone?
canalla|¿Dónde han metido este iPhone, los muy animales?|En una batidora|En un microondas|En una freidora|En una hormigonera
HbDnxzrbxn4|El ascensor que no entiende el acento
canalla|¿De dónde son estos dos, que ni el puto ascensor los entiende?|De Escocia|De Irlanda|De Australia|De Texas
Tx1XIm6q4r4|Las marionetas del misterioso tictac
canalla|¿Qué era el tictac de los cojones que suena en este vídeo?|Una bomba|Un reloj|Una gotera|Un despertador
EIyixC9NsLI|Badger, badger, badger
canalla|¿Qué animal hace gimnasia aquí hasta dar por saco?|El tejón|La mofeta|El oso hormiguero|El mapache
Cqd1Gvq-RBY|Numa Numa, el de la silla
canalla|¿Qué hace famoso a este tío, sin levantar el culo de la silla?|Cantar en playback|Comerse un cocido|Hacer malabares|Echarse la siesta
pVHKp6ffURY|Scatman John
canalla|¿Qué convirtió Scatman John en su puto superpoder?|Su tartamudez|Su bigote|Su sombrero|Su cojera
68ugkg9RePc|Blue, de Eiffel 65
canalla|¿De qué color es todo en esta canción, que acabamos hasta los huevos en el 99?|Azul|Rojo|Verde|Amarillo
16y1AkoZkmQ|Rasputin, de Boney M.
canalla|¿De quién decían que era amante Rasputín, según esta canción?|De la reina de Rusia|De la reina de Inglaterra|De una cosaca|De Mata Hari
hqthspSKZV8|Ievan Polkka
canalla|¿De qué país es esta polca, que no se entiende ni una mierda?|De Finlandia|De Polonia|De Hungría|De Asturias
62Z8vUIk9s8|El tractor amarillo, de Zapato Veloz
canalla|¿Para qué quiere este el tractor amarillo, además de para arar?|Para ligar|Para robar bancos|Para ir a misa|Para repartir pizzas
68YOznnb_ac|La barbacoa, de Georgie Dann
canalla|¿De qué país era el cabrón de Georgie Dann, rey de la canción del verano?|De Francia|De Cuba|De España|De Brasil
cASr_1s0Yws|Bomba, de King África
canalla|¿De qué país salió King África, que de África no tenía ni un pelo?|De Argentina|De Kenia|De Cuba|De España
d21lBEXv6RE|El baile del pañuelo, de Leonardo Dantés
canalla|¿Qué agita Leonardo Dantés en este bailecito, el muy artista?|Un pañuelo|Un abanico|Unas bragas|Un jamón
FuRQMUf1P4Q|Cañita Brava
canalla|¿En qué película de Santiago Segura salía Cañita Brava?|Torrente|Airbag|Los otros|El día de la bestia
6qlN3CFpR8M|La vieja'l visillo
canalla|¿Quién coño se esconde debajo de la vieja'l visillo?|José Mota|Santiago Segura|Carlos Latre|Joaquín Reyes
E8FrHHscUlo|Cecilia y el Ecce Homo de Borja
canalla|¿Qué arregló esta señora en Borja, con dos cojones?|Un Ecce Homo|Una Virgen|Un retrato del rey|La fachada del bar
canalla|¿En qué provincia está Borja, la del Ecce Homo?|En Zaragoza|En Teruel|En Soria|En Huesca
YNAwEe0MMik|El muñeco hinchable que se tira en paracaídas
canalla|¿Dónde se suele ver este muñeco que baila como un borracho?|En la puerta de un concesionario|En un tanatorio|En el Congreso|En un submarino
mZa5nuC_gdo|La carrera de tacones de Madrid
canalla|¿Con qué se juegan los tobillos estos valientes en Chueca?|Con tacones|Con zancos|Con patines|Con aletas
fQVBnWZnJcY|El perro y el pato de goma gigante
peques|¿Qué juguete gigante sorprende a este perrito?|Un pato de goma|Un oso de peluche|Un balón de playa|Un robot
uub0z8wJfhU|El violista y el móvil que suena
canalla|¿Qué hace este músico cuando le suena un puto móvil en pleno concierto?|Toca la melodía del móvil|Tira la viola|Se caga en todo|Se va a casa
cultura|¿De qué marca era el tono de móvil que toca este músico?|Nokia|Motorola|Ericsson|Alcatel
d4HwO3ZUCUw|El gatito que estornuda
peques|¿Qué le pasa a este gatito?|Que no para de estornudar|Que tiene hipo|Que está ladrando|Que ronca
Kqy9hxhUxK0|Sam, la gaviota que roba patatas
canalla|¿Qué mangaba esta gaviota de la tienda, la muy hija de puta?|Bolsas de Doritos|Cervezas|Periódicos|Tabaco
xvs8zGLJe-U|La rata de la pizza
canalla|¿Dónde se grabó a la rata que se llevaba la cena mejor que tú?|En el metro de Nueva York|En una pizzería de Nápoles|En el metro de Londres|En un Telepizza de Vallecas
r32vQl8wpQ0|Los monos chorizos de Bali
canalla|¿Qué piden estos monos para devolverte lo que te han mangado?|Comida|Dinero|Perdón|Tabaco
RG0hldzPnac|El ganso que ataca
canalla|¿Qué bicho con mala hostia persigue a la gente en este vídeo?|Un ganso|Un cisne|Un pavo|Un gallo
q9BtYEnrkg4|La prensa hidráulica que lo aplasta todo
canalla|¿Qué máquina lo deja todo hecho mierda en este vídeo?|Una prensa hidráulica|Una apisonadora|Una trituradora|Tu cuñado sentado
g0TaYhjpOfo|Los robots que se caen
canalla|¿Quiénes se caen aquí como si salieran de una boda?|Robots carísimos|Unos bomberos|Unos toreros|Unos astronautas
A4N7G29GWQI|Olly, el perro que la lía en el concurso
canalla|¿A qué se supone que venía este perro, antes de liarla parda?|A un concurso de agilidad|A la peluquería|A vigilar ovejas|A un anuncio de pienso
FNGiGBI5Z6Y|Los presentadores a los que les da la risa
canalla|¿De qué se descojonan estos presentadores?|De una modelo que se cae|De un político|Del hombre del tiempo|De una errata
lYWdhJkofHU|El campeón de lanzar huesos de aceituna
canalla|¿Qué escupe este campeón, que ya podía entrenar otra cosa?|Huesos de aceituna|Pipas|Garbanzos|Dientes
02lbBZgVnrY|La canción del hámster bailón
canalla|¿Qué bicho canta esta mierda tan pegadiza de principios de internet?|Un hámster|Una ardilla|Un pollo|Una rana
XqZsoesa55w
peques|¿Qué animal es el protagonista de esta canción?|Un tiburón|Una ballena|Un pulpo|Un delfín
2yJgwwDcgV8
peques|¿De qué está hecho el cuerpo de este gato volador?|De una galleta rellena|De algodón|De queso|De chocolate
93hq0YU3Gqk
peques|¿Qué asusta a la mamá panda?|El estornudo de su cría|Un trueno|Un globo que explota|Un perro
0Bmhjf0rKe8
peques|¿Qué hace este gatito cuando le hacen cosquillas?|Levanta las patas, sorprendido|Se pone a cantar|Se esconde en una caja|Se duerme
J---aiyznGQ
peques|¿Qué instrumento toca este gato?|El teclado|La guitarra|El tambor|La trompeta
LDU_Txk06tM
peques|¿Cuántas patas tiene un cangrejo, contando las pinzas?|Diez|Cuatro|Seis|Veinte
astISOttCQ0
peques|¿De qué está hecho este osito verde?|De gominola|De plástico|De lechuga|De plastilina
k85mRPqvMbE
peques|¿Qué imita esta rana cuando va en su moto invisible?|El ruido del motor|El canto de un gallo|Una sirena de barco|Una campana
xJ87DJl_jbc
peques|¿Qué le pasa a una tortuga si se queda boca arriba?|Que le cuesta darse la vuelta|Que sale volando|Que cambia de color|Que se le cae el caparazón
Z9UGVpz89H4
peques|¿Qué se está abriendo en este vídeo?|Una flor|Un paraguas|Un huevo|Un regalo
lWOySU_hAz0
ciencias|¿A qué país viajan millones de mariposas monarca para pasar el invierno?|A México|A Brasil|A Australia|A Marruecos
peques|¿Qué animales vuelan aquí, que son millones?|Mariposas|Abejas|Murciélagos|Gorriones
qDvFdj-pFMc
peques|¿Qué abre este animal para presumir?|La cola|Las orejas|El pico|Las patas
KcEwvQi1u4s
peques|¿Por dónde respira un delfín?|Por un agujero en la cabeza|Por la cola|Por las aletas|Por las orejas
xYIUFEQeh3g
ciencias|¿Para qué baila así la araña pavo real?|Para ligar con la hembra|Para cazar|Para entrar en calor|Para tejer
XggxeuFDaDU
ciencias|¿Qué movió tanto este puente hasta que se cayó?|El viento|Un terremoto|El paso de los camiones|Una riada
cZT-_VbKBuc
ciencias|¿Qué no tiene una medusa?|Cerebro|Boca|Tentáculos|Células
Lbg-tQ6FJgQ
ciencias|¿Qué puede hacer una estrella de mar si pierde un brazo?|Que le crezca otro|Convertirlo en pez|Nadar más deprisa|Nada, muere
jNQXAC9IVRw
historia|¿En qué año se subió este vídeo, el primero de YouTube?|2005|1999|2002|2009
qybUFnY7Y8w
cultura|¿Cómo se llama una máquina así, que complica una tarea sencilla?|De Rube Goldberg|De Turing|De Da Vinci|De Arquímedes
TKg8GSsPSMg
peques|¿Hacia dónde andan los cangrejos?|De lado|Siempre hacia atrás|A saltos|Boca abajo
zWaymcVmJ-A
rosa|¿De qué ciudad son Los del Río, los de la «Macarena»?|De Sevilla|De Córdoba|De Málaga|De Cádiz
arZZw8NyPq8
rosa|¿De qué ciudad son Las Ketchup, las del «Aserejé»?|De Córdoba|De Granada|De Cádiz|De Murcia
kJQP7kiw5Fk
rosa|¿Con quién cantaba Luis Fonsi la versión original de «Despacito»?|Con Daddy Yankee|Con Justin Bieber|Con Ricky Martin|Con Maluma
9bZkp7q19f0
rosa|¿De qué país es PSY, el del «Gangnam Style»?|De Corea del Sur|De Japón|De China|De Tailandia
sOnqjkJTMaA
rosa|¿En qué se convierte Michael Jackson en este vídeo?|En hombre lobo y en zombi|En vampiro y en momia|En fantasma y en bruja|En robot y en pantera
djV11Xbc914
rosa|¿De qué país es el grupo a-ha?|De Noruega|De Suecia|De Dinamarca|De Finlandia
wfeCIvOxXBo
rosa|¿En qué año fue Chikilicuatre a Eurovisión?|2008|2004|2006|2011
M7FIvfx5J10
cine|¿Quién es el actor que se abre de piernas entre dos camiones?|Jean-Claude Van Damme|Steven Seagal|Chuck Norris|Dolph Lundgren
ZyhrYis509A
rosa|¿De qué país es Aqua, el grupo de «Barbie Girl»?|De Dinamarca|De Holanda|De Alemania|De Reino Unido
wCDIYvFmgW8
cine|¿Qué actor baila aquí solo por todo el hotel?|Christopher Walken|Robert De Niro|Al Pacino|Harvey Keitel
KQ6zr6kCPj8
rosa|¿Qué parentesco tienen los dos cantantes de LMFAO?|Tío y sobrino|Hermanos|Primos|Padre e hijo
hRdVg_JATII
cultura|¿Qué anunciaba en realidad «Amo a Laura»?|El canal MTV|Una marca de condones|Una película|Un refresco
`;
