import React from "react";
import { API_URL } from "./config";

// Promociones del comercio elegido. Los estilos (clases "sm-promo...") están en App.jsx.
// Cada comercio es independiente: solo se ven las promociones vigentes de ESE comercio.
//
// Dos formas de uso:
//   <Promos comercio={...} modo="enlace" onAbrir={...} /> -> franja "🔥 Promociones · Ver promociones" (no aparece si no hay)
//   <Promos comercio={...} modo="boton" onAbrir={...} />  -> botón "🔥 Promociones" (no aparece si no hay)
// No se muestra la cantidad de promociones, para que un comercio con pocas no quede desmerecido.
//   <Promos comercio={...} modo="pagina" carrito={...} onAgregar={...} onQuitar={...} />
//        -> listado completo de tarjetas, con precio y botón "Agregar" (cada promo es de un producto)

const FONDOS = [
  "linear-gradient(135deg, #0f5b34 0%, #1f8a50 100%)",
  "linear-gradient(135deg, #c9341f 0%, #f07a3a 100%)",
  "linear-gradient(135deg, #093b22 0%, #3c6e57 100%)",
  "linear-gradient(135deg, #b8860b 0%, #ffd43b 100%)",
];

// Estilo del enlace simple (va acá para no depender de cambios en App.jsx)
const CSS_ENLACE = `
/* Enlace simple a las promociones, con los colores de la web */
.sm-promo-link {
  display: flex; align-items: center; justify-content: space-between; gap: 12px;
  width: 100%; cursor: pointer; font: inherit; text-align: left;
  background: var(--blanco); color: var(--hoja-oscuro);
  border: 1.5px solid var(--hoja); border-radius: 14px; padding: 14px 18px;
  font-family: var(--display); font-weight: 800; font-size: 20px;
  transition: background .15s, color .15s;
}
.sm-promo-link span:last-child { font-size: 26px; line-height: 1; }
.sm-promo-link:hover { background: var(--hoja-claro); }

`;

const fechaCorta = (iso) => (iso ? iso.split("-").reverse().slice(0, 2).join("/") : "");

// ---------- Reglas de las promociones (las mismas que usa el servidor) ----------
// precio: v1 = precio por unidad · descuento: v1 = % · nxm: lleva v1, paga v2
// segunda: v1 = % en la 2.ª unidad · combo: v1 unidades por $v2
const redondear = (x) => Math.round(x * 100) / 100;

export const pesos = (x) =>
  "$ " + Number(x || 0).toLocaleString("es-AR", { maximumFractionDigits: 2 });

export const totalPromo = (base, cantidad, promo) => {
  const b = Number(base) || 0;
  const q = Math.max(0, Math.floor(cantidad));
  const v1 = Number(promo && promo.v1) || 0;
  const v2 = Number(promo && promo.v2) || 0;
  switch (promo && promo.tipo) {
    case "precio": return redondear(v1 * q);
    case "descuento": return redondear(b * (100 - v1) / 100 * q);
    case "nxm": return redondear(b * (Math.floor(q / v1) * v2 + (q % v1)));
    case "segunda": return redondear((b + b * (100 - v1) / 100) * Math.floor(q / 2) + b * (q % 2));
    case "combo": return redondear(v2 * Math.floor(q / v1) + b * (q % v1));
    default: return redondear(b * q);
  }
};

export const etiquetaPromo = (promo) => {
  const v1 = Number(promo.v1), v2 = Number(promo.v2);
  switch (promo.tipo) {
    case "precio": return "Precio especial";
    case "descuento": return `${v1}% OFF`;
    case "nxm": return `${v1}x${v2}`;
    case "segunda": return v1 >= 100 ? "2.ª unidad gratis" : `${v1}% en la 2.ª unidad`;
    case "combo": return `${v1} por ${pesos(v2)}`;
    default: return "Promo";
  }
};

