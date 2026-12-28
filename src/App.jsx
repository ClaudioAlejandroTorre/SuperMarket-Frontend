import React from "react";
import Appi, { ProductoFila, CSS_FILA } from "./Appi";
import SelectorComercios from "./SelectorComercios";
import SelectorOficios from "./SelectorOficios";
import Propietario from "./Propietario";
import { API_URL } from "./config";
import laburantesImg from "./assets/Laburantes.png";
import navidadImg from "./assets/navidad.png";
import anioNuevoImg from "./assets/anio-nuevo.svg";

// Portada navideña: poner en false para volver a la imagen y colores de siempre.
const NAVIDAD = false;
// Año Nuevo: se muestra hasta el 15/01/2027 inclusive (hora de Argentina); después vuelve sola la imagen de siempre
const ANIO_NUEVO = Date.now() < new Date("2027-01-16T00:00:00-03:00").getTime();
import Promos, { totalPromo, etiquetaPromo, faltanParaPromo } from "./Promos";
import ComoComprar from "./ComoComprar";
import Opi from "./Opi";
import { Terminos, PieTerminos } from "./Terminos"; // Ajusta la ruta si está en otra carpeta, ej: './components/Opi'

/*
  ESTILOS GLOBALES
  Toda la estética de la web vive acá (App.jsx la inyecta una sola vez y
  Appi, Opi y SelectorOficios usan estas clases). Así podemos tener
  responsive real (media queries), hover, foco de teclado, etc.
*/
const GLOBAL_CSS = `
@import url('https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,600;12..96,700;12..96,800&family=Figtree:wght@400;500;600;700&display=swap');

:root {
  --hoja: #0f5b34;
  --hoja-oscuro: #093b22;
  --hoja-claro: #e4f1e8;
  --tinta: #12201a;
  --apagado: #5d6e64;
  --papel: #f5f8f4;
  --blanco: #ffffff;
  --linea: #dde6df;
  --etiqueta: #ffd43b;
  --tomate: #e8442e;
  --tomate-oscuro: #c9341f;
  --wa: #25d366;
  --display: 'Bricolage Grotesque', 'Trebuchet MS', system-ui, sans-serif;
  --texto: 'Figtree', system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif;
}

* { box-sizing: border-box; }
html, body { margin: 0; background: var(--papel); }
/* Evita que al deslizar el dedo hacia abajo el celular recargue la página y se pierda lo que el cliente estaba haciendo */
html, body { overscroll-behavior-y: contain; }
body {
  color: var(--tinta);
  font-family: var(--texto);
  font-size: 16px;
  line-height: 1.45;
  -webkit-font-smoothing: antialiased;
}
button, input, textarea { font-family: inherit; }
button { -webkit-tap-highlight-color: transparent; }
:focus-visible { outline: 3px solid var(--tomate); outline-offset: 2px; }

.sm-page { min-height: 100vh; padding-bottom: 130px; }
.sm-wrap { max-width: 1120px; margin: 0 auto; padding: 0 16px; }

/* ---------- Portada ---------- */
.sm-hero {
  background: #4a5568;
  color: #fff;
  padding: 36px 20px 92px;
  text-align: center;
  position: relative;
  overflow: hidden;
}

.sm-hero::after {
  content: "";
  position: absolute; inset: auto -10% -60px -10%;
  height: 120px;
  background: var(--papel);
  border-radius: 50% 50% 0 0 / 100% 100% 0 0;
}
.sm-hero-title {
  font-family: var(--display);
  font-weight: 800;
  font-size: clamp(28px, 6vw, 52px); /* Antes era: clamp(40px, 9vw, 76px) */
  letter-spacing: -0.03em;
  line-height: 1.08; /* Un poco más de aire si ocupa 2 líneas */
  margin: 0;
  animation: sm-entrada .6s cubic-bezier(.2,.8,.2,1) both;
}
/* Segunda línea del título ("Tienda Virtual"), más chica */
.sm-hero-sub {
  display: block;
  font-size: 0.62em;
  font-weight: 700;
  letter-spacing: 0;
  margin-top: 4px;
}
.sm-hero-logo {
  display: block;
  width: 340px;
  max-width: 100%;
  height: auto;
  margin: 0 auto;
  border-radius: 14px;
  animation: sm-entrada .6s cubic-bezier(.2,.8,.2,1) both;
}

.sm-hero-row {
  display: flex; align-items: center; justify-content: center;
  gap: clamp(12px, 3vw, 24px);
  margin-top: 18px;
}
.sm-hero-img {
  width: clamp(168px, 44vw, 320px); height: auto; flex: none;
  border-radius: 14px; object-fit: contain;
  box-shadow: 0 0 0 2px rgba(255,255,255,.35);
  animation: sm-entrada .6s .06s cubic-bezier(.2,.8,.2,1) both;
}

.sm-hero-row .sm-hero-tag { margin: 0; }

.sm-hero-tag {
  display: inline-block;
  margin: 18px 0 0;
  background: var(--etiqueta);
  color: var(--tinta);
  font-family: var(--display);
  font-weight: 700;
  font-size: clamp(13px, 2.6vw, 17px); /* Antes era: clamp(16px, 3.4vw, 22px) */
  padding: 6px 14px 6px 22px; /* Padding ligeramente más compacto */
  clip-path: polygon(14px 0, 100% 0, 100% 100%, 14px 100%, 0 50%);
  transform: rotate(-2deg);
  animation: sm-entrada .6s .12s cubic-bezier(.2,.8,.2,1) both;
}
@media (max-width: 560px) {
  .sm-hero { padding: 26px 16px 86px; }
  .sm-hero-row { gap: 10px; margin-top: 14px; }
  .sm-hero-img { width: 42vw; }
  .sm-hero-tag { font-size: 14px; line-height: 1.25; padding: 6px 10px 6px 18px; max-width: 46vw; }
}
/* ---------- Portada navideña ---------- */
.sm-hero--navidad {
  background:
    radial-gradient(120% 90% at 50% 0%, rgba(255,255,255,.10) 0%, rgba(255,255,255,0) 60%),
    linear-gradient(165deg, #8e1a10 0%, #c9341f 42%, #0b4a2b 100%);
}
.sm-hero--navidad > *:not(.sm-nieve) { position: relative; z-index: 1; }
.sm-nieve {
  position: absolute; inset: -220px 0 0 0; z-index: 0; pointer-events: none;
  background-image:
    radial-gradient(circle, rgba(255,255,255,.95) 0 2px, transparent 2.5px),
    radial-gradient(circle, rgba(255,255,255,.75) 0 1.5px, transparent 2px),
    radial-gradient(circle, rgba(255,255,255,.55) 0 1px, transparent 1.5px);
  background-size: 137px 113px, 83px 97px, 59px 71px;
  background-position: 11px 7px, 47px 61px, 23px 34px;
  animation: sm-nevar 14s linear infinite;
}
@keyframes sm-nevar {
  from { transform: translateY(0); }
  to   { transform: translateY(220px); }
}
.sm-hero--navidad .sm-hero-img { box-shadow: 0 0 0 3px #ffd43b, 0 12px 28px -10px rgba(0,0,0,.5); }
/* Año Nuevo: azul noche que termina en verde (la imagen trae las copas brindando) */
.sm-hero--anio {
  background:
    radial-gradient(120% 90% at 50% 0%, rgba(255,255,255,.10) 0%, rgba(255,255,255,0) 60%),
    linear-gradient(165deg, #0c1d4a 0%, #1b2f6b 45%, #0b4a2b 100%);
}
.sm-hero--anio .sm-hero-img { box-shadow: 0 0 0 3px #ffd43b, 0 12px 28px -10px rgba(0,0,0,.5); }

@keyframes sm-entrada {
  from { opacity: 0; transform: translateY(14px); }
  to   { opacity: 1; transform: none; }
}

.sm-search-card {
  position: relative; z-index: 2;
  max-width: 660px;
  margin: -64px auto 0;
  background: var(--blanco);
  border-radius: 20px;
  padding: 22px 20px;
  box-shadow: 0 18px 40px -18px rgba(9,59,34,.35), 0 0 0 1px var(--linea);
}
@media (min-width: 720px) { .sm-search-card { padding: 28px; } }
.sm-search-card .sm-status { margin: 4px 0; }

.sm-help {
  max-width: 660px;
  margin: 22px auto 0;
  padding: 0 16px;
  display: flex; align-items: center; justify-content: center; gap: 18px;
  flex-wrap: wrap; text-align: center;
}
.sm-help img {
  width: 280px; max-width: 100%; height: auto; flex: none;
  border-radius: 14px; object-fit: contain;
  box-shadow: 0 0 0 1px var(--linea);
}
.sm-help p { margin: 0; color: var(--apagado); font-size: 14px; }
.sm-help a, .sm-help strong { color: var(--hoja); font-weight: 700; }


/* ---------- Barra superior ---------- */
.sm-topbar {
  position: sticky; top: 0; z-index: 50;
  background: rgba(245,248,244,.88);
  -webkit-backdrop-filter: blur(10px); backdrop-filter: blur(10px);
  border-bottom: 1px solid var(--linea);
}
.sm-topbar-in {
  max-width: 1120px; margin: 0 auto; padding: 10px 16px;
  display: flex; align-items: center; justify-content: space-between; gap: 12px;
}
.sm-brand {
  font-family: var(--display); font-weight: 800; font-size: 20px;
  color: var(--hoja); letter-spacing: -0.02em;
  min-width: 0; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; text-align: right;
}
.sm-topbar .sm-back { flex: none; }
.sm-back {
  display: inline-flex; align-items: center; gap: 8px;
  background: var(--blanco); color: var(--hoja-oscuro);
  border: 1.5px solid var(--hoja); border-radius: 999px;
  padding: 9px 16px; font-weight: 700; font-size: 14px; cursor: pointer;
  transition: background .15s, color .15s;
}
.sm-back:hover { background: var(--hoja); color: #fff; }
/* "Seguir con otro Producto" y "Buscar otro producto": verdes, letras blancas, un poco más grandes */
.sm-back--verde {
  background: var(--hoja); color: #fff; border-color: var(--hoja);
  padding: 12px 20px; font-size: 16px;
}
.sm-back--verde:hover { background: var(--hoja-oscuro); border-color: var(--hoja-oscuro); color: #fff; }
/* En los resultados de búsqueda queda del tamaño original, para que el teclado no tape los productos */
.sm-busq-head .sm-back--verde { padding: 9px 16px; font-size: 14px; }

/* ---------- Buscador (SelectorOficios) ---------- */
.sm-sel-title {
  font-family: var(--display); font-weight: 700; font-size: 22px;
  letter-spacing: -0.01em; margin: 0 0 14px; color: var(--hoja-oscuro);
}
.sm-input-wrap { position: relative; margin-bottom: 12px; }
.sm-input-wrap .sm-input--buscar:not(:placeholder-shown) { padding-right: 48px; }
.sm-input-borrar {
  position: absolute; right: 6px; top: 50%; transform: translateY(-50%);
  width: 36px; height: 36px; border: 0; border-radius: 50%;
  background: var(--hoja); color: #fff; font-size: 16px; font-weight: 700; line-height: 1;
  display: flex; align-items: center; justify-content: center; cursor: pointer;
}
.sm-input-borrar:hover { background: var(--hoja-oscuro); }
.sm-input-wrap svg {
  position: absolute; left: 14px; top: 50%; transform: translateY(-50%);
  width: 20px; height: 20px; color: var(--apagado); pointer-events: none;
}
.sm-input {
  width: 100%; padding: 14px 14px 14px 44px;
  border: 1.5px solid var(--linea); border-radius: 12px;
  background: var(--papel); color: var(--tinta); font-size: 16px;
  transition: border-color .15s, background .15s;
}
.sm-input::placeholder { color: #8a9a90; }
/* Buscador del comercio: la indicación se lee en rojo dentro del campo (desaparece al escribir) */
.sm-input--buscar::placeholder { color: var(--tomate); font-weight: 700; opacity: 1; }
.sm-input:focus { outline: none; border-color: var(--hoja); background: #fff; box-shadow: 0 0 0 4px rgba(15,91,52,.12); }
.sm-input--plain { padding-left: 14px; }

.sm-status { text-align: center; color: var(--hoja); font-weight: 600; margin: 10px 0; }
.sm-status--muted { color: var(--apagado); font-weight: 500; }

.sm-options { display: flex; flex-direction: column; gap: 8px; max-height: 52vh; overflow-y: auto; }
.sm-option {
  display: flex; align-items: center; justify-content: space-between; gap: 12px;
  width: 100%; text-align: left; cursor: pointer;
  background: var(--papel); color: var(--tinta);
  border: 1.5px solid transparent; border-radius: 12px;
  padding: 14px 16px; font-size: 17px; font-weight: 600;
  transition: background .15s, border-color .15s;
}
.sm-option:hover:not(:disabled) { background: var(--hoja-claro); border-color: var(--hoja); }
.sm-option span { color: var(--hoja); font-size: 22px; line-height: 1; }
.sm-option--sel { background: var(--hoja-claro); border-color: var(--hoja); }
.sm-option:disabled { opacity: .5; cursor: not-allowed; }

.sm-block { text-align: center; padding: 8px 4px; }
.sm-block p { margin: 0 0 16px; font-size: 17px; }
.sm-btn {
  background: var(--hoja); color: #fff; border: 0; border-radius: 12px;
  padding: 13px 20px; font-size: 16px; font-weight: 700; cursor: pointer;
  transition: background .15s;
}
.sm-btn:hover { background: var(--hoja-oscuro); }
.sm-btn--full { width: 100%; }
.sm-spinner {
  width: 26px; height: 26px; margin: 8px auto;
  border: 3px solid var(--hoja-claro); border-top-color: var(--hoja);
  border-radius: 50%; animation: sm-giro .8s linear infinite;
}
@keyframes sm-giro { to { transform: rotate(360deg); } }

/* ---------- Comercio elegido (SelectorComercios) ---------- */
.sm-comercio-actual {
  display: flex; align-items: center; justify-content: space-between; gap: 12px;
  background: var(--hoja-claro); border-radius: 12px;
  padding: 10px 14px; margin-bottom: 18px;
}
.sm-comercio-actual strong { color: var(--hoja-oscuro); font-family: var(--display); font-size: clamp(25px, 6.8vw, 30px); line-height: 1.1; }
.sm-comercio-cambiar {
  background: var(--hoja); color: #fff;
  border: 1.5px solid var(--hoja); border-radius: 999px;
  padding: 6px 14px; font-weight: 700; font-size: 13px; cursor: pointer;
  transition: background .15s, color .15s;
}
.sm-comercio-cambiar:hover { background: var(--hoja-oscuro); border-color: var(--hoja-oscuro); color: #fff; }
.sm-comercio-btns { display: flex; gap: 8px; flex: none; }
.sm-comercio-info { min-width: 0; display: flex; flex-direction: column; gap: 3px; }
.sm-comercio-titulo { display: flex; align-items: center; gap: 10px; min-width: 0; }
.sm-comercio-foto {
  width: 52px; height: 52px; flex: none; border-radius: 50%; object-fit: cover;
  background: #fff; box-shadow: 0 0 0 2px var(--blanco), 0 0 0 3.5px var(--hoja);
}
.sm-comercio-datos {
  display: flex; flex-wrap: wrap; gap: 4px 14px;
  font-size: 15px; font-weight: 600; color: var(--apagado);
}


@media (max-width: 560px) {
  .sm-comercio-actual { flex-wrap: wrap; }
}

/* ---------- Listado de productos (Appi) ---------- */
.sm-list { max-width: 1120px; margin: 0 auto; padding: 8px 16px 0; }
.sm-list-head { display: flex; align-items: baseline; justify-content: space-between; gap: 12px; padding: 14px 0 4px; }
.sm-list-title {
  font-family: var(--display); font-weight: 800; font-size: clamp(26px, 5vw, 38px);
  letter-spacing: -0.02em; margin: 0; color: var(--hoja-oscuro);
}
.sm-list-count { color: var(--apagado); font-size: 14px; font-weight: 600; white-space: nowrap; }
/* ---------- Resultados del buscador (tarjetas directas) ---------- */
.sm-busq-head { display: flex; flex-direction: column; gap: 8px; margin: 6px 0 2px; }
.sm-rubros-chips { display: flex; flex-wrap: wrap; align-items: center; gap: 6px; font-size: 13px; font-weight: 600; color: var(--apagado); }
.sm-rubro-chip {
  background: var(--hoja-claro); color: var(--hoja-oscuro); border: 1.5px solid var(--hoja);
  border-radius: 999px; padding: 5px 12px; font-weight: 700; font-size: 13px; cursor: pointer;
}
.sm-rubro-chip:hover { background: var(--hoja); color: #fff; }
.sm-grid--busq { padding-top: 10px; }
@media (min-width: 720px) {
  .sm-grid--busq { grid-template-columns: repeat(2, minmax(0, 1fr)); }
}

.sm-filtro {
  display: flex; align-items: center; flex-wrap: wrap; gap: 6px 12px;
  background: var(--hoja-claro); color: var(--hoja-oscuro); border-radius: 10px;
  padding: 8px 12px; margin: 8px 0 0; font-size: 14px; font-weight: 600;
}
.sm-filtro button {
  background: var(--blanco); color: var(--hoja-oscuro); border: 1.5px solid var(--hoja);
  border-radius: 999px; padding: 5px 12px; font-weight: 700; font-size: 13px; cursor: pointer;
}

.sm-grid {
  display: grid; gap: 12px; padding: 12px 0 0;
  grid-template-columns: repeat(2, minmax(0, 1fr));
}
@media (min-width: 720px) {
  .sm-grid { gap: 20px; grid-template-columns: repeat(auto-fill, minmax(236px, 1fr)); }
}

.sm-card {
  background: var(--blanco); border-radius: 14px; overflow: hidden;
  display: flex; flex-direction: column;
  box-shadow: 0 0 0 1px var(--linea);
  transition: box-shadow .18s;
}
.sm-card--sel { box-shadow: 0 0 0 2.5px var(--hoja); }
.sm-card-media {
  position: relative; aspect-ratio: 1 / 1; background: var(--hoja-claro);
  display: flex; align-items: center; justify-content: center;
}
.sm-card-img { width: 100%; height: 100%; object-fit: cover; display: block; }
.sm-card-img--default { width: 42%; height: 42%; object-fit: contain; opacity: .85; }
.sm-chip {
  position: absolute; top: 10px; left: 10px; max-width: calc(100% - 20px);
  background: rgba(255,255,255,.94); color: var(--hoja-oscuro);
  font-size: 12px; font-weight: 700; padding: 4px 10px; border-radius: 999px;
  white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
}
.sm-tag {
  position: absolute; right: 0; bottom: 12px;
  background: var(--etiqueta); color: var(--tinta);
  font-family: var(--display); font-weight: 800; font-size: clamp(17px, 4.6vw, 22px);
  letter-spacing: -0.01em; padding: 5px 12px 5px 20px;
  clip-path: polygon(12px 0, 100% 0, 100% 100%, 12px 100%, 0 50%);
}
.sm-card-body { padding: 12px 12px 14px; display: flex; flex-direction: column; gap: 6px; flex: 1; }
@media (min-width: 720px) { .sm-card-body { padding: 14px 16px 16px; } }
.sm-card-name { font-family: var(--display); font-weight: 700; font-size: 17px; line-height: 1.2; margin: 0; }
.sm-card-desc {
  margin: 0; color: var(--apagado); font-size: 14px;
  display: -webkit-box; -webkit-line-clamp: 3; -webkit-box-orient: vertical; overflow: hidden;
}
.sm-actions { margin-top: auto; padding-top: 8px; display: flex; flex-direction: column; gap: 4px; }

/* Botón "Agregar": verde, angosto y a la derecha, con el carrito dibujado en líneas blancas */
.sm-add {
  align-self: flex-end;
  display: inline-flex; align-items: center; justify-content: center; gap: 4px;
  height: 40px; min-width: 96px; padding: 0 12px;
  border: 0; border-radius: 8px; cursor: pointer;
  background: var(--hoja); color: #fff; font-weight: 700; font-size: 15px; line-height: 1;
  transition: background .15s, transform .1s;
}
.sm-add svg { width: 26px; height: 26px; flex: none; }
.sm-add:hover { background: var(--hoja-oscuro); }
.sm-add:active { transform: scale(.98); }

.sm-qty {
  display: flex; align-items: center; justify-content: space-between; gap: 4px;
  background: var(--hoja-claro); border-radius: 10px; padding: 4px;
}
.sm-qty-btn {
  width: 40px; height: 40px; flex: none; border: 0; border-radius: 8px;
  font-size: 22px; font-weight: 700; line-height: 1; cursor: pointer; color: #fff;
}
.sm-qty-btn--menos { background: var(--hoja-oscuro); }
.sm-qty-btn--mas { background: var(--hoja); }
.sm-qty-btn:active { transform: scale(.94); }
.sm-qty-info { text-align: center; line-height: 1.2; min-width: 0; }
.sm-qty-count { font-size: 13px; font-weight: 700; color: var(--hoja-oscuro); }
.sm-qty-sub { font-size: 14px; font-weight: 800; color: var(--tinta); }

.sm-link {
  background: none; border: 0; padding: 8px 0 0; color: var(--hoja); cursor: pointer;
  font-size: 14px; font-weight: 600; text-decoration: underline; text-underline-offset: 3px;
}

.sm-empty { text-align: center; padding: 56px 16px; color: var(--apagado); }
.sm-empty strong { display: block; font-family: var(--display); font-size: 22px; color: var(--tinta); margin-top: 8px; }

.sm-clave { background: var(--blanco); border-radius: 14px; padding: 16px; margin: 16px 0; box-shadow: 0 0 0 1px var(--linea); display: flex; flex-direction: column; gap: 10px; }
.sm-clave label { font-weight: 700; }

/* ---------- Opiniones (Opi) ---------- */
.sm-opi { max-width: 640px; margin: 0 auto; padding: 18px 16px 0; }
.sm-opi-head { margin-bottom: 14px; }
.sm-opi-head h2 { font-family: var(--display); font-weight: 800; font-size: 30px; letter-spacing: -0.02em; margin: 0; color: var(--hoja-oscuro); }
.sm-opi-head p { margin: 2px 0 0; color: var(--apagado); font-size: 14px; }
.sm-form { background: var(--blanco); border-radius: 14px; padding: 16px; margin-bottom: 18px; box-shadow: 0 0 0 1px var(--linea); display: flex; flex-direction: column; gap: 10px; }
.sm-textarea { padding: 12px 14px; resize: vertical; min-height: 92px; }
.sm-opinion {
  background: var(--blanco); border-radius: 14px; padding: 14px 16px; margin-bottom: 10px;
  box-shadow: 0 0 0 1px var(--linea); border-left: 5px solid var(--etiqueta);
}
.sm-opinion-text { font-size: 16px; margin: 0 0 10px; }
.sm-opinion-meta { display: flex; align-items: center; justify-content: space-between; gap: 10px; flex-wrap: wrap; }
.sm-rating { background: var(--etiqueta); color: var(--tinta); font-family: var(--display); font-weight: 800; font-size: 14px; padding: 3px 12px; border-radius: 999px; }
.sm-fecha { color: var(--apagado); font-size: 13px; }
.sm-opi-empty { color: var(--apagado); font-style: italic; text-align: center; padding: 20px 0; }

/* ---------- Carrito flotante ---------- */
.sm-cart {
  position: fixed; left: 50%; transform: translateX(-50%); z-index: 999;
  bottom: calc(12px + env(safe-area-inset-bottom));
  width: calc(100% - 24px); max-width: 720px;
  background: var(--hoja-oscuro); color: #fff;
  border-radius: 18px; padding: 6px;
  display: flex; align-items: center; justify-content: space-between; gap: 12px;
  box-shadow: 0 18px 40px -10px rgba(0,0,0,.45);
  animation: sm-subir .3s cubic-bezier(.2,.8,.2,1) both;
}
@keyframes sm-subir {
  from { opacity: 0; transform: translate(-50%, 20px); }
  to   { opacity: 1; transform: translate(-50%, 0); }
}
.sm-cart-count { color: #b9dcc7; font-size: 13px; font-weight: 600; }
.sm-cart-total { font-family: var(--display); font-weight: 800; font-size: 24px; color: var(--etiqueta); line-height: 1.1; }
.sm-cart-btns { display: flex; gap: 8px; }
.sm-cart-order {
  background: var(--wa); color: #06361a; border: 0; border-radius: 12px;
  padding: 12px 18px; font-weight: 800; font-size: 15px; cursor: pointer; transition: filter .15s;
}
.sm-cart-order:hover { filter: brightness(1.08); }
.sm-cart-clear {
  background: rgba(255,255,255,.12); color: #fff; border: 0; border-radius: 12px;
  padding: 12px 14px; font-weight: 600; font-size: 14px; cursor: pointer; transition: background .15s;
}
.sm-cart-clear:hover { background: rgba(232,68,46,.9); }
@media (max-width: 380px) {
  .sm-cart { padding: 6px; }
  .sm-cart-order { padding: 12px 12px; }
  .sm-cart-clear { padding: 12px 10px; }
}

.sm-cart-view {
  background: #ffd43b;
  border: 0;
  border-radius: 14px;
  padding: 14px 18px;
  text-align: left;
  color: #093b22;
  cursor: pointer;
  display: flex;
  flex-direction: row;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  font-family: var(--display); font-weight: 800; font-size: 20px; line-height: 1.1;
  min-width: 0;
  flex: 1;
  transition: background .15s;
}

.sm-cart-ver { color: var(--tomate-oscuro); }
.sm-line-falta { font-size: 12.5px; font-weight: 700; color: var(--tomate-oscuro); margin-top: 2px; }
.sm-line-antes { display: block; font-size: 12px; font-weight: 600; color: var(--apagado); text-align: right; }
.sm-cart-izq { display: inline-flex; align-items: center; gap: 6px; white-space: nowrap; color: #093b22; }
.sm-cart-izq svg { width: 26px; height: 26px; flex: none; color: #093b22; }
.sm-cart-cant { background: #093b22; color: #ffd43b; border-radius: 999px; min-width: 22px; height: 22px; padding: 0 6px; font-size: 14px; display: inline-flex; align-items: center; justify-content: center; }
.sm-cart-accion { white-space: nowrap; color: #093b22; }
@media (max-width: 380px) { .sm-cart-view { font-size: 17px; padding: 14px 12px; } .sm-cart-izq svg { width: 22px; height: 22px; } }
.sm-tyc-inicio { text-align: center; font-size: 13px; margin: 10px 0 0; }
.sm-tyc-inicio .sm-tyc-enlace { background: none; border: 0; padding: 0; color: var(--hoja); text-decoration: underline; font: inherit; cursor: pointer; }

.sm-cart-view:hover {
  background: #ffe477;
}

.sm-cart-count {
  color: #093b22;
  font-size: 17px;
  font-weight: 800;
}

.sm-cart-total {
  font-family: var(--display);
  font-weight: 800;
  font-size: 25px;
  color: #093b22;
  line-height: 1.2;
}

/* ---------- Aviso: el pago se hace en el comercio ---------- */
.sm-pago-aviso {
  display: flex; align-items: flex-start; gap: 8px;
  background: var(--hoja-claro); color: var(--hoja-oscuro);
  border-radius: 10px; padding: 10px 12px;
  margin: 0 0 12px; font-size: 13px; font-weight: 600; line-height: 1.4;
}
.sm-pago-aviso--suelto { margin: 16px 0 0; }
.sm-wa-aviso {
  display: flex; align-items: flex-start; gap: 8px;
  background: #e7f9ee; color: #06361a; border: 1.5px solid var(--wa);
  border-radius: 10px; padding: 10px 12px;
  margin: 0 0 12px; font-size: 14px; font-weight: 600; line-height: 1.4;
}
.sm-pedido-error {
  background: #fdecea; color: var(--tomate-oscuro); border: 1.5px solid var(--tomate);
  border-radius: 10px; padding: 10px 12px; margin: 0 0 12px;
  font-size: 14px; font-weight: 700; line-height: 1.4;
}

/* ---------- Aviso al cambiar de comercio ---------- */
.sm-aviso-texto { margin: 0; padding: 0 20px 6px; line-height: 1.45; color: var(--tinta); }
.sm-aviso-texto strong { color: var(--hoja-oscuro); }
.sm-aviso-btns { padding: 14px 20px 18px; }

/* ---------- Detalle del carrito ---------- */
.sm-sheet-overlay {
  position: fixed; inset: 0; z-index: 1000;
  background: rgba(9,30,19,.55);
  display: flex; align-items: flex-end; justify-content: center;
  animation: sm-fundido .2s ease both;
}
@keyframes sm-fundido { from { opacity: 0; } to { opacity: 1; } }
.sm-sheet {
  width: 100%; max-width: 560px; max-height: 88vh;
  background: var(--blanco); border-radius: 22px 22px 0 0;
  display: flex; flex-direction: column;
  padding-bottom: env(safe-area-inset-bottom);
  animation: sm-hoja .28s cubic-bezier(.2,.8,.2,1) both;
}
@keyframes sm-hoja { from { transform: translateY(40px); opacity: 0; } to { transform: none; opacity: 1; } }
@media (min-width: 720px) {
  .sm-sheet-overlay { align-items: center; }
  .sm-sheet { border-radius: 22px; max-height: 80vh; }
}
.sm-sheet-head { display: flex; align-items: center; justify-content: space-between; padding: 18px 20px 10px; }
.sm-sheet-title { font-family: var(--display); font-weight: 800; font-size: 26px; letter-spacing: -0.02em; margin: 0; color: var(--hoja-oscuro); }
.sm-sheet-close {
  width: 38px; height: 38px; border: 0; border-radius: 50%; cursor: pointer;
  background: var(--papel); color: var(--tinta); font-size: 16px;
}
.sm-sheet-close:hover { background: var(--hoja-claro); }
.sm-sheet-list { list-style: none; margin: 0; padding: 0 20px; overflow-y: auto; flex: 1; }
.sm-line {
  display: flex; align-items: center; justify-content: space-between; gap: 12px;
  padding: 14px 0; border-bottom: 1px solid var(--linea);
}
.sm-line:last-child { border-bottom: 0; }
.sm-line-info { min-width: 0; }
.sm-line-name { font-family: var(--display); font-weight: 700; font-size: 17px; line-height: 1.2; }
.sm-line-meta { color: var(--apagado); font-size: 13px; margin-top: 2px; }
.sm-line-side { display: flex; flex-direction: column; align-items: flex-end; gap: 6px; flex: none; }
.sm-line-sub { font-family: var(--display); font-weight: 800; font-size: 16px; }
.sm-qty--chico .sm-qty-btn { width: 32px; height: 32px; font-size: 18px; }
.sm-qty-num { min-width: 30px; text-align: center; font-weight: 800; font-size: 15px; }
.sm-qty-row { display: flex; align-items: center; gap: 10px; }
.sm-qty-badge {
  font-family: var(--display); font-weight: 800; font-size: 18px;
  color: var(--hoja-oscuro); white-space: nowrap; min-width: 36px; text-align: right;
}
.sm-qty-badge small { font-size: 13px; font-weight: 700; color: var(--apagado); margin-left: 2px; }
.sm-sheet-foot { padding: 14px 20px 18px; border-top: 1px solid var(--linea); background: var(--papel); border-radius: 0 0 22px 22px; }
.sm-sheet-total { display: flex; align-items: baseline; justify-content: space-between; margin-bottom: 12px; font-weight: 600; color: var(--apagado); }
.sm-sheet-total strong { font-family: var(--display); font-weight: 800; font-size: 28px; color: var(--tinta); }
.sm-sheet-btns { display: flex; gap: 8px; }
.sm-sheet-btns .sm-cart-order { flex: 1; padding: 14px 18px; }
.sm-sheet-clear {
  background: #fff; color: var(--tomate-oscuro); border: 1.5px solid var(--tomate);
  border-radius: 12px; padding: 12px 16px; font-weight: 700; font-size: 14px; cursor: pointer;
}
.sm-sheet-clear:hover { background: var(--tomate); color: #fff; }

/* ---------- Promociones (Promos.jsx) ---------- */
.sm-promos { max-width: 1120px; margin: 26px auto 0; padding: 0 0 4px; }
.sm-promos-head { display: flex; align-items: baseline; gap: 10px; padding: 0 16px; margin-bottom: 10px; }
.sm-promos-title {
  font-family: var(--display); font-weight: 800; font-size: clamp(22px, 5vw, 30px);
  letter-spacing: -0.02em; margin: 0; color: var(--hoja-oscuro);
}
.sm-promos-sub { color: var(--apagado); font-weight: 600; font-size: 14px; }
.sm-promos-carril {
  display: flex; gap: 14px; overflow-x: auto; padding: 4px 16px 14px;
  scroll-snap-type: x mandatory; scroll-padding: 0 16px;
  -webkit-overflow-scrolling: touch; scrollbar-width: none;
}
.sm-promos-carril::-webkit-scrollbar { display: none; }
.sm-promo {
  position: relative; flex: 0 0 86%; max-width: 420px; aspect-ratio: 4 / 3;
  border-radius: 20px; overflow: hidden; scroll-snap-align: start;
  background: var(--hoja-oscuro); color: #fff; border: 0; padding: 0; text-align: left;
  box-shadow: 0 14px 30px -16px rgba(9,59,34,.55);
  font: inherit;
}
@media (min-width: 720px) { .sm-promo { flex-basis: 360px; } }
.sm-promo--btn { cursor: pointer; transition: transform .18s; }
.sm-promo--btn:hover { transform: translateY(-3px); }
.sm-promo-img, .sm-promo-fondo { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; display: block; }
.sm-promo-velo {
  position: absolute; inset: 0;
  background: linear-gradient(180deg, rgba(0,0,0,0) 30%, rgba(0,0,0,.25) 55%, rgba(0,0,0,.78) 100%);
}
.sm-promo-comercio {
  position: absolute; top: 12px; left: 12px; max-width: calc(100% - 24px);
  background: rgba(255,255,255,.94); color: var(--hoja-oscuro);
  font-size: 12px; font-weight: 800; padding: 5px 11px; border-radius: 999px;
  white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
}
.sm-promo-hasta {
  position: absolute; top: 12px; right: 0;
  background: var(--etiqueta); color: var(--tinta);
  font-family: var(--display); font-weight: 800; font-size: 13px;
  padding: 5px 12px 5px 18px;
  clip-path: polygon(10px 0, 100% 0, 100% 100%, 10px 100%, 0 50%);
}
.sm-promo-comercio + .sm-promo-hasta { top: 46px; }
.sm-promo-cuerpo {
  position: absolute; left: 0; right: 0; bottom: 0; padding: 16px 18px 18px;
  display: flex; flex-direction: column; gap: 4px;
}
.sm-promo-titulo {
  font-family: var(--display); font-weight: 800; font-size: clamp(22px, 6vw, 28px);
  line-height: 1.08; letter-spacing: -0.02em; text-shadow: 0 2px 10px rgba(0,0,0,.35);
}
.sm-promo-texto {
  font-size: 15px; line-height: 1.35; opacity: .95;
  display: -webkit-box; -webkit-line-clamp: 3; -webkit-box-orient: vertical; overflow: hidden;
}
.sm-promo-cta {
  align-self: flex-start; margin-top: 6px;
  background: var(--tomate); color: #fff; font-weight: 800; font-size: 14px;
  padding: 7px 14px; border-radius: 999px;
}
/* Franja con enlace a las promociones (debajo del buscador) */
.sm-promos { padding: 0 16px; max-width: 660px; }
.sm-promo-enlace {
  position: relative; display: flex; align-items: flex-end; justify-content: space-between; gap: 12px;
  width: 100%; min-height: 150px; padding: 18px; border: 0; border-radius: 20px; overflow: hidden;
  cursor: pointer; text-align: left; color: #fff; font: inherit;
  background: var(--hoja-oscuro); box-shadow: 0 14px 30px -16px rgba(9,59,34,.55);
  transition: transform .18s;
}
.sm-promo-enlace:hover { transform: translateY(-2px); }
.sm-promo-enlace-cuerpo { position: relative; display: flex; flex-direction: column; gap: 4px; min-width: 0; }
.sm-promo-enlace-titulo {
  font-family: var(--display); font-weight: 800; font-size: clamp(24px, 6vw, 30px);
  letter-spacing: -0.02em; line-height: 1.05; text-shadow: 0 2px 10px rgba(0,0,0,.35);
}
.sm-promo-enlace-sub { font-size: 15px; font-weight: 600; opacity: .95; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.sm-promo-enlace .sm-promo-cta { position: relative; flex: none; margin: 0; align-self: flex-end; }

/* Página de promociones (lista) y botón junto al nombre del comercio */
.sm-promos-lista {
  max-width: 1120px; margin: 0 auto; padding: 14px 16px 0;
  display: grid; gap: 14px; grid-template-columns: 1fr;
}
@media (min-width: 720px) { .sm-promos-lista { grid-template-columns: repeat(auto-fill, minmax(340px, 1fr)); } }
.sm-promo--lista { flex: none; width: 100%; max-width: none; }
.sm-promo-boton { background: var(--tomate); color: #fff; border-color: var(--tomate); }
.sm-promo-boton:hover { background: var(--tomate-oscuro); border-color: var(--tomate-oscuro); color: #fff; }
.sm-comercio-btns { flex: 0 1 auto; flex-wrap: wrap; justify-content: flex-end; }
@media (max-width: 560px) {
  .sm-comercio-btns { flex: 1 1 100%; justify-content: flex-start; flex-wrap: nowrap; }
  /* Opiniones y Cambiar de Comercio, uno al lado del otro */
  .sm-comercio-btns .sm-comercio-cambiar { flex: 1 1 0; padding: 8px 10px; white-space: nowrap; text-align: center; }
}

.sm-pie { text-align: center; color: var(--apagado); font-size: 13px; padding: 22px 16px 0; }
.sm-pie strong { color: var(--hoja); }

@media (prefers-reduced-motion: reduce) {
  * { animation: none !important; transition: none !important; }
}
`;

