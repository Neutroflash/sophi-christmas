// Lógica del calendario. El contenido se edita en dias.js
const $ = (s) => document.querySelector(s);
const ICONO = { mensaje: "heart", foto: "camera", video: "clapperboard", cancion: "music", cupon: "ticket", carta: "mail" };
const iconos = () => window.lucide && lucide.createIcons();
const dos = (n) => String(n).padStart(2, "0");

// ---------- sonidos (generados con Web Audio, sin archivos) ----------
const Sonido = (() => {
  let ctx, activo = true;
  try { activo = localStorage.getItem("sonido") !== "0"; } catch {}
  function ac() {
    if (!activo) return null;
    if (!ctx) {
      const C = window.AudioContext || window.webkitAudioContext;
      if (!C) return null;
      ctx = new C();
    }
    if (ctx.state === "suspended") ctx.resume();
    return ctx;
  }
  function nota(f, cuando = 0, dur = 0.9, vol = 0.12, tipo = "sine") {
    const c = ac(); if (!c) return;
    const t = c.currentTime + cuando, o = c.createOscillator(), g = c.createGain();
    o.type = tipo; o.frequency.value = f;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(c.destination);
    o.start(t); o.stop(t + dur + 0.05);
  }
  // campanita: nota con armónicos que se apagan rápido
  const campana = (f, cuando, vol = 0.1) => { nota(f, cuando, 1.1, vol); nota(f * 2.76, cuando, 0.5, vol * 0.25); nota(f * 5.4, cuando, 0.25, vol * 0.1); };
  // soplo: ruido filtrado que sube o baja, como un "whoosh"
  function soplo(cuando = 0, dur = 0.5, f0 = 400, f1 = 1800, vol = 0.08) {
    const c = ac(); if (!c) return;
    const t = c.currentTime + cuando, n = Math.floor(c.sampleRate * dur);
    const b = c.createBuffer(1, n, c.sampleRate), d = b.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
    const s = c.createBufferSource(), fl = c.createBiquadFilter(), g = c.createGain();
    s.buffer = b; fl.type = "bandpass"; fl.Q.value = 1.2;
    fl.frequency.setValueAtTime(f0, t);
    fl.frequency.exponentialRampToValueAtTime(f1, t + dur);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + dur * 0.3);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.connect(fl).connect(g).connect(c.destination);
    s.start(t);
  }
  return {
    abrir() { soplo(0, 0.45); [1046.5, 1318.5, 1568, 2093].forEach((f, i) => campana(f, 0.12 + i * 0.09)); },
    reabrir() { soplo(0, 0.3, 500, 1400, 0.06); campana(1568, 0.08, 0.07); },
    final() {
      soplo(0, 0.6);
      [523.25, 659.25, 784, 1046.5, 1318.5, 1568, 2093].forEach((f, i) => campana(f, 0.1 + i * 0.11, 0.11));
      [1046.5, 1318.5, 1568].forEach((f) => campana(f, 1.1, 0.08));
    },
    bloqueada() { nota(196, 0, 0.14, 0.14, "triangle"); nota(147, 0.11, 0.2, 0.14, "triangle"); },
    cerrar() { soplo(0, 0.28, 1500, 350, 0.05); },
    sello() { nota(92, 0, 0.22, 0.24, "triangle"); soplo(0, 0.12, 900, 300, 0.11); },
    sobre() { soplo(0, 0.35, 300, 900, 0.07); nota(1318.5, 0.12, 0.5, 0.05); },
    rasgar() { soplo(0, 0.32, 3200, 700, 0.14); soplo(0.06, 0.22, 5000, 1800, 0.09); },
    toque() { nota(880, 0, 0.12, 0.06); },
    encender() {
      nota(1900, 0, 0.05, 0.1, "square"); nota(140, 0, 0.25, 0.14);              // clic del interruptor
      soplo(0.12, 1.3, 300, 2600, 0.06);                                        // la luz que se expande
      [659.25, 784, 987.77, 1318.5, 1568, 1975.5].forEach((f, i) => campana(f, 0.3 + i * 0.11, 0.08));
    },
    casita() {
      soplo(0.1, 1.5, 180, 700, 0.07); nota(82, 0.1, 0.5, 0.16);
      [784, 1046.5, 1318.5, 1568, 2093, 2637].forEach((f, i) => campana(f, 0.9 + i * 0.13, 0.085));
      soplo(1.7, 1.2, 300, 3000, 0.07);
    },
    get activo() { return activo; },
    alternar() {
      activo = !activo;
      try { localStorage.setItem("sonido", activo ? "1" : "0"); } catch {}
      if (activo) this.toque();
      return activo;
    },
  };
})();
function pintarMudo() {
  $("#mudo").innerHTML = `<i data-lucide="${Sonido.activo ? "volume-2" : "volume-x"}"></i>`;
  $("#mudo").setAttribute("aria-label", Sonido.activo ? "Silenciar sonidos" : "Activar sonidos");
  iconos();
}
$("#mudo").onclick = () => { Sonido.alternar(); pintarMudo(); };
pintarMudo();

// Modo desarrollo: en tu computadora (localhost) todo está desbloqueado; ?real muestra el bloqueo por fecha.
// En el sitio publicado esto nunca se activa.
const LOCAL = ["localhost", "127.0.0.1"].includes(location.hostname);
const PREVIEW = LOCAL && !new URLSearchParams(location.search).has("real"); // en local todo abierto; con ?real se ve como Sophi

