import React from "react";
import { API_URL } from "./config";

// Carrusel de promociones del comercio elegido. Los estilos (clases "sm-promo...") están en App.jsx.
// Cada comercio es independiente: sin comercio elegido no se muestra nada,
// y con comercio elegido se ven solo sus promociones vigentes.

const FONDOS = [
  "linear-gradient(135deg, #0f5b34 0%, #1f8a50 100%)",
  "linear-gradient(135deg, #c9341f 0%, #f07a3a 100%)",
  "linear-gradient(135deg, #093b22 0%, #3c6e57 100%)",
  "linear-gradient(135deg, #b8860b 0%, #ffd43b 100%)",
];

const fechaCorta = (iso) => (iso ? iso.split("-").reverse().slice(0, 2).join("/") : "");

export default class Promos extends React.Component {
  state = { promos: [] };
  carril = React.createRef();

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
    this.detenerAuto();
  }

  cargar = async () => {
    this.detenerAuto();
    const { comercio } = this.props;
    if (!comercio) {
      this.setState({ promos: [] });
      return;
    }
    const pedido = comercio.id;
    try {
      const res = await fetch(`${API_URL}/promociones/?comercio_id=${pedido}`);
      const datos = await res.json();
      // Si mientras tanto se cambió de comercio, se descarta esta respuesta
      if (this.desmontado || !this.props.comercio || this.props.comercio.id !== pedido) return;
      this.setState({ promos: Array.isArray(datos.promociones) ? datos.promociones : [] }, () => {
        if (this.carril.current) this.carril.current.scrollLeft = 0;
        this.iniciarAuto();
      });
    } catch (e) {
      if (!this.desmontado) this.setState({ promos: [] });
    }
  };

  // Avance automático cada 5 segundos; se detiene en cuanto la persona toca o desliza.
  iniciarAuto = () => {
    if (this.state.promos.length < 2) return;
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    this.auto = setInterval(() => {
      const el = this.carril.current;
      if (!el) return;
      const tarjeta = el.firstElementChild;
      const paso = tarjeta ? tarjeta.getBoundingClientRect().width + 14 : el.clientWidth;
      const alFinal = el.scrollLeft + el.clientWidth >= el.scrollWidth - 4;
      el.scrollTo({ left: alFinal ? 0 : el.scrollLeft + paso, behavior: "smooth" });
    }, 5000);
  };

  detenerAuto = () => {
    if (this.auto) clearInterval(this.auto);
    this.auto = null;
  };

  render() {
    const { promos } = this.state;
    const { comercio } = this.props;
    if (!comercio || promos.length === 0) return null;

    return (
      <section className="sm-promos" aria-label={`Promociones de ${comercio.nombre}`}>
        <div className="sm-promos-head">
          <h2 className="sm-promos-title">🔥 Promociones</h2>
          <span className="sm-promos-sub">de {comercio.nombre}</span>
        </div>

        <div
          className="sm-promos-carril"
          ref={this.carril}
          onPointerDown={this.detenerAuto}
          onTouchStart={this.detenerAuto}
          onWheel={this.detenerAuto}
        >
          {promos.map((p, i) => (
            <article key={p.id} className="sm-promo">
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
          ))}
        </div>
      </section>
    );
  }
}
