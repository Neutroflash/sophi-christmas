// ============================================================
//  AQUÍ SE EDITA TODO EL CONTENIDO DEL CALENDARIO
// ============================================================

const CONFIG = {
  nombre: "Sophi",         // cómo aparece en el título
  de: "Miguel, tu amorcito", // quién firma los cupones
  anio: 2026,
  cancionFinal: "lastchristmas", // suena de fondo cuando se abre la carta del último día
};

// Canciones: "yt" es el ID del video de YouTube (lo que va después de watch?v=)
// Opcionales: nota: "texto" (etiqueta en la playlist) y desde: 24 (aparece en la playlist recién ese día)
const CANCIONES = {
  likecrazy:    { titulo: "Like Crazy",        artista: "Jimin", yt: "nOI67IDlNMQ" },
  houseofcards: { titulo: "House of Cards",    artista: "BTS",   yt: "SCB3ZlRJSIs" },
  wings:        { titulo: "Interlude : Wings", artista: "BTS",   yt: "FeSmZ3HcqXQ" },
  bodytobody:   { titulo: "Body to Body",      artista: "BTS",   yt: "TB56opxPDy8" },
  intothesun:   { titulo: "Into the Sun",      artista: "BTS",   yt: "AT-ICjzbYNM" },
  snowflower:   { titulo: "Snow Flower",       artista: "V feat. Peakboy", yt: "2nY0spA5UL4", nota: "a pedido de Sophi" },
  lastchristmas: { titulo: "Last Christmas",   artista: "Wham!", yt: "E8gmARGvPlI", desde: 24 },
};