$("#titulo").textContent = CONFIG.nombre;
$("#eco").textContent = CONFIG.nombre;
if (PREVIEW) {
  document.body.insertAdjacentHTML("afterbegin", `<div style="position:fixed;top:0;left:0;right:0;z-index:70;background:#e6bf6e;color:#1b0f40;font:600 .74rem Inter,sans-serif;letter-spacing:.04em;text-align:center;padding:7px 10px">
    MODO PRUEBA: todo desbloqueado, solo en tu computadora ·
    <a href="./?real" style="color:inherit">ver como Sophi</a> ·
    <a href="#" id="reiniciar" style="color:inherit">vaciar el álbum (volver a sellar los sobres)</a></div>`);
  $("#reiniciar").onclick = (e) => { e.preventDefault(); try { ["abiertas-prueba", "canjeados-prueba", "final-visto-prueba"].forEach((k) => localStorage.removeItem(k)); } catch {} location.reload(); };
}
document.title = `Para ${CONFIG.nombre} 💜`;

// ---------- fechas y estado ----------
// Cada puerta se desbloquea a las 00:00 de su día y queda libre de ahí en adelante.
const fechaDe = (n) => new Date(CONFIG.anio, 11, n);
const desbloqueado = (n) => PREVIEW || new Date() >= fechaDe(n);
const esHoy = (n) => { const h = new Date(); return h.getFullYear() === CONFIG.anio && h.getMonth() === 11 && h.getDate() === n; };
const tipoDe = (d) => (d.video ? "video" : d.tipo);

// en modo prueba se guarda aparte, para no marcar puertas como abiertas en el calendario real
const CLAVE = PREVIEW ? "abiertas-prueba" : "abiertas";
function leerAbiertas() {
  try { return JSON.parse(localStorage.getItem(CLAVE) || "[]"); } catch { return []; }
}
function guardarAbierta(n) {
  const a = leerAbiertas();
  if (a.includes(n)) return false;
  a.push(n);
  try { localStorage.setItem(CLAVE, JSON.stringify(a)); } catch {}
  return true;
}

// ---------- puertas ----------
let firma = "";
function pintar(animar) {
  const abiertas = leerAbiertas();
  $("#grid").innerHTML = DIAS.map((d, i) => {
    const n = i + 1;
    const estado = !desbloqueado(n) ? "bloqueada" : abiertas.includes(n) ? "abierta" : "disponible";
    const icono = estado === "bloqueada" ? "lock" : estado === "abierta" ? ICONO[tipoDe(d)] : "sparkles";
    const img = d.foto || d.fondo; // la miniatura sale de la foto o del fondo de la tarjeta
    const mini = estado === "abierta" && img ? ` con-foto" style="--mini:url('${img}')` : "";
    return `<button class="puerta ${estado}${mini}" data-n="${n}" aria-label="Día ${n}">
      ${esHoy(n) ? '<span class="hoy">HOY</span>' : ""}
      <span class="mes">DIC</span><span class="num">${n}</span>
      <span class="marca"><i data-lucide="${icono}"></i></span></button>`;
  }).join("");
  iconos();
  const hechas = abiertas.filter((n) => n <= DIAS.length && desbloqueado(n)).length;
  $("#barra").style.width = (hechas / DIAS.length) * 100 + "%";
  $("#progreso").textContent = `Llevas ${hechas} de ${DIAS.length} en tu colección`;
  $("#album-cuenta").textContent = `${dos(hechas)} / ${DIAS.length}`;
  $("#ver-final").hidden = !abiertas.includes(DIAS.length); // aparece cuando ya abrió el día 24
  firma = DIAS.map((_, i) => +desbloqueado(i + 1)).join("");
  if (animar && window.gsap)
    gsap.from(".puerta", { y: 26, opacity: 0, duration: 0.6, stagger: 0.028, ease: "power3.out", clearProps: "transform,opacity" });
}
pintar(true);
if (window.gsap) gsap.from("header > *", { y: 18, opacity: 0, duration: 0.8, stagger: 0.09, ease: "power3.out", clearProps: "transform,opacity" });

// si llega la medianoche con la página abierta, la puerta nueva se desbloquea sola
setInterval(() => {
  if (DIAS.map((_, i) => +desbloqueado(i + 1)).join("") !== firma) { pintar(false); pintarLista(); }
}, 20000);

$("#grid").addEventListener("click", (e) => {
  const b = e.target.closest(".puerta");
  if (!b) return;
  const n = +b.dataset.n;
  if (!desbloqueado(n)) {
    Sonido.bloqueada();
    b.classList.add("tiembla");
    setTimeout(() => b.classList.remove("tiembla"), 450);
    return aviso(`Esta photocard llega el ${n} de diciembre`);
  }
  pedirGiro(); // el permiso del sensor de movimiento hay que pedirlo dentro de un toque
  if (!leerAbiertas().includes(n) && window.gsap) { abrir(n, false, false, true); mostrarSobre(n); return; } // se guarda recién al rasgar el sobre
  const primera = guardarAbierta(n);
  if (!primera) Sonido.reabrir(); else if (n === DIAS.length) Sonido.final(); else Sonido.abrir();
  abrir(n, primera);
  pintar(false);
});

function aviso(t) {
  const a = $("#aviso");
  a.textContent = t;
  a.classList.add("on");
  clearTimeout(aviso.t);
  aviso.t = setTimeout(() => a.classList.remove("on"), 2400);
}

// ---------- cuenta regresiva ----------
function cuenta() {
  const ms = new Date(CONFIG.anio, 11, 25) - new Date();
  if (ms <= 0) {
    $("#bloque-cuenta").innerHTML = '<p class="cuenta-pie" style="margin-top:22px">✦ ¡Feliz Navidad! ✦</p>';
    return clearInterval(cuenta.t);
  }
  const s = Math.floor(ms / 1000);
  $("#cd").textContent = dos(Math.floor(s / 86400));
  $("#ch").textContent = dos(Math.floor(s / 3600) % 24);
  $("#cm").textContent = dos(Math.floor(s / 60) % 60);
  $("#cs").textContent = dos(s % 60);
}
cuenta.t = setInterval(cuenta, 1000);
cuenta();