// 5492215929729 -> "221 592-9729" ; 5491145678901 -> "11 4567-8901"
const formatoWhatsapp = (numero) => {
  const d = String(numero || "").replace(/\D/g, "");
  const resto = d.startsWith("549") ? d.slice(3) : d;
  if (resto.length !== 10) return numero;
  if (resto.startsWith("11")) return `11 ${resto.slice(2, 6)}-${resto.slice(6)}`;
  return `${resto.slice(0, 3)} ${resto.slice(3, 6)}-${resto.slice(6)}`;
};

// El comercio elegido y el carrito se guardan en el navegador: en el celular WhatsApp se abre
// en la misma pestaña y, al volver, la página puede recargarse y perder el carrito.
const CLAVE_GUARDADO = "sm_tienda_v1";
const VIGENCIA_GUARDADO_MS = 12 * 60 * 60 * 1000; // 12 horas

const leerGuardado = () => {
  try {
    const datos = JSON.parse(localStorage.getItem(CLAVE_GUARDADO) || "null");
    if (!datos || !datos.guardado || Date.now() - datos.guardado > VIGENCIA_GUARDADO_MS) return null;
    return datos;
  } catch (e) {
    return null;
  }
};

const escribirGuardado = (datos) => {
  try {
    localStorage.setItem(CLAVE_GUARDADO, JSON.stringify({ ...datos, guardado: Date.now() }));
  } catch (e) { /* sin almacenamiento disponible: se sigue sin guardar */ }
};