// Un elemento por día, en orden (el primero es el 1 de diciembre).
// Cualquier día puede llevar fondo: "fotos/archivo" para usar una foto como fondo de la tarjeta.
// Las fotos horizontales se recortan a un cuadrado para llenar la tarjeta; foco: "60% 50%" dice qué parte queda
// a la vista (0% = borde izquierdo, 100% = borde derecho). Con completa: true la foto se muestra entera, sin recorte.
// Con llenar: true una foto muy angosta llena el marco (se recorta arriba y abajo; foco: "50% 45%" elige la altura).
// Con fondoPos: "88% 50%" se elige qué parte del fondo queda a la vista (0% = izquierda, 100% = derecha).
// Con fondoEscala: "74%" (junto a fondoArriba) la imagen se achica para dejar más sitio al texto; textoChico: true achica el texto.
// Con fondoSube: 0.12 (junto a fondoArriba) la portada sube un 12% del ancho, recortando su borde de arriba.
// Con textoArriba: true el texto va en la parte de arriba de la tarjeta (cuando lo importante de la foto está abajo).
// Con holoSuave: true el holograma de esa tarjeta es más suave (para fotos de ustedes).
// Con fondoArriba: true la imagen se ve entera en la parte de arriba (útil para imágenes cuadradas, como portadas).
// Tipos: "mensaje" | "foto" (con foto: o video:) | "cancion" | "cupon" | "carta" (con parrafos: [...])
const DIAS = [
  /* 1 */ { tipo: "mensaje", fondo: "fotos/fondo1.webp", titulo: "Empieza la cuenta", texto: "24 días, 24 puertitas. Cada una es un pedacito de lo mucho que te quiero. Abre una por día… sin trampas 💜" },
  /* 2 */ { tipo: "foto", foto: "fotos/foto1.webp", foco: "60% 50%", texto: "Una de nuestras primeras salidas." },
  /* 3 */ { tipo: "cancion", fondo: "fotos/fondo3.webp", fondoArriba: true, cancion: "likecrazy", texto: "Esta canción fue de las primeras con las que entré a tu mundo. Desde ahí me siento like crazy." },
  /* 4 */ { tipo: "mensaje", fondo: "fotos/fondo4.webp", holoSuave: true, titulo: "Razón #1", texto: "Desde que te conocí nunca puedo dejar de pensar en ti. Alegras todas mis mañanas y mis días." },
  /* 5 */ { tipo: "foto", foto: "fotos/foto2.webp", llenar: true, foco: "50% 55%", texto: "Nuestro primer concierto, y el Chimmy que hizo de mí para que te acompañara cuando me quedé afuera." },
  /* 6 */ { tipo: "cupon", fondo: "fotos/fondo6.jpg", titulo: "Un postre en 7 Sopas", texto: "El que tú elijas." },
  /* 7 */ { tipo: "mensaje", fondo: "fotos/fondo7.webp", textoArriba: true, holoSuave: true, titulo: "Razón #2", texto: "Siempre me motivas en mis peores momentos, me levantas el ánimo cuando me siento mal y me das el amor que necesito siempre." },
  /* 8 */ { tipo: "cancion", fondo: "fotos/fondo8.jpg", fondoArriba: true, cancion: "houseofcards", texto: "Esta canción me recuerda a cuando estamos solos…" },
  /* 9 */ { tipo: "foto", foto: "fotos/foto3.webp", foco: "40% 50%", texto: "Nuestra primera salida en familia.", credito: "Foto: Valeria" },
  /* 10 */ { tipo: "mensaje", fondo: "fotos/fondo10.webp", fondoPos: "88% 50%", holoSuave: true, titulo: "Razón #3", texto: "Siempre puedo ser yo contigo. Disfrutamos mucho haciendo cualquier cosa juntos." },
  /* 11 */ { tipo: "cupon", fondo: "fotos/fondo11.jpg", fondoPos: "50% 85%", titulo: "Noche de película", texto: "Tú eliges la película y los snacks. Yo no opino." },
  /* 12 */ { tipo: "foto", foto: "fotos/foto4.webp", foco: "100% 50%", texto: "Mitad del camino. Nuestra primera salida a Lima &lt;3" },
  /* 13 */ { tipo: "cancion", fondo: "fotos/fondo13.jpg", fondoArriba: true, fondoSube: 0.12, textoChico: true, cancion: "wings", texto: "Mientras estabas adentro del estadio, quería tener alas para estar contigo dentro, abrazarte mucho y besarte mientras sonaba Wings." },
  /* 14 */ { tipo: "foto", foto: "fotos/foto5.webp", foco: "55% 50%", texto: "Intento de hacer los memes de Instagram. Me haces feliz siempre." },
  /* 15 */ { tipo: "cupon", fondo: "fotos/fondo15.jpg", fondoPos: "50% 100%", textoArriba: true, titulo: "Un picnic en el campo", texto: "Solos tú y yo." },
  /* 16 */ { tipo: "foto", foto: "fotos/foto6.webp", foco: "60% 50%", texto: "Nunca olvidaré este día: llegamos cansados del Parque de las Aguas." },
  /* 17 */ { tipo: "foto", fondo: "fotos/fondo17.webp", video: "fotos/video1.mp4", texto: "Dale play ▶" },
  /* 18 */ { tipo: "cancion", fondo: "fotos/fondo18.jpg", fondoArriba: true, cancion: "bodytobody", texto: "Esta canción me hizo llorar pensando en ti mientras la escuchaba afuera del concierto T-T" },
  /* 19 */ { tipo: "cupon", fondo: "fotos/fondo19.jpg", textoArriba: true, titulo: "Un pollo a la brasa", texto: "Invitado por mí." },
  /* 20 */ { tipo: "foto", foto: "fotos/foto7.webp", texto: "Jugando juntos y, obviamente, ganando." },
  /* 21 */ { tipo: "foto", foto: "fotos/foto8.webp", texto: "Una de mis fotos favoritas. Eres mi lugar seguro y favorito." },
  /* 22 */ { tipo: "cancion", fondo: "fotos/fondo22.jpg", fondoArriba: true, cancion: "intothesun", texto: "Poco a poco llegando y asomándonos a la Nochebuena." },
  /* 23 */ { tipo: "foto", foto: "fotos/foto9.jpg", texto: "Mañana es el gran día…" },
  /* 24 */ { tipo: "carta", fondo: "fotos/fondo24.webp", titulo: "Feliz Navidad, Sophi", parrafos: [
    "¿Sabes? Este día del año casi ni lo celebraba antes. Era un día muy común para mí y, pues, la pasaba muy solo.",
    "Desde que te conocí soy feliz cada día y amo mucho estar a tu lado, sintiendo todo de ti.",
    "En esta Navidad lo único que pido como regalo es estar siempre a tu lado, viviendo lo bonito que sentimos, amándonos cada día más, viviendo mucho más.",
    "Lo único que pido de regalo de Navidad es estar siempre a tu lado, porque nunca amé ni volveré a amar a alguien como tú.",
    "Te amo, Sophi.",
  ] },
];
