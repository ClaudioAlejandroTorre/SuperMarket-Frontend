import React from "react";

// "¿Cómo comprar?" paso a paso. Va en la portada, debajo del buscador y de Promociones.
// Usa los colores de la hoja global de App.jsx; sus propios estilos están acá abajo.

// Copias "de muestra" de los botones reales de la tienda (no se pueden tocar)
const BotonRojo = () => (
  <span className="sm-como-muestra sm-como-rojo" aria-hidden="true">🛒 Agregar al carrito</span>
);
const BarraAmarilla = () => (
  <span className="sm-como-muestra sm-como-barra" aria-hidden="true">
    <span className="sm-como-barra-in">
      <span>🛒 <span className="sm-como-ver">VER CARRITO</span></span>
    </span>
  </span>
);
const BotonVerde = () => (
  <span className="sm-como-muestra sm-como-verde" aria-hidden="true">💬 Pedir por WhatsApp</span>
);

const PASOS = [
  { icono: "🔍", titulo: "Elegí el Comercio y Buscá el Producto", texto: "Lo encontraste, Agregalo al Carrito (Botón Rojo).", muestras: [BotonRojo] },
  { icono: "💬", titulo: "Si terminaste con todos los Productos: andá abajo en VER AL CARRITO", texto: "Hacé el pedido con el botón verde.", muestras: [BarraAmarilla, BotonVerde] },
  { icono: "💵", titulo: "Retirá y pagá", texto: "Te avisan por WhatsApp cuando está listo el pedido. Pagás al retirar." },
];

const CSS = `
.sm-como { max-width: 660px; margin: 22px auto 0; padding: 0 16px; }
.sm-como-titulo {
  font-family: var(--display); font-weight: 800; font-size: clamp(22px, 5vw, 28px);
  letter-spacing: -0.02em; margin: 0 0 12px; color: var(--hoja-oscuro);
}
.sm-como-lista {
  list-style: none; margin: 0; padding: 0;
  display: grid; gap: 10px; grid-template-columns: 1fr;
}
.sm-como-paso {
  position: relative; background: var(--blanco); border-radius: 14px;
  box-shadow: 0 0 0 1px var(--linea); padding: 14px 12px 12px;
  display: flex; flex-direction: column; gap: 4px;
}
.sm-como-num {
  position: absolute; top: 10px; right: 12px;
  font-family: var(--display); font-weight: 800; font-size: 15px; color: var(--apagado);
}
.sm-como-icono {
  width: 42px; height: 42px; border-radius: 12px; background: var(--hoja-claro);
  display: flex; align-items: center; justify-content: center; font-size: 22px; margin-bottom: 4px;
}
.sm-como-paso strong { font-family: var(--display); font-size: 18px; color: var(--tinta); line-height: 1.25; }
.sm-como-paso span.sm-como-texto { font-size: 15px; color: var(--apagado); line-height: 1.4; }

/* Copias de muestra de los botones (mismos colores que en la tienda) */
.sm-como-muestras { display: flex; flex-direction: column; align-items: stretch; gap: 8px; margin-top: 8px; width: 100%; max-width: 320px; }
.sm-como-muestra { pointer-events: none; user-select: none; text-align: center; font-weight: 800; }
.sm-como-rojo { background: var(--tomate); color: #fff; border-radius: 10px; padding: 11px 8px; font-size: 15px; }
.sm-como-verde { background: var(--wa); color: #06361a; border-radius: 12px; padding: 11px 8px; font-size: 15px; }
.sm-como-barra { background: var(--hoja-oscuro); border-radius: 12px; padding: 5px; }
.sm-como-barra-in {
  display: flex; flex-direction: column; align-items: center; gap: 1px;
  background: var(--etiqueta); color: var(--hoja-oscuro); border-radius: 8px; padding: 9px 8px; font-size: 15px;
}
.sm-como-ver { color: var(--tomate-oscuro); }

`;

export default function ComoComprar() {
  return (
    <section className="sm-como" aria-label="Cómo comprar">
      <style>{CSS}</style>
      <h2 className="sm-como-titulo">¿Cómo comprar?</h2>
      <ol className="sm-como-lista">
        {PASOS.map((p, i) => (
          <li key={p.titulo} className="sm-como-paso">
            <span className="sm-como-num">{i + 1}</span>
            <span className="sm-como-icono" aria-hidden="true">{p.icono}</span>
            <strong>{p.titulo}</strong>
            <span className="sm-como-texto">{p.texto}</span>
            {p.muestras && (
              <span className="sm-como-muestras">
                {p.muestras.map((Muestra, k) => <Muestra key={k} />)}
              </span>
            )}
          </li>
        ))}
      </ol>
    </section>
  );
}