// Celular o tablet: se reconoce por el navegador y, por las dudas, también por la pantalla táctil
// (con "Versión para computadoras" activada, el navegador del celular se presenta como si fuera una PC).
// "¿Cómo comprar?" se muestra solo en la primera visita desde cada navegador
const CLAVE_COMO_COMPRAR = "sm_como_comprar_visto";
const comoComprarYaVisto = () => {
  try { return localStorage.getItem(CLAVE_COMO_COMPRAR) === "1"; } catch (e) { return false; }
};

const esCelular = () => {
  try {
    if (/Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent || "")) return true;
    if (navigator.userAgentData && navigator.userAgentData.mobile) return true;
    const tactil = (navigator.maxTouchPoints || 0) > 0 &&
      window.matchMedia && window.matchMedia("(pointer: coarse)").matches;
    return Boolean(tactil);
  } catch (e) {
    return false;
  }
};

// Link propio de cada comercio: puertostore.com/<slug> (ej. puertostore.com/hornoparcero)
const slugDeLaDireccion = () => {
  try {
    const s = decodeURIComponent(window.location.pathname || "/").replace(/^\/+|\/+$/g, "").toLowerCase();
    return /^[a-z0-9-]{2,60}$/.test(s) ? s : "";
  } catch (e) {
    return "";
  }
};

