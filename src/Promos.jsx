import React from "react";
import { API_URL } from "./config";

// Promociones del comercio elegido. Los estilos (clases "sm-promo...") están en App.jsx.
// Cada comercio es independiente: solo se ven las promociones vigentes de ESE comercio.
//
// Dos formas de uso:
//   <Promos comercio={...} modo="enlace" onAbrir={...} /> -> franja "🔥 Promociones · Ver promociones" (no aparece si no hay)
//   <Promos comercio={...} modo="boton" onAbrir={...} />  -> botón "🔥 Promociones" (no aparece si no hay)
// No se muestra la cantidad de promociones, para que un comercio con pocas no quede desmerecido.
//   <Promos comercio={...} modo="pagina" />               -> listado completo de tarjetas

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

  renderTarjeta = (p, i) => (
    <article key={p.id} className="sm-promo sm-promo--lista">
      {p.foto ? (
        <img className="sm-promo-img" src={p.foto} alt="" loading="lazy" />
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
    return <div className="sm-promos-lista">{promos.map(this.renderTarjeta)}</div>;
  }
}
