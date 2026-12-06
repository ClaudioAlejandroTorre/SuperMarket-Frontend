import React from "react";

// "¿Cómo comprar?" en 4 pasos. Va en la portada, debajo del buscador y de Promociones.
// Usa los colores de la hoja global de App.jsx; sus propios estilos están acá abajo.

const PASOS = [
  { icono: "🔍", titulo: "Elegí el Comercio y Buscá el Producto", texto: "Lo encontraste, Agregalo al Carrito (Botón Rojo)." },
  { icono: "💬", titulo: "Si terminaste con todos los Productos: andá abajo en VER AL CARRITO ", texto: "Hacé el pedido con el botón verde. Tu pedido le llega al comercio con su número." },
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
  display: grid; gap: 10px; grid-template-columns: repeat(2, minmax(0, 1fr));
}
.sm-como-paso {
  position: relative; background: var(--blanco); border-radius: 14px;
  box-shadow: 0 0 0 1px var(--linea); padding: 14px 12px 12px;
  display: flex; flex-direction: column; gap: 4px;
}
/* Si la cantidad de pasos es impar, el último ocupa todo el ancho */
.sm-como-paso:last-child:nth-child(odd) { grid-column: 1 / -1; }
.sm-como-num {
  position: absolute; top: 10px; right: 12px;
  font-family: var(--display); font-weight: 800; font-size: 13px; color: var(--apagado);
}
.sm-como-icono {
  width: 42px; height: 42px; border-radius: 12px; background: var(--hoja-claro);
  display: flex; align-items: center; justify-content: center; font-size: 22px; margin-bottom: 4px;
}
.sm-como-paso strong { font-family: var(--display); font-size: 16px; color: var(--tinta); line-height: 1.2; }
.sm-como-paso span.sm-como-texto { font-size: 13px; color: var(--apagado); line-height: 1.35; }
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
          </li>
        ))}
      </ol>
    </section>
  );
}