// "Salir" puede caer en otra página de Puerto Store de la misma pestaña (si antes se entró varias
// veces). Se deja una marca por unos segundos para que esa página siga saliendo sola.
const CLAVE_SALIENDO = "sm_saliendo";
const saliendoReciente = () => {
  try {
    const t = Number(sessionStorage.getItem(CLAVE_SALIENDO) || 0);
    return t > 0 && Date.now() - t < 4000;
  } catch (e) {
    return false;
  }
};
const marcarSaliendo = (si) => {
  try {
    if (si) sessionStorage.setItem(CLAVE_SALIENDO, String(Date.now()));
    else sessionStorage.removeItem(CLAVE_SALIENDO);
  } catch (e) { /* sin almacenamiento */ }
};

export default class App extends React.Component {
  constructor(props) {
    super(props);
    const guardado = leerGuardado();
    this.slugInicial = slugDeLaDireccion();
    const estado = {
      comercio: null, value: "", otrabusqueda: false,
      acceptedTerms: true, showTermsModal: false, mostrarTerminos: false, mostrarOpi: false, mostrarPromos: false,
      trabajadorId: null, carrito: {}, mostrarCarrito: false,
      pedidoPendiente: false, mostrarAvisoCambio: false, enviandoPedido: false,
      errorPedido: "",
      filtroProducto: "",
      resultadosBusqueda: null, // { texto, productos }: pantalla de resultados de una búsqueda escrita
      mostrarComoComprar: !comoComprarYaVisto(),
      volverAlSeguir: false, // al elegir "Seguir", volver a la pantalla anterior
      mostrarSalir: false,   // aviso "¿Querés salir de Puerto Store?"
      salirFallo: false,     // el navegador no dejó salir solo: se pide cerrar la pestaña
      promosComercio: {},    // promociones vigentes del comercio, por producto
      cargandoLink: false,   // se entró por el link de un comercio y se lo está buscando
      modoExclusivo: false,  // se entró por el link de un comercio con "link exclusivo": no se ven otros comercios
    };
    // Solo se recupera si había productos en el carrito; si no, la tienda arranca eligiendo comercio
    const carritoGuardado = guardado && guardado.carrito && typeof guardado.carrito === "object" ? guardado.carrito : {};
    // Si se entró por el link de OTRO comercio, manda el link (no se recupera lo guardado)
    const guardadoEsOtro = this.slugInicial && (!guardado || !guardado.comercio ||
      String(guardado.comercio.slug || "").toLowerCase() !== this.slugInicial);
    if (!guardadoEsOtro && guardado && guardado.comercio && Object.keys(carritoGuardado).length > 0) {
      estado.comercio = guardado.comercio;
      estado.carrito = carritoGuardado;
      estado.pedidoPendiente = Boolean(guardado.pedidoPendiente);
      if (this.slugInicial) estado.modoExclusivo = Boolean(guardado.comercio.exclusivo);
    }
    // Se entró por un link y no se recuperó ese comercio: se lo busca en el servidor
    if (this.slugInicial && !estado.comercio) estado.cargandoLink = true;
    estado.cerrando = saliendoReciente(); // se llegó acá saliendo: no se muestra la tienda
    this.state = estado;
  }

