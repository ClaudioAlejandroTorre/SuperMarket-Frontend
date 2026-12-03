import React from "react";
import { API_URL } from "./config";
import emblemaImg from "./assets/emblema.png";

// Los estilos están en la hoja global que inyecta App.jsx (clases "sm-...").

const calcularDistanciaKm = (lat1, lon1, lat2, lon2) => {
  const R = 6371;
  const toRad = (value) => (value * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
};

export default class Appi extends React.Component {
  state = {
    token: null,
    ingresandoClave: false,
    claveInput: "",
    resultados: [],
    userLatitud: this.props.userLatitud,
    userLongitud: this.props.userLongitud,
    cargando: true,
    mostrarInputClave: false,
  };

  async componentDidMount() {
    try {
      const token = localStorage.getItem("token");

      if (!token) {
        this.setState({ ingresandoClave: true, cargando: false });
      } else {
        this.setState({ token, cargando: false });
      }

      await this.cargarTrabajadores();
    } catch (error) {
      console.error("❌ Error en componentDidMount:", error);
      this.setState({ cargando: false });
    }
  }

  cargarTrabajadores = async () => {
    const query = this.props.tieneAcceso?.trim();

    try {
      // Con comercio elegido: productos y precios de ESE comercio (endpoint nuevo).
      // Sin comercio: endpoint anterior.
      const { comercioId } = this.props;
      const url = comercioId != null
        ? `${API_URL}/comercios/${comercioId}/productos/${encodeURIComponent(query)}`
        : `${API_URL}/Listo_trabajadoresPorServicio/${encodeURIComponent(query)}`;
      const res = await fetch(url);
      const data = await res.json();
      const lista = data.trabajadores || [];

      const lat1 = parseFloat(this.state.userLatitud);
      const lon1 = parseFloat(this.state.userLongitud);
      const userCoordsValidas = !isNaN(lat1) && !isNaN(lon1);

      const listaCercanos = lista
        .filter((item) => {
          const lat2 = parseFloat(item.Latitud);
          const lon2 = parseFloat(item.Longitud);
          if (!userCoordsValidas || isNaN(lat2) || isNaN(lon2)) {
            return true;
          }
          const distancia = calcularDistanciaKm(lat1, lon1, lat2, lon2);
          return distancia <= 30;
        })
        .map((item, idx) => ({
          uid: `${item.id}_${idx}`,
          idt: item.id,
          nombre: item.nombre,
          penales: item.penales,
          precio: item.precio,
          foto: item.foto,
          whatsapp: item.wsapp,
          token: item.token,
          servicio: query,
        }));

      this.setState({ resultados: listaCercanos });
    } catch (error) {
      console.error("❌ Error en fetch trabajadores:", error);
      alert("Error: No se pudieron cargar los trabajadores.");
    }
  };

  verificarClave = async () => {
    const { claveInput } = this.state;
    if (!claveInput.trim()) {
      alert("Ingresá tu clave única.");
      return;
    }

    try {
      const res = await fetch(`${API_URL}/login_unico/${claveInput.trim()}`);

      if (res.status === 404) {
        alert("Clave no encontrada. Primera instalación: debés registrarte.");
        return;
      }

      if (!res.ok) throw new Error("Error al verificar la clave");

      localStorage.setItem("token", claveInput.trim());
      this.setState({
        token: claveInput.trim(),
        ingresandoClave: false,
        mostrarInputClave: false,
      });

      await this.cargarTrabajadores();
      alert("Bienvenido: Clave verificada con éxito ✅");
    } catch (e) {
      console.log("Error en verificarClave:", e);
      alert("Error: No se pudo conectar al servidor.");
    }
  };

  renderProducto = (item) => {
    if (!item) return null;
    const carritoGlobal = this.props.carrito || {};
    const keyGlobal = `${item.servicio}_${item.uid}`;
    const itemEnCarrito = carritoGlobal[keyGlobal];
    const cantidadEnCarrito = itemEnCarrito ? itemEnCarrito.cantidad : 0;

    return (
      <article
        key={item.uid}
        className={`sm-card${cantidadEnCarrito > 0 ? " sm-card--sel" : ""}`}
      >
        <div className="sm-card-media">
          {item.foto && item.foto.trim() !== "" ? (
            <img src={item.foto} alt={item.nombre} className="sm-card-img" loading="lazy" />
          ) : (
            <img src={emblemaImg} alt="Emblema" className="sm-card-img sm-card-img--default" />
          )}
          <span className="sm-chip">{item.servicio}</span>
          <span className="sm-tag">$ {item.precio}</span>
        </div>

        <div className="sm-card-body">
          <h3 className="sm-card-name">{item.nombre}</h3>
          <p className="sm-card-desc">{item.penales}</p>

          <div className="sm-actions">
            {cantidadEnCarrito === 0 ? (
              <button className="sm-add" onClick={() => this.props.onAgregarUnidad(item)}>
                🛒 Agregar al carrito
              </button>
            ) : (
              <div className="sm-qty">
                <button
                  className="sm-qty-btn sm-qty-btn--menos"
                  aria-label="Quitar una unidad"
                  onClick={() => this.props.onQuitarUnidad(item)}
                >
                  −
                </button>

                <div className="sm-qty-info">
                  <div className="sm-qty-count">
                    🛒 {cantidadEnCarrito} {cantidadEnCarrito === 1 ? "unid." : "unids."}
                  </div>
                  <div className="sm-qty-sub">
                    $ {(itemEnCarrito.precio * cantidadEnCarrito).toLocaleString("es-AR")}
                  </div>
                </div>

                <button
                  className="sm-qty-btn sm-qty-btn--mas"
                  aria-label="Agregar una unidad"
                  onClick={() => this.props.onAgregarUnidad(item)}
                >
                  +
                </button>
              </div>
            )}

            <button className="sm-link" onClick={() => this.props.onVerOpiniones(item.idt)}>
              💬 Opiniones del comercio
            </button>
          </div>
        </div>
      </article>
    );
  };

  render() {
    const { mostrarInputClave, claveInput, resultados } = this.state;

    return (
      <div className="sm-list">
        {mostrarInputClave && (
          <div className="sm-clave">
            <label htmlFor="sm-dni">Ingresá tu DNI:</label>
            <input
              id="sm-dni"
              className="sm-input sm-input--plain"
              value={claveInput}
              onChange={(e) => this.setState({ claveInput: e.target.value })}
            />
            <button className="sm-btn" onClick={this.verificarClave}>Verificar Clave</button>
          </div>
        )}

        {resultados?.length > 0 ? (
          <>
            <div className="sm-list-head">
              <h2 className="sm-list-title">{this.props.tieneAcceso}</h2>
              <span className="sm-list-count">
                {resultados.length} {resultados.length === 1 ? "opción" : "opciones"}
              </span>
            </div>
            <div className="sm-grid">
              {resultados.map((item) => this.renderProducto(item))}
            </div>
          </>
        ) : (
          <div className="sm-empty">
            <span style={{ fontSize: 40 }}>🔍</span>
            <strong>Producto inexistente</strong>
          </div>
        )}
      </div>
    );
  }
}