// ---------- tarjeta ----------
// las descripciones cortas (hasta 70 letras) van en mayúsculas espaciadas; las largas, en texto normal para que se lean bien
const ley = (d) => "leyenda" + ((d.texto || "").replace(/&\w+;/g, "x").length <= 70 ? " corta" : "");
const CLAVE_C = PREVIEW ? "canjeados-prueba" : "canjeados";
function leerCanjeados() {
  try { return JSON.parse(localStorage.getItem(CLAVE_C) || "{}"); } catch { return {}; }
}
const selloHTML = (fecha) => `<div class="sello">CANJEADO<small>${fecha}</small></div>`;
function cuerpo(d) {
  const credito = d.credito ? `<p class="credito">${d.credito}</p>` : "";
  // video con foto de fondo: primero se ve la foto a tarjeta completa con un botón; al tocarlo aparece el video
  if (d.video && d.fondo && !d.viendo)
    return `<div class="c-centro"><p class="${ley(d)}">${d.texto || ""}</p>
      <button class="play ver-video"><i data-lucide="play"></i> Ver video</button></div>`;
  if (d.video)
    return `<div class="c-img"><video src="${d.video}" ${d.viendo ? "autoplay" : ""} controls playsinline loop preload="metadata" style="object-position:${d.foco || "50% 50%"}"></video></div>
      <p class="${ley(d)}">${d.texto || ""}</p>${credito}`;
  if (d.tipo === "foto")
    return `<div class="c-img${d.llenar ? " llena" : ""}" style="--img:url('${d.foto}')"><img src="${d.foto}" alt="" draggable="false" style="object-position:${d.foco || "50% 50%"}" ${d.completa ? "" : `onload="fotoLista(this)"`}
      onerror="this.parentNode.textContent='Falta ${d.foto}'"></div><p class="${ley(d)}">${d.texto || ""}</p>${credito}`;
  if (d.tipo === "cancion") {
    const c = CANCIONES[d.cancion];
    return `<div class="c-centro"><div class="disco"></div><h2>${c.titulo}</h2><p class="artista">${c.artista}</p>
      <p class="${ley(d)}">${d.texto || ""}</p>
      <div class="repro" data-c="${d.cancion}">
        <div class="r-barra"><i></i></div>
        <div class="r-tiempos"><span class="r-t">0:00</span><span class="r-d">–:––</span></div>
        <div class="r-ctrl">
          <button class="r-btn r-ini" aria-label="Desde el inicio"><i data-lucide="skip-back"></i></button>
          <button class="r-pp" aria-label="Reproducir o pausar"><i data-lucide="play"></i></button>
          <button class="r-btn r-lista" aria-label="Ver la playlist"><i data-lucide="list-music"></i></button>
        </div>
      </div></div>`;
  }
  if (d.tipo === "cupon") {
    // el vale es una entrada de concierto; al canjearlo queda sellado (se guarda en este navegador)
    const cj = leerCanjeados()[d.n];
    return `<div class="c-centro"><div class="entrada${cj ? " canjeada" : ""}">
      <div class="e-cuerpo"><small>ENTRADA · VALE POR</small><h2>${d.titulo}</h2>${d.texto ? `<p class="e-texto">${d.texto}</p>` : ""}
        <div class="e-datos"><span><i>PARA</i>${CONFIG.nombre}</span><span><i>ASIENTO</i>A mi lado</span><span><i>VÁLIDO</i>Siempre</span></div></div>
      <div class="e-talon"><div class="e-codigo"><div class="barras"></div><span>Canjeable con ${CONFIG.de}</span></div>
        <button class="canjear">Canjear</button></div>
      ${cj ? selloHTML(cj) : ""}</div></div>`;
  }
  // carta con foto de fondo: primero la foto a tarjeta completa con un botón; al tocarlo aparece la carta sobre la foto oscurecida
  if (d.tipo === "carta" && d.fondo && !d.viendo)
    return `<div class="c-centro"><h2>${d.titulo}</h2>
      <button class="play ver-video"><i data-lucide="mail-open"></i> Leer mi carta</button></div>`;
  if (d.tipo === "carta")
    return `<div class="carta"><h2>${d.titulo}</h2>${d.parrafos.map((p) => `<p>${p}</p>`).join("")}</div>`;
  return `<div class="c-centro"><span class="adorno"><i data-lucide="heart"></i></span><h2>${d.titulo || ""}</h2>
    <span class="raya"></span><p>${d.texto || ""}</p></div>`;
}