  getWebDeviceId = () => {
    let id = localStorage.getItem("web_device_id");
    if (!id) {
      id = "WEB-" + Math.random().toString(36).substring(2, 12).toUpperCase();
      localStorage.setItem("web_device_id", id);
    }
    return id;
  };

  // Promociones vigentes del comercio elegido, por producto: la promo se aplica sola al producto,
  // se agregue desde el buscador, un rubro o la página de promociones (el servidor hace lo mismo).
  cargarPromosComercio = async (comercio) => {
    if (!comercio) { this.setState({ promosComercio: {} }); return; }
    try {
      const res = await fetch(`${API_URL}/promociones/?comercio_id=${comercio.id}`);
      const datos = await res.json();
      if (!this.state.comercio || this.state.comercio.id !== comercio.id) return;
      const mapa = {};
      (datos.promociones || []).forEach((p) => {
        if (p.trabajador_id && !mapa[p.trabajador_id]) mapa[p.trabajador_id] = p; // la más nueva primero
      });
      this.setState({ promosComercio: mapa });
    } catch (e) { /* sin conexión: se cobra a precio normal y el servidor corrige */ }
  };

  promoDe = (p) => (p.esPromo ? p.promo : (this.state.promosComercio || {})[p.idt]) || null;

  // Subtotal de una línea del carrito: con promo, su regla (3x2, 2.ª unidad, combo...).
  // Si con esa cantidad la promo todavía no rinde (ej. 1 unidad en un 3x2), va a precio normal.
  subtotalItem = (p) => {
    const normal = p.precio * p.cantidad;
    const promo = this.promoDe(p);
    if (!promo) return normal;
    return Math.min(normal, totalPromo(p.precio, p.cantidad, promo));
  };

  // "Agregar" desde una promoción: suma una unidad del producto (misma línea que desde el buscador)
  agregarPromo = (promo) =>
    this.agregarUnidadCarrito({
      uid: `${promo.trabajador_id}`, idt: promo.trabajador_id, nombre: promo.producto, penales: "",
      precio: promo.precio_base, servicio: promo.rubro,
    });

  quitarPromo = (promo) => this.quitarUnidadCarrito({ keyGlobal: `${promo.rubro}_${promo.trabajador_id}` });

  agregarUnidadCarrito = (item) => {
    this.setState((prev) => {
      const nuevoCarrito = { ...prev.carrito };
      const key = item.keyGlobal || `${item.servicio}_${item.uid}`;
      const precio = parseFloat(String(item.precio).replace(/[^0-9.-]+/g, "")) || 0;
      if (nuevoCarrito[key]) {
        nuevoCarrito[key] = { ...nuevoCarrito[key], cantidad: nuevoCarrito[key].cantidad + 1 };
      } else {
        nuevoCarrito[key] = {
          keyGlobal: key, uid: item.uid, idt: item.idt, nombre: item.nombre,
          penales: item.penales, servicio: item.servicio, whatsapp: item.whatsapp,
          token: item.token, precio, cantidad: 1,
        };
      }
      return { carrito: nuevoCarrito };
    });
  };

  quitarUnidadCarrito = (item) => {
    this.setState((prev) => {
      const nuevoCarrito = { ...prev.carrito };
      const key = item.keyGlobal || `${item.servicio}_${item.uid}`;
      if (!nuevoCarrito[key]) return null;
      if (nuevoCarrito[key].cantidad > 1) {
        nuevoCarrito[key] = { ...nuevoCarrito[key], cantidad: nuevoCarrito[key].cantidad - 1 };
      } else {
        delete nuevoCarrito[key];
      }
      if (Object.keys(nuevoCarrito).length === 0) {
        return { carrito: nuevoCarrito, mostrarCarrito: false, pedidoPendiente: false };
      }
      return { carrito: nuevoCarrito };
    });
  };

  vaciarCarrito = () => this.setState({ carrito: {}, mostrarCarrito: false, pedidoPendiente: false, errorPedido: "" });

  // ---- Cambio de comercio con aviso de pedido pendiente ----
  solicitarCambioComercio = () => {
    const hayPedido =
      this.state.pedidoPendiente && Object.keys(this.state.carrito).length > 0;
    if (hayPedido) {
      this.setState({ mostrarAvisoCambio: true });
    } else {
      // Sin pedido pendiente: se cambia de comercio y el carrito se vacía,
      // porque los productos y precios son propios de cada comercio.
      this.setState({
        comercio: null, value: "", mostrarPromos: false,
        carrito: {}, pedidoPendiente: false, mostrarCarrito: false,
      });
    }
  };

  confirmarCambioComercio = () =>
    this.setState({
      comercio: null, value: "", mostrarPromos: false,
      carrito: {}, pedidoPendiente: false,
      mostrarCarrito: false, mostrarAvisoCambio: false,
    });

  cancelarCambioComercio = () => this.setState({ mostrarAvisoCambio: false });

  // ---- Botón / gesto "atrás" del celular ----
  // Se agrega una entrada extra al historial: así "atrás" no saca de la tienda, sino que vuelve
  // a la pantalla anterior dentro de ella. En la pantalla de inicio se pregunta antes de salir.
  selectorRef = React.createRef(); // buscador del comercio (SelectorOficios)

  // Chrome (y otros) ignoran las entradas de historial que una página agrega sin que el cliente
  // haya tocado la pantalla. Por eso las entradas de reserva se agregan de a una, en cada toque,
  // hasta tener 3: así el cliente puede ir "atrás" varias veces seguidas sin salir de la tienda.
  idxAtras = 0;

  reponerAtras = () => {
    if (this.saliendo || window.location.hash === "#propietario") return;
    if (this.idxAtras >= 3) return;
    try {
      this.idxAtras += 1;
      window.history.pushState({ smIdx: this.idxAtras }, "", window.location.href);
    } catch (e) { /* sin historial */ }
  };

  alVolverAtras = (e) => {
    if (this.saliendo || window.location.hash === "#propietario") return;
    this.idxAtras = e && e.state && typeof e.state.smIdx === "number" ? e.state.smIdx : 0;
    if (this.state.mostrarSalir) return this.setState({ mostrarSalir: false, salirFallo: false });
    if (this.idxAtras === 0) {
      // No quedan reservas: el próximo "atrás" saldría de la tienda sin avisar.
      // Por eso se pregunta ahora; si el cliente elige seguir, recién ahí se vuelve a la pantalla anterior.
      return this.setState({ mostrarSalir: true, salirFallo: false, volverAlSeguir: this.pasoAtras(false) });
    }
    if (!this.pasoAtras(true)) this.setState({ mostrarSalir: true, salirFallo: false, volverAlSeguir: false });
  };

