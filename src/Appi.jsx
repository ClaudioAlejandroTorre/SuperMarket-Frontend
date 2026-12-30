import React from "react";
import { API_URL } from "./config";
import emblemaImg from "./assets/emblema.png";

// Los estilos están en la hoja global que inyecta App.jsx (clases "sm-...").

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

// Marca en amarillo las palabras que empiezan con lo buscado (sin importar tildes ni mayúsculas)
const resaltarTexto = (texto, buscado) => {
  const tokens = normalizar(buscado).split(/[^a-z0-9]+/).filter((t) => t && !RELLENO.has(t));
  if (!texto || tokens.length === 0) return texto;
  return String(texto).split(/([\p{L}\p{N}]+)/u).map((parte, i) => {
    const n = normalizar(parte);
    return n && tokens.some((t) => n.startsWith(t)) ? (
      <mark key={i} style={{ background: "#ffe066", color: "inherit", padding: "0 2px", borderRadius: 3 }}>{parte}</mark>
    ) : (
      parte
    );
  });
};

// Tarjeta de un producto con su botón de carrito.
// "resaltar": en los resultados del buscador se ve la descripción completa con la palabra buscada marcada.
export function ProductoCard({ item, carrito, onAgregarUnidad, onQuitarUnidad, resaltar }) {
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
        <h3 className="sm-card-name">{resaltar ? resaltarTexto(item.nombre, resaltar) : item.nombre}</h3>
        {resaltar ? (
          <p className="sm-card-desc" style={{ display: "block", WebkitLineClamp: "unset", overflow: "visible" }}>
            {resaltarTexto(item.penales, resaltar)}
          </p>
        ) : (
          <p className="sm-card-desc">{item.penales}</p>
        )}

        <div className="sm-actions">
          {cantidadEnCarrito === 0 ? (
            <button className="sm-add" onClick={() => onAgregarUnidad(item)} aria-label={`Agregar ${item.nombre} al carrito`}>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <circle cx="6" cy="19" r="2" />
                <circle cx="17" cy="19" r="2" />
                <path d="M17 17H6V3H4" />
                <path d="M6 5l14 1-1 7H6" />
              </svg>
              Agregar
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


// Fila compacta (lista de un rubro): foto chica, nombre, hasta 3 líneas de descripción, precio y carrito.
// Al tocar la foto se ve en grande.
export function ProductoFila({ item, carrito, onAgregarUnidad, onQuitarUnidad, resaltar }) {
  const [fotoGrande, setFotoGrande] = React.useState(false);
  const [zoom, setZoom] = React.useState(false);
  const cerrarFoto = () => { setFotoGrande(false); setZoom(false); };
  if (!item) return null;
  const keyGlobal = `${item.servicio}_${item.uid}`;
  const itemEnCarrito = (carrito || {})[keyGlobal];
  const cantidad = itemEnCarrito ? itemEnCarrito.cantidad : 0;
  const tieneFoto = item.foto && item.foto.trim() !== "";
  const cart = (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="6" cy="19" r="2" /><circle cx="17" cy="19" r="2" />
      <path d="M17 17H6V3H4" /><path d="M6 5l14 1-1 7H6" />
    </svg>
  );
  return (
    <article className={`sm-fila${cantidad > 0 ? " sm-fila--sel" : ""}`}>
      <button
        type="button"
        className="sm-fila-fotobtn"
        onClick={() => tieneFoto && setFotoGrande(true)}
        aria-label={tieneFoto ? `Ver foto de ${item.nombre}` : item.nombre}
      >
        <img
          src={tieneFoto ? item.foto : emblemaImg}
          alt={item.nombre}
          className={`sm-fila-foto${tieneFoto ? "" : " sm-fila-foto--default"}`}
          loading="lazy"
        />
        {/* Lupa: indica que la foto se puede agrandar */}
        {tieneFoto && (
          <span className="sm-fila-lupa" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round">
              <circle cx="10.5" cy="10.5" r="6" /><path d="M15 15l5 5" /><path d="M10.5 8v5M8 10.5h5" />
            </svg>
          </span>
        )}
      </button>
      <div className="sm-fila-txt">
        <h3>{resaltar ? resaltarTexto(item.nombre, resaltar) : item.nombre}</h3>
        {item.penales && <p>{resaltar ? resaltarTexto(item.penales, resaltar) : item.penales}</p>}
        <strong>$ {item.precio}</strong>
      </div>
      {cantidad === 0 ? (
        <button className="sm-add sm-add--fila" onClick={() => onAgregarUnidad(item)} aria-label={`Agregar ${item.nombre} al carrito`}>
          {cart}
        </button>
      ) : (
        <div className="sm-fila-qty">
          <button className="sm-qty-btn sm-qty-btn--menos" aria-label="Quitar una unidad" onClick={() => onQuitarUnidad(item)}>−</button>
          <span className="sm-fila-cant">{cantidad}</span>
          <button className="sm-qty-btn sm-qty-btn--mas" aria-label="Agregar una unidad" onClick={() => onAgregarUnidad(item)}>+</button>
        </div>
      )}
      {fotoGrande && (
        <div className="sm-foto-grande" role="dialog" aria-modal="true" onClick={cerrarFoto}>
          {/* Tocar la foto acerca o aleja; con la foto acercada se recorre deslizando el dedo */}
          <div
            ref={(el) => {
              // Al acercar, se arranca mirando el centro de la foto
              if (el && zoom && !el.dataset.centrado) {
                el.dataset.centrado = "1";
                requestAnimationFrame(() => {
                  el.scrollLeft = (el.scrollWidth - el.clientWidth) / 2;
                  el.scrollTop = (el.scrollHeight - el.clientHeight) / 2;
                });
              }
              if (el && !zoom) delete el.dataset.centrado;
            }}
            className={`sm-foto-marco${zoom ? " sm-foto-marco--zoom" : ""}`}
            onClick={(e) => { e.stopPropagation(); setZoom((z) => !z); }}
          >
            <img src={item.foto} alt={item.nombre} />
          </div>
          <span>{item.nombre} · $ {item.precio}</span>
          <small className="sm-foto-ayuda">{zoom ? "Tocá la foto para alejar" : "Tocá la foto para acercar"}</small>
          <button type="button" aria-label="Cerrar" onClick={(e) => { e.stopPropagation(); cerrarFoto(); }}>✕</button>
        </div>
      )}
    </article>
  );
}

export const CSS_FILA = `
.sm-lista { display: flex; flex-direction: column; gap: 8px; padding-top: 6px; }
.sm-fila { display: flex; align-items: center; gap: 10px; background: #fff; border-radius: 12px; padding: 8px; box-shadow: 0 1px 3px rgba(0,0,0,.08); }
.sm-fila--sel { box-shadow: 0 0 0 2.5px var(--hoja); }
.sm-fila-fotobtn { position: relative; border: 0; padding: 0; background: none; flex: none; cursor: pointer; line-height: 0; }
.sm-fila-lupa { position: absolute; right: -4px; bottom: -4px; width: 26px; height: 26px; border-radius: 50%; background: var(--hoja); color: #fff; display: flex; align-items: center; justify-content: center; box-shadow: 0 1px 4px rgba(0,0,0,.3); border: 2px solid #fff; }
.sm-fila-lupa svg { width: 15px; height: 15px; }
.sm-fila-foto { width: 64px; height: 64px; border-radius: 10px; object-fit: cover; display: block; background: #f2f5f3; }
.sm-fila-foto--default { object-fit: contain; padding: 10px; box-sizing: border-box; }
.sm-fila-txt { flex: 1; min-width: 0; }
.sm-fila-txt h3 { margin: 0; font-family: var(--display); font-weight: 700; font-size: 15px; line-height: 1.2; }
.sm-fila-txt p { margin: 2px 0 3px; font-size: 12.5px; line-height: 1.3; color: var(--apagado); display: -webkit-box; -webkit-box-orient: vertical; -webkit-line-clamp: 3; overflow: hidden; }
.sm-fila-txt strong { font-size: 15px; color: var(--hoja-oscuro); }
.sm-add.sm-add--fila { min-width: 48px; width: 48px; height: 44px; padding: 0; align-self: center; flex: none; }
.sm-fila-qty { display: flex; align-items: center; gap: 4px; flex: none; }
.sm-fila-qty .sm-qty-btn { width: 36px; height: 40px; }
.sm-fila-cant { min-width: 22px; text-align: center; font-weight: 800; font-size: 16px; color: var(--hoja-oscuro); }
.sm-foto-grande { position: fixed; inset: 0; z-index: 1000; background: rgba(0,0,0,.85); display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 12px; padding: 20px; }
.sm-foto-marco { max-width: 100%; max-height: 72vh; overflow: hidden; border-radius: 12px; cursor: zoom-in; -webkit-overflow-scrolling: touch; }
.sm-foto-marco img { display: block; max-width: 100%; max-height: 72vh; object-fit: contain; }
.sm-foto-marco--zoom { width: 100%; height: 72vh; overflow: auto; cursor: zoom-out; background: #000; }
.sm-foto-marco--zoom img { max-width: none; max-height: none; width: 250%; height: auto; }
.sm-foto-ayuda { color: #ddd; font-size: 13px; }
.sm-foto-grande span { color: #fff; font-weight: 700; font-size: 16px; text-align: center; }
.sm-foto-grande button { position: absolute; top: 14px; right: 14px; width: 40px; height: 40px; border-radius: 50%; border: 0; background: #fff; font-size: 18px; font-weight: 700; cursor: pointer; }
`;

export default class Appi extends React.Component {
  state = {
    token: null,
    ingresandoClave: false,
    claveInput: "",
    resultados: [],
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

      // Se muestran todos los productos del comercio (sin filtro por distancia)
      this.setState({ resultados: lista.map((item) => aItem(item, query)) });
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
    // Se muestra el PRIMER grupo con resultados: palabra exacta (nombre o descripción),
    // nombre que empieza igual, descripción que empieza igual y, con varias palabras, también el rubro.
    // Si no coincide ningún producto (se buscó el rubro, ej. "beb" -> Bebidas), se muestra el rubro completo.
    let coincidentes = [];
    if (filtro) {
      for (const nivel of ["exacta", "nombre", "descripcion", "todo"]) {
        if (nivel === "todo" && filtro.split(/\s+/).length < 2) break;
        coincidentes = resultados.filter((item) => coincideProducto(item, filtro, nivel));
        if (coincidentes.length > 0) break;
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
            {/* Lista compacta: entran más productos por pantalla */}
            {(
              <div className="sm-lista">
                <style>{CSS_FILA}</style>
                {visibles.map((item) => (
                  <ProductoFila
                    key={item.uid}
                    item={item}
                    carrito={this.props.carrito}
                    onAgregarUnidad={this.props.onAgregarUnidad}
                    onQuitarUnidad={this.props.onQuitarUnidad}
                    resaltar={filtrando ? filtro : undefined}
                  />
                ))}
              </div>
            )}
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