// Precio que se destaca en la tarjeta
export const precioPromoTexto = (promo) => {
  const b = Number(promo.precio_base) || 0;
  const v1 = Number(promo.v1), v2 = Number(promo.v2);
  switch (promo.tipo) {
    case "precio": return `${pesos(v1)} c/u`;
    case "descuento": return `${pesos(b * (100 - v1) / 100)} c/u`;
    case "nxm": return `Llevás ${v1}, pagás ${v2}`;
    case "segunda": return `2 por ${pesos(b + b * (100 - v1) / 100)}`;
    case "combo": return `${v1} por ${pesos(v2)}`;
    default: return pesos(b);
  }
};

// Cuántas unidades faltan para completar la promo (3x2, 2.ª unidad, combo); 0 si ya está completa
export const faltanParaPromo = (cantidad, promo) => {
  const n = promo.tipo === "segunda" ? 2 : promo.tipo === "nxm" || promo.tipo === "combo" ? Number(promo.v1) : 0;
  if (!n || cantidad <= 0) return 0;
  const resto = cantidad % n;
  return resto === 0 ? 0 : n - resto;
};

const CSS_COMPRA = `
.sm-promo-item { display: flex; flex-direction: column; gap: 0; background: var(--blanco); border-radius: 18px; overflow: hidden; box-shadow: 0 2px 10px rgba(0,0,0,.08); }
.sm-promo-item .sm-promo { border-radius: 18px 18px 0 0; }
.sm-promo-compra { display: flex; align-items: center; justify-content: space-between; gap: 10px; padding: 10px 12px 12px; }
.sm-promo-precios { display: flex; flex-direction: column; gap: 2px; min-width: 0; }
.sm-promo-etq { align-self: flex-start; background: var(--tomate, #e8442e); color: #fff; font-weight: 800; font-size: 12.5px; border-radius: 999px; padding: 2px 10px; }
.sm-promo-ahora { font-family: var(--display); font-weight: 800; font-size: 18px; color: var(--hoja-oscuro); line-height: 1.15; }
.sm-promo-antes { font-size: 13px; color: var(--apagado); }
.sm-promo-antes s { margin-right: 4px; }
.sm-promo-qty { display: flex; align-items: center; gap: 6px; flex: none; }
.sm-promo-qty .sm-qty-btn { width: 38px; height: 40px; }
.sm-promo-cant { min-width: 22px; text-align: center; font-weight: 800; font-size: 17px; color: var(--hoja-oscuro); }
.sm-promo-falta { padding: 0 12px 10px; margin: -4px 0 0; font-size: 13px; font-weight: 700; color: var(--tomate-oscuro, #c9341f); }
`;

const CARRITO_SVG = (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <circle cx="6" cy="19" r="2" /><circle cx="17" cy="19" r="2" />
    <path d="M17 17H6V3H4" /><path d="M6 5l14 1-1 7H6" />
  </svg>
);

export default class Promos extends React.Component {
  state = { promos: [], cargando: true };

  componentDidMount() {
    this.cargar();
  }

  componentDidUpdate(prev) {
    const antes = prev.comercio ? prev.comercio.id : null;
    const ahora = this.props.comercio ? this.props.comercio.id : null;
    if (antes !== ahora) this.cargar();
  }

  componentWillUnmount() {
    this.desmontado = true;
  }

  cargar = async () => {
    const { comercio } = this.props;
    if (!comercio) {
      this.setState({ promos: [], cargando: false });
      return;
    }
    const pedido = comercio.id;
    this.setState({ cargando: true });
    try {
      const res = await fetch(`${API_URL}/promociones/?comercio_id=${pedido}`);
      const datos = await res.json();
      // Si mientras tanto se cambió de comercio, se descarta esta respuesta
      if (this.desmontado || !this.props.comercio || this.props.comercio.id !== pedido) return;
      this.setState({ promos: Array.isArray(datos.promociones) ? datos.promociones : [], cargando: false });
    } catch (e) {
      if (!this.desmontado) this.setState({ promos: [], cargando: false });
    }
  };