  // Un paso "atrás" dentro de la tienda. Con ejecutar=false solo dice si hay un paso posible.
  pasoAtras = (ejecutar) => {
    const s = this.state;
    // Link exclusivo: desde el inicio del comercio no se vuelve a la lista de comercios (se ofrece salir)
    const sel = this.selectorRef.current;
    const inicioExclusivo = s.modoExclusivo && !!s.comercio && !(sel && sel.tieneAtras && sel.tieneAtras());
    const hay = s.mostrarTerminos || s.mostrarCarrito || s.mostrarAvisoCambio || s.mostrarPromos || s.mostrarOpi ||
      !!s.resultadosBusqueda || !!s.value || (!!s.comercio && !inicioExclusivo);
    if (!ejecutar || !hay) return hay;
    this.ejecutarPasoAtras();
    return true;
  };

  ejecutarPasoAtras = () => {
    const s = this.state;
    if (s.mostrarTerminos) return this.setState({ mostrarTerminos: false });
    if (s.mostrarCarrito) return this.setState({ mostrarCarrito: false });
    if (s.mostrarAvisoCambio) return this.setState({ mostrarAvisoCambio: false });
    if (s.mostrarPromos) return this.setState({ mostrarPromos: false });
    if (s.mostrarOpi) return this.setState({ mostrarOpi: false });
    if (s.resultadosBusqueda) return this.setState({ resultadosBusqueda: null });
    if (s.value) return this.setState({ value: "", filtroProducto: "", otrabusqueda: true });
    // En el buscador del comercio: "atrás" borra la búsqueda escrita o cierra la lista de rubros
    if (s.comercio && this.selectorRef.current && this.selectorRef.current.manejarAtras()) return;
    if (s.comercio && s.modoExclusivo) return; // link exclusivo: no se vuelve a la lista de comercios
    if (s.comercio) {
      // Volver a la lista de comercios vacía el carrito: si tiene productos, se avisa antes
      if (Object.keys(s.carrito).length > 0) return this.setState({ mostrarAvisoCambio: true });
      return this.setState({ comercio: null, value: "", mostrarPromos: false });
    }
  };

  salirDeLaTienda = () => {
    this.saliendo = true;
    marcarSaliendo(true);
    window.removeEventListener("popstate", this.alVolverAtras);
    // Se saltean las entradas de reserva y la de la tienda: se vuelve a la página anterior
    try { window.history.go(-(this.idxAtras + 1)); } catch (e) { /* sin historial */ }
    // Si no había una página anterior (por ejemplo, se abrió desde un link de WhatsApp), se intenta cerrar
    setTimeout(() => {
      if (document.visibilityState === "hidden") return;
      try { window.close(); } catch (e) { /* el navegador no lo permite */ }
      setTimeout(() => {
        if (document.visibilityState === "hidden") return;
        // La tienda es la primera página de la pestaña: el navegador no deja cerrarla.
        // Se sale yendo a Google (la página de la tienda se reemplaza, no queda para "atrás").
        this.irAGoogle();
      }, 300);
    }, 600);
  };

  avisarAntesDeCerrar = (e) => {
    // Al cerrar o recargar la pestaña con productos en el carrito, el navegador pregunta antes
    if (this.saliendo || Object.keys(this.state.carrito).length === 0) return;
    e.preventDefault();
    e.returnValue = "";
  };

