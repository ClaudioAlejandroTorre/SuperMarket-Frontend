import React from "react";

// "¿Cómo comprar?" paso a paso. Va en la portada, debajo del buscador y de Promociones.
// Usa los colores de la hoja global de App.jsx; sus propios estilos están acá abajo.

const PASOS = [
  "Elegí el Comercio y Buscá el Producto, si te gusta AGREGAR AL CARRITO (Botón rojo)",
  "Cuando termines con todos los Productos: andá abajo a VER AL CARRITO (Botón amarillo)",
  "Finalizás con PEDIR POR WHATSAPP (Boton verde)",
  "Cuando está listo el pedido, el comercio te avisa. Lo retirás y pagás en el Comercio",
];

const CSS = `
.sm-como { max-width: 660px; margin: 22px auto 0; padding: 0 16px; }
.sm-como-titulo {
  font-family: var(--display); font-weight: 800; font-size: clamp(22px, 5vw, 28px);
  letter-spacing: -0.02em; margin: 0 0 12px; color: var(--hoja-oscuro);
}
.sm-como-lista { list-style: none; margin: 0; padding: 0; display: grid; gap: 10px; grid-template-columns: 1fr; }
.sm-como-paso {
  display: flex; align-items: flex-start; gap: 12px;
  background: var(--blanco); border-radius: 14px;
  box-shadow: 0 0 0 1px var(--linea); padding: 14px;
}
.sm-como-num {
  flex: none; width: 32px; height: 32px; border-radius: 50%;
  background: var(--hoja); color: #fff;
  display: flex; align-items: center; justify-content: center;
  font-family: var(--display); font-weight: 800; font-size: 16px;
}
.sm-como-paso strong {
  font-family: var(--display); font-size: 18px; color: var(--tinta); line-height: 1.3; padding-top: 3px;
}
`;

export default function ComoComprar() {
  return (
    <section className="sm-como" aria-label="Cómo comprar">
      <style>{CSS}</style>
      <h2 className="sm-como-titulo">¿Cómo comprar?</h2>
      <ol className="sm-como-lista">
        {PASOS.map((titulo, i) => (
          <li key={i} className="sm-como-paso">
            <span className="sm-como-num">{i + 1}</span>
            <strong>{titulo}</strong>
          </li>
        ))}
      </ol>
    </section>
  );
}