  renderTarjeta = (p, i) => {
    const { carrito, onAgregar, onQuitar } = this.props;
    // Misma línea del carrito que el producto (la promo se aplica sola al cobrar)
    const enCarrito = carrito ? carrito[`${p.rubro}_${p.trabajador_id}`] : null;
    const cantidad = enCarrito ? enCarrito.cantidad : 0;
    const falta = faltanParaPromo(cantidad, p);
    return (
      <div key={p.id} className="sm-promo-item">
        {this.renderImagen(p, i)}
        {p.precio_base != null && (
          <div className="sm-promo-compra">
            <div className="sm-promo-precios">
              <span className="sm-promo-etq">🔥 {etiquetaPromo(p)}</span>
              <span className="sm-promo-ahora">{precioPromoTexto(p)}</span>
              <span className="sm-promo-antes">
                <s>{pesos(p.precio_base)}</s>c/u · {p.producto}
              </span>
            </div>
            {onAgregar && (cantidad === 0 ? (
              <button className="sm-add" onClick={() => onAgregar(p)} aria-label={`Agregar ${p.titulo} al carrito`}>
                {CARRITO_SVG} Agregar
              </button>
            ) : (
              <div className="sm-promo-qty">
                <button className="sm-qty-btn sm-qty-btn--menos" aria-label="Quitar una unidad" onClick={() => onQuitar(p)}>−</button>
                <span className="sm-promo-cant">{cantidad}</span>
                <button className="sm-qty-btn sm-qty-btn--mas" aria-label="Agregar una unidad" onClick={() => onAgregar(p)}>+</button>
              </div>
            ))}
          </div>
        )}
        {falta > 0 && (
          <p className="sm-promo-falta">Sumá {falta} más para aprovechar la promo</p>
        )}
      </div>
    );
  };

  renderImagen = (p, i) => (
    <article className="sm-promo sm-promo--lista">
      {p.foto || p.foto_producto ? (
        <img className="sm-promo-img" src={p.foto || p.foto_producto} alt="" loading="lazy" />
      ) : (
        <span className="sm-promo-fondo" style={{ background: FONDOS[i % FONDOS.length] }} />
      )}
      <span className="sm-promo-velo" />
      {p.hasta && <span className="sm-promo-hasta">Hasta el {fechaCorta(p.hasta)}</span>}
      <span className="sm-promo-cuerpo">
        <strong className="sm-promo-titulo">{p.titulo}</strong>
        {p.texto && <span className="sm-promo-texto">{p.texto}</span>}
      </span>
    </article>
  );

  render() {
    const { promos, cargando } = this.state;
    const { comercio, modo = "pagina", onAbrir } = this.props;
    if (!comercio) return null;

    // Enlace simple (debajo del buscador), con los colores de la web: solo aparece si hay promociones
    if (modo === "enlace") {
      if (cargando || promos.length === 0) return null;
      return (
        <section className="sm-promos" aria-label={`Promociones de ${comercio.nombre}`}>
          <style>{CSS_ENLACE}</style>
          <button type="button" className="sm-promo-link" onClick={onAbrir}>
            <span>🔥 Promociones</span>
            <span aria-hidden="true">›</span>
          </button>
        </section>
      );
    }

    // Botón: solo aparece si el comercio tiene promociones vigentes
    if (modo === "boton") {
      if (cargando || promos.length === 0) return null;
      return (
        <button type="button" className="sm-comercio-cambiar" onClick={onAbrir}>
          🔥 Promociones
        </button>
      );
    }

    // Página con todas las promociones
    if (cargando) {
      return (
        <div className="sm-block">
          <div className="sm-spinner" />
        </div>
      );
    }
    if (promos.length === 0) {
      return <p className="sm-opi-empty">Este comercio no tiene promociones vigentes.</p>;
    }
    return (
      <div className="sm-promos-lista">
        <style>{CSS_COMPRA}</style>
        {promos.map(this.renderTarjeta)}
      </div>
    );
  }
}