// según la forma de la foto: las horizontales van en un cuadro cuadrado y las casi verticales llenan su espacio
function fotoLista(img) {
  const r = img.naturalWidth / img.naturalHeight;
  if (r > 1.1) img.parentNode.classList.add("horizontal");
  else if (r > 0.68) img.parentNode.classList.add("llena");
}
const tarjeta = $("#tarjeta");
let diaAbierto = 0;
function abrir(n, primera, viendo, sinAnim) {
  const d = { ...DIAS[n - 1], viendo, n }, tipo = tipoDe(d);
  if (viendo && d.video) d.fondo = null; // al reproducir, la tarjeta vuelve a su fondo normal para no repetir la foto
  diaAbierto = n;
  tarjeta.className = "tarjeta t-" + tipo + (d.fondo ? " con-fondo" : "") + (d.fondoArriba ? " fondo-arriba" : "") + (d.holoSuave ? " holo-suave" : "") + (d.textoArriba ? " texto-arriba" : "") + (d.textoChico ? " texto-chico" : "");
  tarjeta.style.backgroundImage = !d.fondo ? ""
    : `linear-gradient(180deg,${d.viendo ? "#0b0620d1 0%,#0b0620e8 100%" : d.textoArriba ? "#0b0620f2 0%,#0b0620d9 28%,#0b062026 52%,#0b062026 84%,#0b0620b3 100%" : d.fondoEscala ? "#0b062000 0%,#0b062000 100%" : d.fondoArriba ? "#0b062099 0%,#0b062000 16%,#0b062000 44%,#0b0620 66%" : "#0b0620a6 0%,#0b062026 20%,#0b062026 40%,#0b0620f2 80%"}),url('${d.fondo}')`;
  tarjeta.style.backgroundPosition = d.fondo && d.fondoEscala ? "0 0, 50% 32px" : d.fondo && d.fondoPos ? `center, ${d.fondoPos}` : "";
  tarjeta.style.backgroundSize = d.fondo && d.fondoEscala ? `100% 100%, ${d.fondoEscala} auto` : "";
  const fin = tipo === "carta" && CANCIONES[CONFIG.cancionFinal];
  $("#contenido").innerHTML =
    `<div class="c-top"><span>DÍA ${dos(n)}</span><i data-lucide="${ICONO[tipo]}"></i></div>${cuerpo(d)}` +
    (fin ? `<button class="chip">♪ ${fin.titulo} · ${fin.artista}</button>`
      : `<div class="pie"><span>✦</span><span>${CONFIG.nombre.toUpperCase()} · ${CONFIG.anio}</span><span>✦</span></div>`);
  if (fin) tocarFinal();
  iconos();
  pintarRepro();
  $("#modal").classList.add("on");
  if (d.fondo && d.fondoArriba && !d.fondoEscala) {
    // portada a todo el ancho arriba; se funde con el fondo oscuro justo antes del título, sea corto o largo el texto
    const h2 = $("#contenido h2"), W = tarjeta.clientWidth;
    if (h2) {
      const sube = (d.fondoSube || 0) * W;
      if (sube) tarjeta.style.backgroundPosition = `0 0, 50% ${-Math.round(sube)}px`;
      const fin = Math.min(h2.offsetTop + 6, W - sube), ini = Math.max(fin - 84, W * 0.2);
      tarjeta.style.backgroundImage = `linear-gradient(180deg,#0b062099 0px,#0b062000 ${Math.round(W * 0.16)}px,#0b062000 ${Math.round(ini)}px,#0b0620 ${Math.round(fin)}px),url('${d.fondo}')`;
    }
  }
  if (d.fondo && d.fondoEscala) {
    // (se mide con la tarjeta ya visible) la imagen ocupa como mucho fondoEscala del ancho, y nunca baja hasta el título
    const h2 = $("#contenido h2"), tope = h2 ? h2.offsetTop - 44 : Infinity;
    const lado = Math.max(90, Math.min(tarjeta.clientWidth * parseFloat(d.fondoEscala) / 100, tope));
    tarjeta.style.backgroundSize = `100% 100%, ${lado}px auto`;
  }
  if (viendo && tipo === "carta") cartaLeida = true;
  giroBase = null; // la inclinación "neutra" es como tenga el celular al abrir la tarjeta
  if (window.gsap && !viendo && !sinAnim) {
    gsap.set("#marco", { yPercent: 0 });
    gsap.fromTo("#modal", { opacity: 0 }, { opacity: 1, duration: 0.3 });
    gsap.fromTo("#marco", { rotationY: -160, scale: 0.45, opacity: 0 },
      { rotationY: 0, scale: 1, opacity: 1, duration: 0.95, ease: "back.out(1.3)" });
  }
  if (primera) setTimeout(() => fiesta(n === DIAS.length), 450);
}
// ---------- sobre: la primera vez, la photocard sale de un sobre sellado ----------
let enSobre = false, lineaSobre = null;
function mostrarSobre(n) {
  const sobre = $("#sobre");
  enSobre = true;
  $("#sobre-n").textContent = dos(n);
  $(".sobre-pista").style.visibility = "";
  sobre.classList.add("on");
  if (lineaSobre) lineaSobre.kill();
  gsap.set(".sobre-tira", { x: 0, y: 0, rotation: 0, opacity: 1 });
  gsap.set("#marco", { rotationY: 0, scale: 0.9, yPercent: 0, opacity: 0 }); // la tarjeta espera escondida detrás del sobre
  gsap.fromTo("#modal", { opacity: 0 }, { opacity: 1, duration: 0.3 });
  gsap.fromTo(sobre, { xPercent: -50, yPercent: -50, y: 0, scale: 0.5, rotation: -8, opacity: 0 },
    { scale: 1, rotation: 0, opacity: 1, duration: 0.6, ease: "back.out(1.6)" });
  Sonido.sobre();
  sobre.onclick = () => {
    sobre.onclick = null;
    $(".sobre-pista").style.visibility = "hidden";
    guardarAbierta(n); // ya cuenta como coleccionada; si cierra antes de rasgar, el sobre sigue sellado
    pintar(false);
    Sonido.rasgar();
    lineaSobre = gsap.timeline({ onComplete() { sobre.classList.remove("on"); enSobre = false; } })
      .to(".sobre-tira", { x: 170, y: -70, rotation: 28, opacity: 0, duration: 0.5, ease: "power2.in" })   // se rasga la tira
      .set("#marco", { opacity: 1 }, 0.3)
      .to("#marco", { yPercent: -42, duration: 0.7, ease: "power2.out" }, 0.4)                              // la tarjeta asoma por arriba
      .to(sobre, { y: 280, opacity: 0, duration: 0.55, ease: "power2.in" }, 1.0)                            // el sobre cae
      .to("#marco", { yPercent: 0, scale: 1, duration: 0.65, ease: "back.out(1.5)" }, 1.15)                 // y la tarjeta queda al centro
      .call(() => { enSobre = false; if (n === DIAS.length) Sonido.final(); else Sonido.abrir(); fiesta(n === DIAS.length); }, null, 1.3);
  };
}
// ---------- final: al cerrar la carta del último día aparece la colección completa ----------
const CLAVE_F = PREVIEW ? "final-visto-prueba" : "final-visto";
let cartaLeida = false;
function mostrarFinal() {
  const ab = leerAbiertas(), carta = DIAS[DIAS.length - 1], total = DIAS.length;
  const n = ab.filter((k) => k <= total).length;
  $("#f-tit").textContent = n === total ? "Colección completa" : "Tu colección";
  $("#f-sub").textContent = n === total ? `${total} días · ${total} photocards` : `${n} de ${total} photocards · te faltan ${total - n} sobres por abrir`;
  $("#f-grid").innerHTML = DIAS.map((d, i) => {
    const k = i + 1, img = d.foto || d.fondo;
    return ab.includes(k)
      ? `<div class="fc" style="${img ? `background-image:url('${img}');` : ""}--g:${(((k * 37) % 7) - 3) * 0.9}deg"><b>${dos(k)}</b></div>`
      : `<div class="fc sellada">${k}</div>`; // las que no abrió siguen selladas, sin revelar nada
  }).join("");
  $("#f-h3").textContent = carta.titulo || "";
  $("#f-p").textContent = (carta.parrafos || []).slice(-1)[0] || ""; // la última línea de tu carta
  const f = $("#final");
  f.classList.add("on");
  f.scrollTop = 0;
  document.body.style.overflow = "hidden";
  try { localStorage.setItem(CLAVE_F, "1"); } catch {}
  Sonido.final();
  if (window.gsap) {
    gsap.fromTo(f, { opacity: 0 }, { opacity: 1, duration: 0.5 });
    gsap.from(".fc", { scale: 0, opacity: 0, rotation: -20, duration: 0.5, stagger: 0.07, ease: "back.out(1.7)", delay: 0.4 });
    gsap.from(".f-cierre > *, #final-cerrar", { y: 20, opacity: 0, duration: 0.6, stagger: 0.15, delay: 0.5 + total * 0.07 });
  }
  setTimeout(() => fiesta(true), 500 + total * 70);
}
$("#final-cerrar").onclick = () => { $("#final").classList.remove("on"); document.body.style.overflow = ""; Sonido.cerrar(); };
$("#ver-final").onclick = mostrarFinal;
function cerrar() {
  // si acaba de leer la carta del último día por primera vez, al cerrarla se muestra el final
  let yaVisto = true;
  try { yaVisto = !!localStorage.getItem(CLAVE_F); } catch {}
  const tocaFinal = $("#modal").classList.contains("on") && diaAbierto === DIAS.length && cartaLeida && !yaVisto;
  cartaLeida = false;
  if (tocaFinal) setTimeout(mostrarFinal, 350);
  if (lineaSobre) { lineaSobre.kill(); lineaSobre = null; }
  $("#sobre").classList.remove("on");
  enSobre = false;
  if (window.gsap) gsap.set("#marco", { yPercent: 0, scale: 1, opacity: 1 });
  if ($("#modal").classList.contains("on")) Sonido.cerrar();
  $("#modal").classList.remove("on");
  $("#contenido").innerHTML = ""; // detiene el video si estaba sonando
}
$("#cerrar").onclick = cerrar;
$("#modal").addEventListener("click", (e) => { if (e.target.id === "modal") cerrar(); });
addEventListener("keydown", (e) => { if (e.key === "Escape") cerrar(); });
$("#contenido").addEventListener("click", (e) => {
  if (e.target.closest(".ver-video")) {
    abrir(diaAbierto, false, true);
    const v = $("#contenido video");
    if (v) v.play().catch(() => {}); // arranca con el mismo toque; si el navegador no deja, queda el botón de play del video
    return;
  }
  const rp = e.target.closest(".repro");
  if (rp) { // controles del reproductor de la tarjeta
    const k = rp.dataset.c, mia = yt && sonandoAhora === k; // ¿es esta la canción que está cargada?
    if (e.target.closest(".r-pp")) { if (mia) (ytEstado === 1 ? yt.pauseVideo() : yt.playVideo()); else tocar(k, false); }
    else if (e.target.closest(".r-ini")) { if (mia) { yt.seekTo(0, true); yt.playVideo(); } else tocar(k, false); }
    else if (e.target.closest(".r-lista")) $("#musica").classList.toggle("oculto");
    else if (e.target.closest(".r-barra") && mia) {
      const b = rp.querySelector(".r-barra").getBoundingClientRect(), dur = yt.getDuration();
      if (dur) yt.seekTo(Math.min(1, Math.max(0, (e.clientX - b.left) / b.width)) * dur, true);
    }
    pintarRepro();
    return;
  }
  const cb = e.target.closest(".canjear");
  if (cb) {
    if (!cb.classList.contains("seguro")) { // primer toque: pide confirmar, para que no se canjee por accidente
      cb.classList.add("seguro");
      cb.textContent = "¿Segura?";
      setTimeout(() => { if (cb.isConnected && !cb.closest(".canjeada")) { cb.classList.remove("seguro"); cb.textContent = "Canjear"; } }, 3500);
      return;
    }
    const fecha = new Date().toLocaleDateString("es", { day: "2-digit", month: "short", year: "numeric" }).replace(/\./g, "").toUpperCase();
    const c = leerCanjeados();
    c[diaAbierto] = fecha;
    try { localStorage.setItem(CLAVE_C, JSON.stringify(c)); } catch {}
    const en = cb.closest(".entrada");
    en.classList.add("canjeada");
    en.insertAdjacentHTML("beforeend", selloHTML(fecha));
    Sonido.sello();
    if (window.gsap) gsap.from(en.querySelector(".sello"), { scale: 2.6, opacity: 0, duration: 0.32, ease: "power3.in" });
    return;
  }
  const b = e.target.closest(".play");
  if (b) tocar(b.dataset.c);
  if (e.target.closest(".chip")) $("#musica").classList.toggle("oculto"); // muestra el reproductor por si no arrancó sola
});