  renderAvisoSalir = () => {
    if (!this.state.mostrarSalir) return null;
    const { cantidad } = this.obtenerResumenCarrito();
    const quedarse = () => {
      const volver = this.state.volverAlSeguir && !this.state.salirFallo;
      if (this.state.salirFallo) {
        // Decidió quedarse: se vuelve a proteger el botón atrás
        marcarSaliendo(false);
        this.saliendo = false;
        window.removeEventListener("popstate", this.alVolverAtras);
        window.addEventListener("popstate", this.alVolverAtras);
      }
      this.setState({ mostrarSalir: false, salirFallo: false, volverAlSeguir: false }, () => {
        if (volver) this.ejecutarPasoAtras();
      });
    };
    return (
      <div className="sm-sheet-overlay" onClick={quedarse}>
        <div className="sm-sheet" role="alertdialog" aria-modal="true" aria-label="Salir de Puerto Store" onClick={(e) => e.stopPropagation()}>
          <div className="sm-sheet-head">
            <h2 className="sm-sheet-title">{this.state.salirFallo ? "Último paso para salir" : "¿Salir de Puerto Store?"}</h2>
            <button className="sm-sheet-close" onClick={quedarse} aria-label="Cerrar">✕</button>
          </div>
          <p className="sm-aviso-texto">
            {this.state.salirFallo
              ? "Tocá una vez más el botón atrás del celular (◁ o el gesto de volver) y salís."
              : cantidad > 0
                ? `Tenés ${cantidad} ${cantidad === 1 ? "producto" : "productos"} en el carrito. Si salís, queda guardado unas horas por si volvés.`
                : "Si salís, vas a dejar la tienda."}
          </p>
          <div className="sm-aviso-btns">
            <div className="sm-sheet-btns">
              <button className="sm-cart-order" onClick={quedarse}>Seguir en Puerto Store</button>
              {!this.state.salirFallo && (
                <button className="sm-sheet-clear" onClick={this.salirDeLaTienda}>Salir</button>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  };

  renderAvisoCambioComercio = () => {
    if (!this.state.mostrarAvisoCambio) return null;
    return (
      <div className="sm-sheet-overlay" onClick={this.cancelarCambioComercio}>
        <div
          className="sm-sheet"
          role="alertdialog"
          aria-modal="true"
          aria-label="Pedido pendiente"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="sm-sheet-head">
            <h2 className="sm-sheet-title">Pedido pendiente</h2>
            <button className="sm-sheet-close" onClick={this.cancelarCambioComercio} aria-label="Cerrar">✕</button>
          </div>
          <p className="sm-aviso-texto">
            Tenés un pedido pendiente en <strong>{this.state.comercio?.nombre}</strong>.
            Si cambiás de comercio, ese pedido se va a borrar. ¿Querés continuar?
          </p>
          <div className="sm-aviso-btns">
            <div className="sm-sheet-btns">
              <button className="sm-cart-order" onClick={this.cancelarCambioComercio}>
                Quedarme en {this.state.comercio?.nombre}
              </button>
              <button className="sm-sheet-clear" onClick={this.confirmarCambioComercio}>
                Cambiar
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  };

  obtenerResumenCarrito = () => {
    const items = Object.values(this.state.carrito);
    const cantidad = items.reduce((acc, p) => acc + p.cantidad, 0);
    const total = Math.round(items.reduce((acc, p) => acc + this.subtotalItem(p), 0) * 100) / 100;
    return { cantidad, total, items };
  };

  // Dirección y WhatsApp del comercio elegido (debajo de su nombre)
  renderDatosComercio = () => {
    const c = this.state.comercio;
    if (!c) return null;
    const direccion = [c.direccion, c.localidad].filter(Boolean).join(", ");
    const wa = c.whatsapp || "";
    const horario = c.horario || "";
    if (!direccion && !wa && !horario) return null;
    return (
      <span className="sm-comercio-datos">
        {direccion && <span>📍 {direccion}</span>}
        {wa && <span>📲 {formatoWhatsapp(wa)}</span>}
        {horario && <span>🕒 {horario}</span>}
      </span>
    );
  };

  pedirPorWhatsapp = async () => {
    if (this.state.enviandoPedido) return;
    const { items } = this.obtenerResumenCarrito();
    const comercio = this.state.comercio;
    if (!comercio || items.length === 0) {
      this.setState({ errorPedido: "Elegí un comercio y agregá productos al carrito." });
      return;
    }
    if (comercio.tiene_whatsapp === false) {
      this.setState({
        errorPedido: `${comercio.nombre} todavía no recibe pedidos por WhatsApp. Probá más tarde o elegí otro comercio.`,
      });
      return;
    }

    // En el celular, WhatsApp se abre en la misma pestaña cuando el pedido ya está registrado
    // (abrir una pestaña vacía antes hacía que los errores no se vieran en Android).
    // En la PC se abre ya mismo una pestaña nueva para que el navegador no la bloquee.
    const celular = esCelular();
    const ventana = celular ? null : window.open("", "_blank");
    this.setState({ enviandoPedido: true, errorPedido: "" });

    try {
      // El servidor registra el pedido, calcula el total con sus precios y devuelve el número
      const respuesta = await fetch(`${API_URL}/pedidos/`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          comercio_id: comercio.id,
          id_android: `${this.getWebDeviceId()}-NAVEGADOR`,
          items: items.map((p) =>
            p.esPromo ? { promo_id: p.promoId, cantidad: p.cantidad } : { trabajador_id: p.idt, cantidad: p.cantidad }
          ),
        }),
      });

      let datos = null;
      try { datos = await respuesta.json(); } catch (e) { /* sin cuerpo */ }
      if (!respuesta.ok) {
        throw new Error(datos && typeof datos.detail === "string" ? datos.detail : "No se pudo registrar el pedido");
      }

      const lineas = datos.items
        .map(
          (p) =>
            "• " + p.cantidad + " x " + p.nombre +
            " - $ " + p.subtotal.toLocaleString("es-AR")
        )
        .join("\n");

      const texto =
        "Hola! Quisiera realizar el siguiente pedido:\n" +
        "*Pedido N° " + datos.numero + "*\n\n" +
        lineas + "\n\n" +
        "*Total: $ " + datos.total.toLocaleString("es-AR") + "*\n\n" +
        "Se te informará por WhatsApp cuando podes retirar tu pedido. " +
        "El pago se realiza personalmente al retirar el pedido en el comercio. " +
        "Por favor, no hagas transferencias previas. Gracias";

      // Celular: wa.me abre la app de WhatsApp.
      // PC: WhatsApp Web directo en el chat del comercio (sin la página intermedia de WhatsApp).
      const urlWa = celular
        ? `https://wa.me/${datos.whatsapp}?text=${encodeURIComponent(texto)}`
        : `https://web.whatsapp.com/send?phone=${datos.whatsapp}&text=${encodeURIComponent(texto)}`;

      // El pedido ya está armado en WhatsApp: se vacía el carrito y se vuelve a la lista de
      // comercios, para que al volver la tienda arranque de cero y no se repita el pedido por error.
      // Con link exclusivo se queda en el mismo comercio (vacío), no vuelve a la lista de comercios.
      const quedarEn = this.state.modoExclusivo ? this.state.comercio : null;
      this.setState({
        carrito: {}, mostrarCarrito: false, pedidoPendiente: false, enviandoPedido: false,
        comercio: quedarEn, value: "", filtroProducto: "", resultadosBusqueda: null, mostrarPromos: false, mostrarOpi: false,
      });
      // Se guarda ya mismo: en el celular la página se reemplaza por WhatsApp
      escribirGuardado({ comercio: quedarEn, carrito: {}, pedidoPendiente: false });
      if (!ventana || ventana.closed) this.saliendo = true; // se sale a WhatsApp a propósito: sin avisos
      if (ventana && !ventana.closed) ventana.location.href = urlWa;
      else window.location.href = urlWa;
    } catch (err) {
      if (ventana && !ventana.closed) ventana.close();
      // El error se muestra dentro del carrito (no con alert, que en Android a veces no aparece)
      this.setState({ enviandoPedido: false, errorPedido: "No se pudo preparar el pedido: " + err.message });
    }
  };

  renderDetalleCarrito = () => {
    const { cantidad, total, items } = this.obtenerResumenCarrito();
    if (!this.state.mostrarCarrito || cantidad === 0) return null;
    const cerrar = () => this.setState({ mostrarCarrito: false });

    return (
      <div className="sm-sheet-overlay" onClick={cerrar}>
        <div
          className="sm-sheet"
          role="dialog"
          aria-modal="true"
          aria-label="Tu carrito"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="sm-sheet-head">
            <h2 className="sm-sheet-title">Tu pedido</h2>
            <button className="sm-sheet-close" onClick={cerrar} aria-label="Cerrar">✕</button>
          </div>

          <ul className="sm-sheet-list">
            {items.map((p) => (
              <li key={p.keyGlobal} className="sm-line">
                <div className="sm-line-info">
                  <div className="sm-line-name">{p.nombre}</div>
                  <div className="sm-line-meta">
                    {this.promoDe(p) ? `🔥 Promo ${etiquetaPromo(this.promoDe(p))}` : p.servicio} · $ {p.precio.toLocaleString("es-AR")} c/u
                  </div>
                  {this.promoDe(p) && faltanParaPromo(p.cantidad, this.promoDe(p)) > 0 && (
                    <div className="sm-line-falta">
                      Sumá {faltanParaPromo(p.cantidad, this.promoDe(p))} más para aprovechar la promo
                    </div>
                  )}
                </div>
                <div className="sm-line-side">
                  <div className="sm-qty-row">
                    <span className="sm-qty-badge" aria-label={`Cantidad pedida: ${p.cantidad}`}>
                      {p.cantidad}<small>unid.</small>
                    </span>
                    <div className="sm-qty sm-qty--chico">
                      <button
                        className="sm-qty-btn sm-qty-btn--menos"
                        aria-label="Quitar una unidad"
                        onClick={() => this.quitarUnidadCarrito(p)}
                      >
                        −
                      </button>
                      <button
                        className="sm-qty-btn sm-qty-btn--mas"
                        aria-label="Agregar una unidad"
                        onClick={() => this.agregarUnidadCarrito(p)}
                      >
                        +
                      </button>
                    </div>
                  </div>
                  <div className="sm-line-sub">
                    {this.subtotalItem(p) < p.precio * p.cantidad && (
                      <s className="sm-line-antes">$ {(p.precio * p.cantidad).toLocaleString("es-AR")}</s>
                    )}
                    $ {this.subtotalItem(p).toLocaleString("es-AR", { maximumFractionDigits: 2 })}
                  </div>
                </div>
              </li>
            ))}
          </ul>

          <div className="sm-sheet-foot">
            <div className="sm-sheet-total">
              <span>Total</span>
              <strong>$ {total.toLocaleString("es-AR")}</strong>
            </div>
            <p className="sm-pago-aviso">
              <span aria-hidden="true">💵</span>
              <span>Pagás en el comercio al retirar tu pedido. No transfieras dinero por adelantado.</span>
            </p>
            {this.state.errorPedido && (
              <p className="sm-pedido-error" role="alert">⚠️ {this.state.errorPedido}</p>
            )}
            <p className="sm-wa-aviso">
              <span aria-hidden="true">📲</span>
              <span>Se abrirá WhatsApp con tu pedido escrito: <strong>no te olvides de enviarlo</strong>.</span>
            </p>
            <p className="sm-tyc-acepto">
              Al reservar aceptás los{" "}
              <button className="sm-tyc-enlace" onClick={() => this.setState({ mostrarTerminos: true })}>
                Términos y Condiciones
              </button>
            </p>
            <div className="sm-sheet-btns">
              <button
                className="sm-cart-order"
                onClick={this.pedirPorWhatsapp}
                disabled={this.state.enviandoPedido}
              >
                {this.state.enviandoPedido ? "Preparando pedido..." : "💬 Enviar pedido por WhatsApp"}
              </button>
              <button className="sm-sheet-clear" onClick={this.vaciarCarrito}>
                Vaciar
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  };


renderTotalizadorGlobal = () => {
  const { cantidad, total } = this.obtenerResumenCarrito();
  if (cantidad === 0) return null;

  return (
    <>
      <div className="sm-cart">
        <button
          className="sm-cart-view"
          onClick={() => this.setState({ mostrarCarrito: true, errorPedido: "" })}
          aria-label="Revisar y pedir"
        >
          <span className="sm-cart-izq">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <circle cx="6" cy="19" r="2" /><circle cx="17" cy="19" r="2" />
              <path d="M17 17H6V3H4" /><path d="M6 5l14 1-1 7H6" />
            </svg>
            <span className="sm-cart-cant">{cantidad}</span>
            <span>$ {total.toLocaleString("es-AR")}</span>
          </span>
          <span className="sm-cart-accion">Revisar y pedir ›</span>
        </button>
      </div>

      {this.renderDetalleCarrito()}
    </>
  );
};


  renderVista() {
    if (this.state.mostrarPromos) {
      return (
        <div className="sm-page">
          <div className="sm-topbar">
            <div className="sm-topbar-in">
              <button className="sm-back" onClick={() => this.setState({ mostrarPromos: false })}>
                ⬅ Volver
              </button>
              <span className="sm-brand">{this.state.comercio?.nombre || "Puerto Store"}</span>
            </div>
          </div>

          <div className="sm-opi-head sm-opi" style={{ paddingBottom: 0 }}>
            <h2>🔥 Promociones</h2>
            <p>Promociones vigentes de {this.state.comercio?.nombre}</p>
          </div>

          <Promos
            comercio={this.state.comercio}
            modo="pagina"
            carrito={this.state.carrito}
            onAgregar={this.agregarPromo}
            onQuitar={this.quitarPromo}
          />
          {this.renderTotalizadorGlobal()}
        </div>
      );
    }

    if (this.state.mostrarOpi) {
      return (
        <div className="sm-page">
          <div className="sm-topbar">
            <div className="sm-topbar-in">
              <button className="sm-back" onClick={() => this.setState({ mostrarOpi: false })}>
                ⬅ Volver
              </button>
              <span className="sm-brand">{this.state.comercio?.nombre || "Puerto Store"}</span>
            </div>
          </div>

          <div className="sm-opi-head sm-opi" style={{ paddingBottom: 0 }}>
            <h2>Opiniones</h2>
            <p>Opiniones sobre {this.state.comercio?.nombre}</p>
          </div>

          {/* Aquí renderizas el componente pasando el ID */}
          <Opi comercioId={this.state.comercio?.id} comercioNombre={this.state.comercio?.nombre} />
        </div>
      );
    }

    // Resultados de una búsqueda escrita: misma pantalla que la de un rubro,
    // con "Seguir con otro Producto" fijo arriba y sin el campo de búsqueda
    if (this.state.resultadosBusqueda) {
      const { texto, productos } = this.state.resultadosBusqueda;
      return (
        <div className="sm-page">
          <div className="sm-topbar">
            <div className="sm-topbar-in">
              <button className="sm-back sm-back--verde" onClick={() => this.setState({ resultadosBusqueda: null })}>
                ⬅ Seguir con otro Producto
              </button>
              <span className="sm-brand">{this.state.comercio?.nombre || "Puerto Store"}</span>
            </div>
          </div>
          <main className="sm-wrap">
            <p className="sm-status sm-status--muted" style={{ margin: "12px 0" }}>
              Resultados para "{texto}"
            </p>
            <div className="sm-lista">
              <style>{CSS_FILA}</style>
              {productos.map((item) => (
                <ProductoFila
                  key={`${item.servicio}_${item.uid}`}
                  item={item}
                  carrito={this.state.carrito}
                  onAgregarUnidad={this.agregarUnidadCarrito}
                  onQuitarUnidad={this.quitarUnidadCarrito}
                  resaltar={texto}
                />
              ))}
            </div>
          </main>
          {this.renderTotalizadorGlobal()}
        </div>
      );
    }

    if (this.state.value) {
      return (
        <div className="sm-page">
          <div className="sm-topbar">
            <div className="sm-topbar-in">
              <button className="sm-back sm-back--verde" onClick={() => this.setState({ value: "", filtroProducto: "", otrabusqueda: true })}>
                ⬅ Seguir con otro Producto
              </button>
              <span className="sm-brand">{this.state.comercio?.nombre || "Puerto Store"}</span>
            </div>
          </div>

          <Appi
            comercioId={this.state.comercio?.id}
            tieneAcceso={this.state.value}
            carrito={this.state.carrito} onAgregarUnidad={this.agregarUnidadCarrito}
            onQuitarUnidad={this.quitarUnidadCarrito}
            filtroProducto={this.state.filtroProducto}
            onVerTodo={() => this.setState({ filtroProducto: "" })}
          />
          {this.renderTotalizadorGlobal()}
        </div>
      );
    }

    return (
      <div className="sm-page">
        {/* Año Nuevo usa el mismo fondo rojo con nieve/estrellas que cae de Navidad, con la imagen de las copas */}
        <header className={`sm-hero${NAVIDAD || ANIO_NUEVO ? " sm-hero--navidad" : ""}`}>
          {(NAVIDAD || ANIO_NUEVO) && <span className="sm-nieve" aria-hidden="true" />}
          {/* Link exclusivo: el comercio es el protagonista y Puerto Store queda debajo, en chico.
              Mientras se abre un link no se muestra nada, para que no cambie el título de golpe. */}
          <h1 className="sm-hero-title">
            {this.state.cargandoLink
              ? "\u00a0"
              : this.state.modoExclusivo && this.state.comercio
                ? this.state.comercio.nombre
                : "Puerto Store"}
            <span className="sm-hero-sub">
              {this.state.modoExclusivo && this.state.comercio ? "Tienda Virtual en Puerto Store" : "Tienda Virtual"}
            </span>
          </h1>

          <div className="sm-hero-row">
            <img
              className="sm-hero-img"
              src={NAVIDAD ? navidadImg : ANIO_NUEVO ? anioNuevoImg : laburantesImg}
              alt={NAVIDAD ? "Puerto Store Tienda Virtual - Felices Fiestas" : ANIO_NUEVO ? "Puerto Store Tienda Virtual - Feliz 2027" : "les Deseamos"}
            />
            <p className="sm-hero-tag">Consultá y hacé tu Pedido{NAVIDAD ? " 🎄" : ANIO_NUEVO ? " 🥂" : ""}</p>
          </div>
        </header>

        <main className="sm-search-card">
          {!this.state.comercio && this.state.cargandoLink ? (
            <div className="sm-block">
              <div className="sm-spinner" />
              <p className="sm-status--muted" style={{ margin: 0 }}>Abriendo el comercio...</p>
            </div>
          ) : !this.state.comercio ? (
            <>
              <SelectorComercios
                value={this.state.comercio}
                setValue={(c) => this.setState({ comercio: c, mostrarComoComprar: false })}
                habilitado={true}
              />
              <p className="sm-pago-aviso sm-pago-aviso--suelto">
                <span aria-hidden="true">💵</span>
                <span>El pago se realiza personalmente en el comercio, al retirar tu pedido.</span>
              </p>
              <p className="sm-tyc-inicio">
                <button className="sm-tyc-enlace" onClick={() => this.setState({ mostrarTerminos: true })}>
                  Términos y Condiciones
                </button>
              </p>
            </>
          ) : (
            <>
              <div className="sm-comercio-actual">
                <div className="sm-comercio-info">
                  <span className="sm-comercio-titulo">
                    {this.state.comercio?.foto ? (
                      <img className="sm-comercio-foto" src={this.state.comercio.foto} alt="" />
                    ) : (
                      <span aria-hidden="true">🏪</span>
                    )}
                    <strong>{this.state.comercio?.nombre}</strong>
                  </span>
                  {this.renderDatosComercio()}
                </div>
                <div className="sm-comercio-btns">
                  <button
                    className="sm-comercio-cambiar"
                    onClick={() => this.setState({ mostrarOpi: true })}
                  >
                    💬 Opiniones
                  </button>
                  {!this.state.modoExclusivo && (
                    <button
                      className="sm-comercio-cambiar"
                      onClick={this.solicitarCambioComercio}
                    >
                      Cambiar de Comercio
                    </button>
                  )}
                </div>
              </div>
              <SelectorOficios
                ref={this.selectorRef}
                comercioId={this.state.comercio?.id}
                value={this.state.value} setValue={(val, filtro) => this.setState({ value: val, filtroProducto: filtro || "" })}
                habilitado={true} otrabusqueda={this.state.otrabusqueda}
                onMostrarResultados={(texto, productos) => {
                  this.setState({ resultadosBusqueda: { texto, productos } });
                  try { window.scrollTo(0, 0); } catch (e) { /* sin scroll */ }
                }}
                carrito={this.state.carrito}
                onAgregarUnidad={this.agregarUnidadCarrito}
                onQuitarUnidad={this.quitarUnidadCarrito}
                debajoDeRubros={
                  /* Promociones: botón pegado debajo de "Ver Rubros", en la misma tarjeta */
                  <Promos
                    comercio={this.state.comercio}
                    modo="enlace"
                    onAbrir={() => this.setState({ mostrarPromos: true })}
                  />
                }
              />
            </>
          )}
        </main>

        {this.state.mostrarComoComprar && !this.state.comercio && <ComoComprar />}



        {this.renderTotalizadorGlobal()}
      </div>
    );
  }

  // Panel del comercio: se abre con  https://TU-WEB/#propietario
  componentDidMount() {
    window.addEventListener("hashchange", this.alCambiarHash);
    window.addEventListener("popstate", this.alVolverAtras);
    window.addEventListener("beforeunload", this.avisarAntesDeCerrar);
    // Al volver de WhatsApp con el botón atrás del celular, la página puede quedar restaurada: se reactiva todo
    window.addEventListener("pageshow", this.alMostrarPagina);
    // La entrada de la tienda se marca como la número 0; las de reserva se agregan al tocar la pantalla
    try { window.history.replaceState({ ...(window.history.state || {}), smIdx: 0 }, "", window.location.href); } catch (e) { /* sin historial */ }
    window.addEventListener("pointerup", this.reponerAtras, true);
    window.addEventListener("keydown", this.reponerAtras, true);
    if (this.state.cerrando) { this.seguirSaliendo(); return; }
    if (this.state.comercio) this.cargarPromosComercio(this.state.comercio);
    if (this.state.cargandoLink) this.abrirComercioDelLink();
    else this.sincronizarDireccion();
    // Se anota que ya se mostró: en esta visita se sigue viendo, desde la próxima ya no
    if (this.state.mostrarComoComprar) {
      try { localStorage.setItem(CLAVE_COMO_COMPRAR, "1"); } catch (e) { /* sin almacenamiento */ }
    }
  }

  // Busca el comercio del link (puertostore.com/<slug>) y entra directo
  abrirComercioDelLink = async () => {
    try {
      const res = await fetch(`${API_URL}/comercios/`);
      const datos = await res.json();
      const c = (datos.comercios || []).find((x) => String(x.slug || "").toLowerCase() === this.slugInicial);
      if (c) {
        this.setState({
          comercio: c, carrito: {}, pedidoPendiente: false, mostrarComoComprar: false, cargandoLink: false,
          modoExclusivo: Boolean(c.exclusivo),
        });
        return;
      }
    } catch (e) { /* sin conexión: se muestra la lista de comercios */ }
    this.setState({ cargandoLink: false }, this.sincronizarDireccion);
  };

  // La dirección del navegador acompaña al comercio elegido: /<slug> o / (lista de comercios)
  sincronizarDireccion = () => {
    try {
      const slug = this.state.comercio && this.state.comercio.slug ? String(this.state.comercio.slug).toLowerCase() : "";
      const ruta = slug ? `/${slug}` : "/";
      if (window.location.pathname !== ruta) {
        window.history.replaceState(window.history.state, "", ruta + window.location.search + window.location.hash);
      }
    } catch (e) { /* sin historial */ }
  };

  componentDidUpdate(prev, prevState) {
    const s = this.state;
    const idAntes = prevState.comercio ? prevState.comercio.id : null;
    const idAhora = s.comercio ? s.comercio.id : null;
    if (idAntes !== idAhora) this.cargarPromosComercio(s.comercio);
    if (s.comercio !== prevState.comercio && !s.cargandoLink) this.sincronizarDireccion();
    // Sin comercio no hay modo exclusivo (se volvió a la tienda completa)
    if (!s.comercio && s.modoExclusivo) this.setState({ modoExclusivo: false });
    if (s.comercio !== prevState.comercio || s.carrito !== prevState.carrito || s.pedidoPendiente !== prevState.pedidoPendiente) {
      escribirGuardado({ comercio: s.comercio, carrito: s.carrito, pedidoPendiente: s.pedidoPendiente });
    }
  }

  componentWillUnmount() {
    window.removeEventListener("hashchange", this.alCambiarHash);
    window.removeEventListener("popstate", this.alVolverAtras);
    window.removeEventListener("beforeunload", this.avisarAntesDeCerrar);
    window.removeEventListener("pageshow", this.alMostrarPagina);
    window.removeEventListener("pointerup", this.reponerAtras, true);
    window.removeEventListener("keydown", this.reponerAtras, true);
  }

  alMostrarPagina = (e) => {
    if (!e.persisted) return;
    // Página restaurada del historial: si se venía saliendo, se sigue saliendo
    if (saliendoReciente()) { this.setState({ cerrando: true }); this.seguirSaliendo(); return; }
    this.saliendo = false;
  };

  // Se llegó a otra página de Puerto Store mientras se salía: se sigue hacia atrás.
  // Si ya no hay páginas anteriores, se pide un último toque del botón atrás del celular.
  seguirSaliendo = () => {
    this.saliendo = true;
    marcarSaliendo(true);
    window.removeEventListener("popstate", this.alVolverAtras);
    this.idxAtras = 0;
    try { window.history.go(-1); } catch (e) { /* sin historial */ }
    setTimeout(() => {
      if (document.visibilityState === "hidden") return;
      this.irAGoogle(); // ya no hay páginas anteriores: se sale a Google
    }, 900);
  };

  irAGoogle = () => {
    this.saliendo = true;
    marcarSaliendo(false);
    try { window.location.replace("https://www.google.com/"); } catch (e) { window.location.href = "https://www.google.com/"; }
  };

  alCambiarHash = () => this.forceUpdate();

  render() {
    const esPropietario = window.location.hash === "#propietario";
    if (this.state.cerrando) {
      return (
        <>
          <style>{GLOBAL_CSS}</style>
          <div className="sm-block" style={{ marginTop: 60 }}><p className="sm-status--muted">Saliendo…</p></div>
        </>
      );
    }
    return (
      <>
        <style>{GLOBAL_CSS}</style>
        {esPropietario ? (
          <Propietario />
        ) : (
          <>
            {this.renderVista()}
            {this.state.comercio && <PieTerminos onAbrir={() => this.setState({ mostrarTerminos: true })} />}
            {this.state.mostrarTerminos && (
              <Terminos onCerrar={() => this.setState({ mostrarTerminos: false })} />
            )}
            {this.renderAvisoCambioComercio()}
            {this.renderAvisoSalir()}
          </>
        )}
      </>
    );
  }
}
