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

// Misma regla que el buscador: cada palabra tecleada es el comienzo de alguna palabra
// del nombre o la descripción del producto (sin importar tildes ni mayúsculas).
const RELLENO = new Set([
  "y", "e", "o", "u", "de", "del", "la", "las", "el", "los", "con", "para", "en", "a", "al", "por", "sin",
  "quiero", "busco", "buscando", "necesito", "dame", "hay", "tenes", "tienen", "comprar",
  "pedir", "favor", "me", "un", "una", "unos", "unas", "lo", "mi", "algo", "queria", "quisiera",
]);
const normalizar = (t) =>
  String(t || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

// nivel: "nombre" | "exacta" (palabra exacta en nombre o descripción)
//        | "descripcion" (nombre + descripción) | "todo" (también el rubro)
const coincideProducto = (item, buscado, nivel = "todo") => {
  const partes = normalizar(buscado).split(/[^a-z0-9]+/).filter(Boolean);
  if (partes.length === 0) return true;
  const utiles = partes.length > 1 ? partes.filter((p) => !RELLENO.has(p)) : partes;
  const tokens = utiles.length ? utiles : partes;
  // Igual que el servidor: también cuentan las palabras del rubro (ej.: "yerba taragui")
  const texto =
    nivel === "nombre" ? item.nombre
    : nivel === "descripcion" ? `${item.nombre} ${item.penales}`
    : `${item.nombre} ${item.penales} ${item.servicio}`;
  const palabras = normalizar(texto).split(/[^a-z0-9]+/).filter(Boolean);
  if (nivel === "exacta") {
    const exactas = normalizar(`${item.nombre} ${item.penales}`).split(/[^a-z0-9]+/).filter(Boolean);
    return tokens.every((tok) => exactas.includes(tok));
  }
  return tokens.every((tok) => palabras.some((w) => w.startsWith(tok)));
};

// ---------- Piezas compartidas con el buscador (SelectorOficios) ----------

// Deja solo los productos a 30 km o menos del cliente (si hay coordenadas)
export const filtrarCercanos = (lista, latitud, longitud) => {
  const lat1 = parseFloat(latitud);
  const lon1 = parseFloat(longitud);
  if (isNaN(lat1) || isNaN(lon1)) return lista;
  return lista.filter((item) => {
    const lat2 = parseFloat(item.Latitud);
    const lon2 = parseFloat(item.Longitud);
    if (isNaN(lat2) || isNaN(lon2)) return true;
    return calcularDistanciaKm(lat1, lon1, lat2, lon2) <= 30;
  });
};

// Convierte un producto del servidor al formato que usan la tarjeta y el carrito.
// uid = id del producto: así el mismo producto suma en el carrito venga de donde venga.
export const aItem = (item, servicio) => ({
  uid: `${item.id}`,
  idt: item.id,
  nombre: item.nombre,
  penales: item.penales,
  precio: item.precio,
  foto: item.foto,
  whatsapp: item.wsapp,
  token: item.token,
  servicio: servicio || item.servicio,
});

// Tarjeta de un producto con su botón de carrito
export function ProductoCard({ item, carrito, onAgregarUnidad, onQuitarUnidad }) {
  if (!item) return null;
  const keyGlobal = `${item.servicio}_${item.uid}`;
  const itemEnCarrito = (carrito || {})[keyGlobal];
  const cantidadEnCarrito = itemEnCarrito ? itemEnCarrito.cantidad : 0;

  return (
    <article className={`sm-card${cantidadEnCarrito > 0 ? " sm-card--sel" : ""}`}>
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
            <button className="sm-add" onClick={() => onAgregarUnidad(item)}>
              🛒 Agregar al carrito
            </button>
          ) : (
            <div className="sm-qty">
              <button
                className="sm-qty-btn sm-qty-btn--menos"
                aria-label="Quitar una unidad"
                onClick={() => onQuitarUnidad(item)}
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
                onClick={() => onAgregarUnidad(item)}
              >
                +
              </button>
            </div>
          )}
        </div>
      </div>
    </article>
  );
}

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

      const listaCercanos = filtrarCercanos(lista, this.state.userLatitud, this.state.userLongitud)
        .map((item) => aItem(item, query));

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

  renderProducto = (item) => (
    <ProductoCard
      key={item.uid}
      item={item}
      carrito={this.props.carrito}
      onAgregarUnidad={this.props.onAgregarUnidad}
      onQuitarUnidad={this.props.onQuitarUnidad}
    />
  );

  render() {
    const { mostrarInputClave, claveInput, resultados } = this.state;
    const filtro = (this.props.filtroProducto || "").trim();
    // Se muestran primero los que coinciden por el NOMBRE; si ninguno, por la DESCRIPCIÓN;
    // con varias palabras, también contando el rubro ("yerba taragui").
    // Si no coincide ningún producto (se buscó el rubro, ej. "beb" -> Bebidas), se muestra el rubro completo.
    // Primer grupo: coinciden por el nombre + tienen la PALABRA EXACTA en la descripción ("sal")
    let coincidentes = [];
    if (filtro) {
      const porNombre = resultados.filter((item) => coincideProducto(item, filtro, "nombre"));
      const porExacta = resultados.filter(
        (item) => !porNombre.includes(item) && coincideProducto(item, filtro, "exacta")
      );
      // Primero los que tienen la palabra exacta; después los que solo empiezan igual en el nombre
      const exactos = [...porNombre, ...porExacta].filter((item) => coincideProducto(item, filtro, "exacta"));
      const parciales = porNombre.filter((item) => !exactos.includes(item));
      coincidentes = [...exactos, ...parciales];
      if (coincidentes.length === 0) {
        for (const nivel of ["descripcion", "todo"]) {
          if (nivel === "todo" && filtro.split(/\s+/).length < 2) break;
          coincidentes = resultados.filter((item) => coincideProducto(item, filtro, nivel));
          if (coincidentes.length > 0) break;
        }
      }
    }
    const filtrando = coincidentes.length > 0 && coincidentes.length < resultados.length;
    const visibles = filtrando ? coincidentes : resultados;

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
                {visibles.length} {visibles.length === 1 ? "opción" : "opciones"}
              </span>
            </div>
            {filtrando && (
              <div className="sm-filtro">
                <span>🔍 Coinciden con “{filtro}”</span>
                <button type="button" onClick={this.props.onVerTodo}>
                  Ver todo el rubro ({resultados.length})
                </button>
              </div>
            )}
            <div className="sm-grid">
              {visibles.map((item) => this.renderProducto(item))}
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