function fiesta(grande) {
  if (!window.confetti) return;
  const colors = ["#9d7bff", "#7c4dff", "#e6bf6e", "#ffffff"];
  confetti({ particleCount: grande ? 160 : 70, spread: 80, startVelocity: 38, origin: { y: 0.6 }, colors, scalar: 0.9 });
  if (grande) {
    let k = 0;
    const t = setInterval(() => {
      confetti({ particleCount: 50, angle: 60, spread: 60, origin: { x: 0, y: 0.7 }, colors });
      confetti({ particleCount: 50, angle: 120, spread: 60, origin: { x: 1, y: 0.7 }, colors });
      if (++k > 5) clearInterval(t);
    }, 450);
  }
}

// efecto holográfico: sigue al dedo/ratón; en el celular, a la inclinación del teléfono; si no hay nada de eso, se mueve sola
let tocando = false;
let foilX = 0.5, foilAct = 0.5;
addEventListener("pointermove", (e) => { foilX = e.clientX / innerWidth; });
// --- giroscopio ---
let giro = null, giroBase = null, giroPedido = false;
function alGirar(e) {
  if (e.gamma == null || e.beta == null) return;
  if (!giroBase) giroBase = { b: e.beta, g: e.gamma };
  // la posición neutra se va acomodando despacio, por si cambia de postura
  giroBase.b += (e.beta - giroBase.b) * 0.004;
  giroBase.g += (e.gamma - giroBase.g) * 0.004;
  const lim = (v) => Math.min(1, Math.max(0, v));
  giro = { x: lim(0.5 + (e.gamma - giroBase.g) / 44), y: lim(0.5 + (e.beta - giroBase.b) / 44), t: performance.now() };
}
function pedirGiro() {
  if (giroPedido) return;
  giroPedido = true;
  const D = window.DeviceOrientationEvent;
  if (!D) return;
  if (typeof D.requestPermission === "function") // iPhone: pide permiso una vez
    D.requestPermission().then((r) => { if (r === "granted") addEventListener("deviceorientation", alGirar); }).catch(() => {});
  else addEventListener("deviceorientation", alGirar);
}
const obj = { x: 0.5, y: 0.5 }, act = { x: 0.5, y: 0.5 };
tarjeta.addEventListener("pointermove", (e) => {
  const r = tarjeta.getBoundingClientRect();
  tocando = true;
  obj.x = Math.min(1, Math.max(0, (e.clientX - r.left) / r.width));
  obj.y = Math.min(1, Math.max(0, (e.clientY - r.top) / r.height));
});
["pointerleave", "pointerup", "pointercancel"].forEach((ev) => tarjeta.addEventListener(ev, () => (tocando = false)));
(function mover(t) {
  if ($("#modal").classList.contains("on")) {
    if (tocando) { /* manda el dedo o el ratón */ }
    else if (giro && performance.now() - giro.t < 600) { obj.x = giro.x; obj.y = giro.y; }
    else { obj.x = 0.5 + 0.36 * Math.sin(t / 1500); obj.y = 0.5 + 0.36 * Math.cos(t / 2100); }
    act.x += (obj.x - act.x) * 0.12;
    act.y += (obj.y - act.y) * 0.12;
    const fuerza = enSobre ? 0 : tarjeta.classList.contains("t-carta") || tarjeta.classList.contains("t-video") ? 10 : 24;
    tarjeta.style.setProperty("--mx", act.x * 100 + "%");
    tarjeta.style.setProperty("--my", act.y * 100 + "%");
    tarjeta.style.setProperty("--rx", (0.5 - act.y) * fuerza + "deg");
    tarjeta.style.setProperty("--ry", (act.x - 0.5) * fuerza + "deg");
  }
  // el foil del título se desliza solo, y además sigue al ratón o a la inclinación del celular
  const guia = giro && performance.now() - giro.t < 600 ? giro.x : foilX;
  foilAct += (guia - foilAct) * 0.08;
  $("#titulo").style.backgroundPosition = `${-(t * 0.02 + foilAct * 260).toFixed(1)}px 0`;
  requestAnimationFrame(mover);
})(0);

// ---------- música (reproductor oficial de YouTube) ----------
// las canciones con "desde" solo aparecen en la playlist a partir de ese día de diciembre
const clavesVisibles = () => Object.keys(CANCIONES).filter((k) => !CANCIONES[k].desde || desbloqueado(CANCIONES[k].desde));
let sonandoAhora = null;
function pintarLista() {
  $("#lista").innerHTML = clavesVisibles()
    .map((k) => {
      const c = CANCIONES[k];
      return `<li><button data-c="${k}" class="${k === sonandoAhora ? "activa" : ""}"><b>${c.titulo}${c.nota ? `<em>${c.nota}</em>` : ""}</b><span>${c.artista}</span></button></li>`;
    })
    .join("");
}
pintarLista();
// --- control del reproductor de YouTube (su API oficial), para pausar, adelantar y leer el avance ---
let yt = null, ytApi = false, ytEstado = -1, tRespaldo = 0;
(() => { const s = document.createElement("script"); s.src = "https://www.youtube.com/iframe_api"; s.async = true; document.head.appendChild(s); })();
window.onYouTubeIframeAPIReady = () => { ytApi = true; engancharYT(); };
function engancharYT() {
  if (!ytApi || !$("#yt")) return;
  new YT.Player("yt", {
    events: {
      onReady: (e) => { yt = e.target; },
      onStateChange: (e) => {
        ytEstado = e.data; // 1 = sonando, 2 = en pausa
        // la playlist avanza sola: se mira qué video suena para saber qué canción es
        const id = yt && yt.getVideoData ? yt.getVideoData().video_id : null;
        const k = Object.keys(CANCIONES).find((c) => CANCIONES[c].yt === id);
        if (k && k !== sonandoAhora) { sonandoAhora = k; pintarLista(); }
        $("#fab").classList.toggle("sonando", e.data === 1);
        pintarRepro();
      },
    },
  });
}
const mmss = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;
// pone al día la barra, los tiempos y el botón de la tarjeta de canción que esté abierta
function pintarRepro() {
  const el = $("#contenido .repro");
  if (!el) return;
  const mia = yt && sonandoAhora === el.dataset.c && yt.getDuration;
  const dur = mia ? yt.getDuration() || 0 : 0, t = mia ? yt.getCurrentTime() || 0 : 0;
  el.querySelector(".r-barra i").style.width = (dur ? Math.min(100, (t / dur) * 100) : 0) + "%";
  el.querySelector(".r-t").textContent = mmss(t);
  el.querySelector(".r-d").textContent = dur ? mmss(dur) : "–:––";
  const icono = mia && ytEstado === 1 ? "pause" : "play";
  if (el.dataset.icono !== icono) {
    el.dataset.icono = icono;
    el.querySelector(".r-pp").innerHTML = `<i data-lucide="${icono}"></i>`;
    iconos();
  }
}
setInterval(pintarRepro, 500);
function sonar(ids, clave, mostrar, respaldo) {
  yt = null; ytEstado = -1;
  $("#player").innerHTML =
    `<iframe id="yt" src="https://www.youtube.com/embed/${ids[0]}?autoplay=1&loop=1&playsinline=1&enablejsapi=1&origin=${encodeURIComponent(location.origin)}&playlist=${ids.join(",")}"
      allow="autoplay; encrypted-media" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe>`;
  document.querySelectorAll("#lista button").forEach((b) => b.classList.toggle("activa", b.dataset.c === clave));
  if (mostrar) $("#musica").classList.remove("oculto");
  $("#fab").classList.add("sonando");
  sonandoAhora = clave;
  engancharYT();
  // si a los 3 segundos no arrancó (pasa en algunos celulares), se muestra el reproductor para darle play a mano
  clearTimeout(tRespaldo);
  if (respaldo) tRespaldo = setTimeout(() => { if (ytEstado !== 1) $("#musica").classList.remove("oculto"); }, 3000);
}
function tocar(k, mostrar = true) {
  // la canción elegida primero y luego el resto, en bucle
  const claves = clavesVisibles(), i = Math.max(0, claves.indexOf(k));
  sonar([...claves.slice(i), ...claves.slice(0, i)].map((c) => CANCIONES[c].yt), k, mostrar, true);
}
// canción de fondo de la carta final: empieza sola al abrirla, con el reproductor oculto
function tocarFinal() {
  const k = CONFIG.cancionFinal, f = CANCIONES[k];
  if (f && sonandoAhora !== k) sonar([f.yt], k, false);
}
$("#lista").addEventListener("click", (e) => {
  const b = e.target.closest("button");
  if (b) tocar(b.dataset.c);
});
$("#fab").onclick = () => {
  Sonido.toque();
  pintarLista();
  if (!$("#player").firstChild) return tocar(clavesVisibles()[0]);
  $("#musica").classList.toggle("oculto");
};
iconos();

// ---------- estrellas, nieve y océano morado ----------
const cv = $("#nieve"), cx = cv.getContext("2d");
let W, H, copos = [], estrellas = [], luces = [];
let oceanoT = -1e9; // momento en que se enciende el océano de lightsticks (ya encendido, salvo que haya intro)
// una lucecita de lightstick ya dibujada, para estamparla muchas veces sin costo
function destello(centro, medio) {
  const c = document.createElement("canvas");
  c.width = c.height = 64;
  const g = c.getContext("2d"), d = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  d.addColorStop(0, centro); d.addColorStop(0.1, centro); d.addColorStop(0.24, medio); d.addColorStop(0.5, "#7c4dff59"); d.addColorStop(1, "#7c4dff00");
  g.fillStyle = d; g.fillRect(0, 0, 64, 64);
  return c;
}
const LUZ = [destello("#ffffff", "#b79cff"), destello("#ffffff", "#e6d9ff")];
function medir() {
  const dpr = Math.min(2, devicePixelRatio || 1);
  W = innerWidth; H = innerHeight;
  cv.width = W * dpr; cv.height = H * dpr;
  cx.setTransform(dpr, 0, 0, dpr, 0, 0);
  estrellas = Array.from({ length: Math.min(160, W / 5) }, () => ({
    x: Math.random() * W, y: Math.random() * H * 0.7, r: Math.random() * 1.1 + 0.3, f: Math.random() * 6.28, v: Math.random() * 0.0016 + 0.0005,
  }));
  // el público: filas de lightsticks, chicas y juntas al fondo, grandes y separadas adelante
  luces = [];
  const FILAS = 6;
  for (let f = 0; f < FILAS; f++) {
    const p = f / (FILAS - 1), y = H * (0.78 + p * p * 0.2), paso = 16 + p * 30, tam = 4.5 + p * 12;
    for (let x = -Math.random() * paso; x < W + paso; x += paso * (0.7 + Math.random() * 0.6))
      luces.push({ x, y: y + (Math.random() - 0.5) * paso * 0.5, r: tam * (0.75 + Math.random() * 0.5), f: Math.random() * 6.28,
        v: 0.0011 + Math.random() * 0.001, a: 0.5 + p * 0.5, s: Math.random() < 0.16 ? 1 : 0 });
  }
  const chica = W < 600; // en el celular, menos copos y más finos, para que no parezcan puntos sobre el texto
  copos = Array.from({ length: Math.min(110, W / (chica ? 13 : 8)) }, () => {
    const z = Math.random(); // profundidad: los cercanos son más grandes y rápidos
    return { x: Math.random() * W, y: Math.random() * H, r: (0.6 + z * 2.2) * (chica ? 0.6 : 1), v: 0.25 + z * 0.9, f: Math.random() * 6.28, a: 0.22 + z * 0.4 };
  });
}
addEventListener("resize", medir); medir();
(function cielo(t) {
  cx.clearRect(0, 0, W, H);
  for (const e of estrellas) {
    cx.globalAlpha = 0.35 + 0.55 * Math.abs(Math.sin(e.f + t * e.v));
    cx.fillStyle = "#fff";
    cx.beginPath(); cx.arc(e.x, e.y, e.r, 0, 6.28); cx.fill();
  }
  // lightsticks: se mecen a los lados y una ola de brillo recorre al público
  cx.globalCompositeOperation = "lighter";
  const enc = (t - oceanoT) / 1000; // segundos desde que se encendió: las luces prenden del centro hacia los lados
  for (const l of luces) {
    const pr = Math.min(1, enc * 1.3 - (Math.abs(l.x - W / 2) / W) * 1.7);
    if (pr <= 0) continue;
    const lado = l.r * 3.4, ola = 0.55 + 0.45 * Math.sin(l.x * 0.006 - t * 0.0011);
    cx.globalAlpha = l.a * ola * pr;
    cx.drawImage(LUZ[l.s], l.x + Math.sin(t * l.v + l.f) * l.r * 0.9 - lado / 2, l.y + Math.cos(t * l.v * 1.3 + l.f) * l.r * 0.25 - lado / 2, lado, lado);
  }
  cx.globalCompositeOperation = "source-over";
  for (const c of copos) {
    c.y += c.v; c.f += 0.012; c.x += Math.sin(c.f) * 0.35 * c.v;
    if (c.y > H + 5) { c.y = -5; c.x = Math.random() * W; }
    cx.globalAlpha = c.a;
    cx.beginPath(); cx.arc(c.x, c.y, c.r, 0, 6.28); cx.fill();
  }
  cx.globalAlpha = 1;
  requestAnimationFrame(cielo);
})(0);

// ---------- intro: Sophi enciende un lightstick y con él se prende el océano morado (una vez por visita) ----------
(function () {
  const intro = $("#intro");
  let vista = false;
  try { vista = !!sessionStorage.getItem("intro"); } catch {}
  if (vista || !window.gsap) return intro.remove();
  document.body.style.overflow = "hidden";
  oceanoT = Infinity; // el público espera a oscuras
  gsap.set(".halo,.onda", { xPercent: -50, yPercent: -50 });
  intro.addEventListener("click", () => {
    Sonido.encender();
    $(".intro-h").style.animation = "none";
    const stick = $("#stick"), meta = $(".edicion img");
    gsap.timeline({
      onComplete() {
        intro.remove();
        document.body.style.overflow = "";
        try { sessionStorage.setItem("intro", "1"); } catch {}
      },
    })
      .to(".intro-h", { opacity: 0, duration: 0.25 })
      // parpadea como un foco y queda encendido
      .to(".luz-on", { opacity: 1, duration: 0.07 }, 0.05)
      .to(".luz-on", { opacity: 0.25, duration: 0.07 }, 0.14)
      .to(".luz-on", { opacity: 1, duration: 0.12 }, 0.24)
      .call(() => intro.classList.add("prendido"), null, 0.24)
      .fromTo(".halo", { opacity: 0, scale: 0.4 }, { opacity: 1, scale: 1, duration: 0.6, ease: "power2.out" }, 0.24)
      .fromTo(".onda", { opacity: 0.9, scale: 1 }, { opacity: 0, scale: 14, duration: 1.2, ease: "power2.out" }, 0.3)
      // se enciende el público y aparece el calendario detrás
      .call(() => { oceanoT = performance.now(); }, null, 0.5)
      .to(intro, { backgroundColor: "rgba(3,1,9,0)", duration: 1.1, ease: "power1.inOut" }, 0.7)
      // el lightstick vuela a su lugar en el sello de la cabecera
      .to(stick, {
        duration: 0.85, ease: "power3.inOut",
        x: () => { const s = stick.getBoundingClientRect(), m = meta.getBoundingClientRect(); return m.left + m.width / 2 - (s.left + s.width / 2); },
        y: () => { const s = stick.getBoundingClientRect(), m = meta.getBoundingClientRect(); return m.top + m.height / 2 - (s.top + s.height / 2); },
        scale: () => meta.getBoundingClientRect().height / stick.getBoundingClientRect().height,
      }, 1.55)
      .to(".halo", { opacity: 0, duration: 0.5 }, 1.7)
      .to(intro, { opacity: 0, duration: 0.25 }, 2.4);
  }, { once: true });
})();
