import React from "react";
import { API_URL } from "./config";

// Panel del comercio. Se abre con  https://TU-WEB/#propietario
// Usa las variables de color de la hoja global que inyecta App.jsx.
// La seguridad la hace el servidor: acá solo se muestra lo que el servidor permite.

const CLAVE_TOKEN = "sm_prop_token";

const quitarTildes = (str) =>
  (str || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

// Los celulares sacan fotos muy pesadas: se reducen antes de subirlas.
const reducirImagen = (archivo, maxLado = 1200, calidad = 0.85) =>
  new Promise((resolve) => {
    const url = URL.createObjectURL(archivo);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      try {
        const escala = Math.min(1, maxLado / Math.max(img.width, img.height));
        const canvas = document.createElement("canvas");
        canvas.width = Math.round(img.width * escala);
        canvas.height = Math.round(img.height * escala);
        const ctx = canvas.getContext("2d");
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        canvas.toBlob((blob) => resolve(blob || archivo), "image/jpeg", calidad);
      } catch (e) {
        resolve(archivo);
      }
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      resolve(archivo);
    };
    img.src = url;
  });

const CSS = `
.sm-prop { max-width: 920px; margin: 0 auto; padding: 20px 16px 60px; }
.sm-prop-head {
  display: flex; align-items: center; justify-content: space-between; gap: 12px;
  background: var(--hoja, #0f5b34); color: #fff; border-radius: 16px;
  padding: 16px 18px; margin-bottom: 18px;
}
.sm-prop-kicker { font-size: 12px; letter-spacing: .08em; text-transform: uppercase; opacity: .8; }
.sm-prop-head h1 { margin: 2px 0 0; font-family: var(--display, system-ui); font-size: 24px; line-height: 1.1; }
.sm-prop-salir {
  background: transparent; color: #fff; border: 1.5px solid rgba(255,255,255,.7);
  border-radius: 999px; padding: 8px 16px; font-weight: 700; cursor: pointer;
}
.sm-prop-salir:hover { background: rgba(255,255,255,.15); }

.sm-prop-login {
  max-width: 420px; margin: 40px auto; background: var(--blanco, #fff);
  border: 1px solid var(--linea, #dde6df); border-radius: 16px; padding: 24px 20px;
  display: flex; flex-direction: column; gap: 12px;
}
.sm-prop-login h1 { margin: 0 0 4px; font-family: var(--display, system-ui); font-size: 24px; color: var(--hoja-oscuro, #093b22); }
.sm-prop-label { font-size: 13px; font-weight: 700; color: var(--apagado, #5d6e64); }
.sm-prop-campo {
  width: 100%; font: inherit; color: var(--tinta, #12201a);
  background: var(--blanco, #fff); border: 1.5px solid var(--linea, #dde6df);
  border-radius: 10px; padding: 10px 12px;
}
.sm-prop-campo:focus { outline: none; border-color: var(--hoja, #0f5b34); }
textarea.sm-prop-campo { resize: vertical; min-height: 74px; }
.sm-prop-error { color: var(--tomate-oscuro, #c9341f); font-weight: 600; margin: 0; }
.sm-prop-ok { color: var(--hoja, #0f5b34); font-weight: 600; margin: 0; }

.sm-prop-rubro {
  margin: 26px 0 10px; font-family: var(--display, system-ui); font-size: 18px;
  color: var(--hoja-oscuro, #093b22); border-bottom: 2px solid var(--hoja-claro, #e4f1e8); padding-bottom: 6px;
}
.sm-prop-card {
  display: flex; gap: 14px; background: var(--blanco, #fff);
  border: 1px solid var(--linea, #dde6df); border-radius: 14px; padding: 14px; margin-bottom: 12px;
}
.sm-prop-card--sucia { border-color: var(--etiqueta, #ffd43b); box-shadow: 0 0 0 2px rgba(255,212,59,.35); }
.sm-prop-foto { display: flex; flex-direction: column; align-items: center; gap: 8px; width: 104px; flex: none; }
.sm-prop-img {
  width: 104px; height: 104px; object-fit: cover; border-radius: 12px;
  background: var(--hoja-claro, #e4f1e8); display: flex; align-items: center; justify-content: center; font-size: 34px;
}
.sm-prop-btn-foto {
  font: inherit; font-size: 13px; font-weight: 700; cursor: pointer; width: 100%;
  background: var(--hoja-claro, #e4f1e8); color: var(--hoja-oscuro, #093b22);
  border: 1.5px solid var(--hoja, #0f5b34); border-radius: 999px; padding: 6px 8px;
}
.sm-prop-cuerpo { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 8px; }
.sm-prop-nombre { margin: 0; font-family: var(--display, system-ui); font-size: 18px; color: var(--tinta, #12201a); }
.sm-prop-fila { display: flex; align-items: center; gap: 10px; flex-wrap: wrap; }
.sm-prop-precio { display: flex; align-items: center; gap: 6px; font-weight: 700; }
.sm-prop-precio .sm-prop-campo { width: 130px; }
.sm-prop-guardar {
  margin-left: auto; font: inherit; font-weight: 700; cursor: pointer;
  background: var(--hoja, #0f5b34); color: #fff; border: 0; border-radius: 999px; padding: 10px 20px;
}
.sm-prop-guardar:disabled { opacity: .45; cursor: default; }
.sm-prop-quitar {
  font: inherit; font-size: 13px; font-weight: 700; cursor: pointer;
  background: #fff; color: var(--tomate-oscuro, #c9341f);
  border: 1.5px solid var(--tomate, #e8442e); border-radius: 999px; padding: 8px 14px;
}
.sm-prop-quitar:hover { background: var(--tomate, #e8442e); color: #fff; }
.sm-prop-quitar:disabled { opacity: .45; cursor: default; }
.sm-prop-confirma {
  background: #fdecea; border: 1.5px solid var(--tomate, #e8442e); border-radius: 12px;
  padding: 10px 12px; display: flex; flex-direction: column; gap: 10px;
}
.sm-prop-confirma p { margin: 0; font-weight: 600; color: var(--tinta, #12201a); }
.sm-prop-confirma-btns { display: flex; gap: 8px; flex-wrap: wrap; }
.sm-prop-si {
  font: inherit; font-weight: 700; cursor: pointer; border: 0; border-radius: 999px;
  background: var(--tomate, #e8442e); color: #fff; padding: 9px 16px;
}
.sm-prop-si:disabled { opacity: .6; cursor: default; }
.sm-prop-barra { display: flex; gap: 10px; align-items: center; margin-bottom: 8px; }
.sm-prop-barra .sm-prop-campo { flex: 1; min-width: 0; }
.sm-prop-agregar {
  font: inherit; font-weight: 700; cursor: pointer; white-space: nowrap; flex: none;
  background: var(--tomate, #e8442e); color: #fff; border: 0; border-radius: 999px; padding: 10px 18px;
}
.sm-prop-agregar:hover { background: var(--tomate-oscuro, #c9341f); }
.sm-prop-alta {
  background: var(--blanco, #fff); border: 2px solid var(--hoja, #0f5b34); border-radius: 16px;
  padding: 16px; margin: 4px 0 16px; display: flex; flex-direction: column; gap: 10px;
}
.sm-prop-alta h2 { margin: 0; font-family: var(--display, system-ui); font-size: 20px; color: var(--hoja-oscuro, #093b22); }
.sm-prop-cat { display: flex; flex-direction: column; gap: 6px; max-height: 260px; overflow-y: auto; }
.sm-prop-cat-item {
  display: flex; align-items: center; gap: 10px; text-align: left; font: inherit; cursor: pointer;
  background: var(--papel, #f5f8f4); border: 1.5px solid transparent; border-radius: 10px; padding: 8px 10px;
}
.sm-prop-cat-item img, .sm-prop-cat-item .sm-prop-cat-sin {
  width: 40px; height: 40px; border-radius: 8px; object-fit: cover; flex: none;
  background: var(--hoja-claro, #e4f1e8); display: flex; align-items: center; justify-content: center;
}
.sm-prop-cat-item small { display: block; color: var(--apagado, #5d6e64); font-size: 12px; }
.sm-prop-cat-item--sel { border-color: var(--hoja, #0f5b34); background: var(--hoja-claro, #e4f1e8); }
.sm-prop-cat-item:disabled { opacity: .5; cursor: default; }
.sm-prop-alta-btns { display: flex; gap: 8px; flex-wrap: wrap; }
.sm-prop-no {
  font: inherit; font-weight: 700; cursor: pointer; border-radius: 999px;
  background: #fff; color: var(--tinta, #12201a); border: 1.5px solid var(--linea, #dde6df); padding: 9px 16px;
}
@media (max-width: 560px) {
  .sm-prop-card { flex-direction: column; }
  .sm-prop-foto { flex-direction: row; width: 100%; }
  .sm-prop-btn-foto { width: auto; padding: 8px 14px; }
}
`;

class TarjetaProducto extends React.Component {
  constructor(props) {
    super(props);
    this.inputArchivo = React.createRef();
    this.state = {
      descripcion: props.producto.descripcion,
      precio: props.producto.precio,
      archivo: null,
      vista: null,
      guardando: false,
      mensaje: null,
      confirmando: false,
      quitando: false,
    };
  }

  quitar = async () => {
    const { producto, onQuitar } = this.props;
    this.setState({ quitando: true, mensaje: null });
    try {
      await onQuitar(producto); // si sale bien, la tarjeta desaparece de la lista
    } catch (error) {
      this.setState({
        quitando: false,
        confirmando: false,
        mensaje: { tipo: "error", texto: "⚠️ " + (error.message || "No se pudo quitar") },
      });
    }
  };

  componentWillUnmount() {
    if (this.state.vista) URL.revokeObjectURL(this.state.vista);
  }

  elegirArchivo = (e) => {
    const archivo = e.target.files && e.target.files[0];
    e.target.value = "";
    if (!archivo) return;
    if (this.state.vista) URL.revokeObjectURL(this.state.vista);
    this.setState({ archivo, vista: URL.createObjectURL(archivo), mensaje: null });
  };

  guardar = async () => {
    const { producto, onGuardar } = this.props;
    const { descripcion, precio, archivo } = this.state;

    const cambios = {};
    if (descripcion !== producto.descripcion) cambios.descripcion = descripcion;
    if (precio !== producto.precio) cambios.precio = precio;
    if (archivo) cambios.archivo = archivo;

    this.setState({ guardando: true, mensaje: null });
    try {
      const guardado = await onGuardar(producto, cambios);
      if (this.state.vista) URL.revokeObjectURL(this.state.vista);
      this.setState({
        guardando: false,
        archivo: null,
        vista: null,
        descripcion: guardado.descripcion,
        precio: guardado.precio,
        mensaje: { tipo: "ok", texto: "✅ Guardado" },
      });
    } catch (error) {
      this.setState({
        guardando: false,
        mensaje: { tipo: "error", texto: "⚠️ " + (error.message || "No se pudo guardar") },
      });
    }
  };

  render() {
    const { producto } = this.props;
    const { descripcion, precio, archivo, vista, guardando, mensaje, confirmando, quitando } = this.state;
    const sucia =
      descripcion !== producto.descripcion || precio !== producto.precio || !!archivo;
    const imagen = vista || producto.foto;

    return (
      <article className={`sm-prop-card${sucia ? " sm-prop-card--sucia" : ""}`}>
        <div className="sm-prop-foto">
          {imagen ? (
            <img className="sm-prop-img" src={imagen} alt={producto.nombre} />
          ) : (
            <div className="sm-prop-img" aria-hidden="true">🖼️</div>
          )}
          <button
            type="button"
            className="sm-prop-btn-foto"
            onClick={() => this.inputArchivo.current && this.inputArchivo.current.click()}
            disabled={guardando}
          >
            📷 {imagen ? "Cambiar foto" : "Elegir foto"}
          </button>
          <input
            ref={this.inputArchivo}
            type="file"
            accept="image/*"
            style={{ display: "none" }}
            onChange={this.elegirArchivo}
          />
        </div>

        <div className="sm-prop-cuerpo">
          <h3 className="sm-prop-nombre">{producto.nombre}</h3>

          <label className="sm-prop-label" htmlFor={`desc-${producto.id}`}>Descripción</label>
          <textarea
            id={`desc-${producto.id}`}
            className="sm-prop-campo"
            maxLength={300}
            value={descripcion}
            onChange={(e) => this.setState({ descripcion: e.target.value, mensaje: null })}
          />

          <div className="sm-prop-fila">
            <label className="sm-prop-precio" htmlFor={`precio-${producto.id}`}>
              Precio $
              <input
                id={`precio-${producto.id}`}
                className="sm-prop-campo"
                inputMode="decimal"
                value={precio}
                onChange={(e) => this.setState({ precio: e.target.value, mensaje: null })}
              />
            </label>
            <button
              type="button"
              className="sm-prop-guardar"
              onClick={this.guardar}
              disabled={!sucia || guardando}
            >
              {guardando ? "Guardando..." : "Guardar cambios"}
            </button>
            {!confirmando && (
              <button
                type="button"
                className="sm-prop-quitar"
                onClick={() => this.setState({ confirmando: true, mensaje: null })}
                disabled={guardando}
              >
                🗑️ Quitar
              </button>
            )}
          </div>

          {confirmando && (
            <div className="sm-prop-confirma" role="alert">
              <p>
                ¿Quitar <strong>{producto.nombre}</strong> de tu comercio? Se borran tu precio,
                tu descripción y tu foto de este producto. No se puede deshacer.
              </p>
              <div className="sm-prop-confirma-btns">
                <button type="button" className="sm-prop-si" onClick={this.quitar} disabled={quitando}>
                  {quitando ? "Quitando..." : "Sí, quitar"}
                </button>
                <button
                  type="button"
                  className="sm-prop-no"
                  onClick={() => this.setState({ confirmando: false })}
                  disabled={quitando}
                >
                  Cancelar
                </button>
              </div>
            </div>
          )}

          {archivo && !guardando && !mensaje && (
            <p className="sm-prop-label" style={{ margin: 0 }}>
              La foto nueva se sube al tocar “Guardar cambios”.
            </p>
          )}
          {mensaje && (
            <p className={mensaje.tipo === "ok" ? "sm-prop-ok" : "sm-prop-error"}>{mensaje.texto}</p>
          )}
        </div>
      </article>
    );
  }
}

// ---------- Formulario de alta (etapa 2) ----------
const NUEVO = "nuevo";

class FormAlta extends React.Component {
  constructor(props) {
    super(props);
    this.inputArchivo = React.createRef();
    this.state = {
      rubros: [],
      cargandoRubros: true,
      servicioId: "",
      catalogo: [],
      cargandoCatalogo: false,
      buscar: "",
      elegido: null, // id de producto del catálogo, o NUEVO
      nombre: "",
      descripcion: "",
      precio: "",
      archivo: null,
      vista: null,
      enviando: false,
      error: "",
    };
  }

  async componentDidMount() {
    try {
      const datos = await this.props.pedir("/propietario/catalogo/rubros");
      this.setState({ rubros: datos.rubros || [], cargandoRubros: false });
    } catch (e) {
      this.setState({ cargandoRubros: false, error: "No se pudieron cargar los rubros." });
    }
  }

  componentWillUnmount() {
    if (this.state.vista) URL.revokeObjectURL(this.state.vista);
  }

  elegirRubro = async (servicioId) => {
    this.setState({
      servicioId, catalogo: [], elegido: null, buscar: "",
      nombre: "", descripcion: "", error: "", cargandoCatalogo: !!servicioId,
    });
    if (!servicioId) return;
    try {
      const datos = await this.props.pedir(`/propietario/catalogo/${servicioId}`);
      // Puede haber llegado otra elección mientras tanto
      if (this.state.servicioId === servicioId) {
        const catalogo = datos.productos || [];
        const hayDisponibles = catalogo.some((p) => !p.ya_lo_vendo);
        this.setState({
          catalogo,
          cargandoCatalogo: false,
          elegido: hayDisponibles ? null : NUEVO,
        });
      }
    } catch (e) {
      this.setState({ cargandoCatalogo: false, error: "No se pudo cargar el catálogo del rubro." });
    }
  };

  elegirProducto = (p) => {
    if (p === NUEVO) {
      this.setState({ elegido: NUEVO, descripcion: "", error: "" });
    } else {
      this.setState({ elegido: p.id, descripcion: p.descripcion || "", error: "" });
    }
  };

  elegirArchivo = (e) => {
    const archivo = e.target.files && e.target.files[0];
    e.target.value = "";
    if (!archivo) return;
    if (this.state.vista) URL.revokeObjectURL(this.state.vista);
    this.setState({ archivo, vista: URL.createObjectURL(archivo) });
  };

  enviar = async (e) => {
    if (e) e.preventDefault();
    const { servicioId, elegido, nombre, descripcion, precio, archivo } = this.state;
    if (!servicioId) return this.setState({ error: "Elegí el rubro." });
    if (elegido === null) return this.setState({ error: "Elegí un producto de la lista o “Producto nuevo”." });
    if (elegido === NUEVO && !nombre.trim()) return this.setState({ error: "Escribí el nombre del producto." });
    if (!descripcion.trim()) return this.setState({ error: "Escribí una descripción." });
    if (!precio.trim()) return this.setState({ error: "Escribí el precio." });

    const cuerpo = { servicio_id: Number(servicioId), descripcion, precio };
    if (elegido === NUEVO) cuerpo.nombre = nombre;
    else cuerpo.trabajador_id = elegido;

    this.setState({ enviando: true, error: "" });
    try {
      const datos = await this.props.pedir("/propietario/productos", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(cuerpo),
      });
      await this.props.onListo(datos.id, archivo);
    } catch (error) {
      this.setState({ enviando: false, error: error.message || "No se pudo agregar." });
    }
  };

  render() {
    const {
      rubros, cargandoRubros, servicioId, catalogo, cargandoCatalogo, buscar, elegido,
      nombre, descripcion, precio, vista, enviando, error,
    } = this.state;

    const b = quitarTildes(buscar.trim());
    const visibles = b ? catalogo.filter((p) => quitarTildes(`${p.nombre} ${p.descripcion}`).includes(b)) : catalogo;

    return (
      <form className="sm-prop-alta" onSubmit={this.enviar}>
        <h2>➕ Agregar producto</h2>

        <label className="sm-prop-label" htmlFor="alta-rubro">1. Rubro</label>
        <select
          id="alta-rubro"
          className="sm-prop-campo"
          value={servicioId}
          disabled={cargandoRubros || enviando}
          onChange={(e) => this.elegirRubro(e.target.value)}
        >
          <option value="">{cargandoRubros ? "Cargando..." : "Elegí el rubro"}</option>
          {rubros.map((r) => (
            <option key={r.id} value={r.id}>{r.titulo}</option>
          ))}
        </select>

        {servicioId && (
          <>
            <span className="sm-prop-label">2. Producto</span>
            {cargandoCatalogo ? (
              <p className="sm-prop-label" style={{ margin: 0 }}>Cargando productos del rubro...</p>
            ) : (
              <>
                {catalogo.length > 6 && (
                  <input
                    className="sm-prop-campo"
                    placeholder="Buscar en el rubro"
                    value={buscar}
                    onChange={(e) => this.setState({ buscar: e.target.value })}
                  />
                )}
                <div className="sm-prop-cat">
                  {visibles.map((p) => (
                    <button
                      type="button"
                      key={p.id}
                      className={`sm-prop-cat-item${elegido === p.id ? " sm-prop-cat-item--sel" : ""}`}
                      disabled={p.ya_lo_vendo || enviando}
                      onClick={() => this.elegirProducto(p)}
                    >
                      {p.foto ? <img src={p.foto} alt="" /> : <span className="sm-prop-cat-sin">🖼️</span>}
                      <span>
                        {p.nombre}
                        <small>{p.ya_lo_vendo ? "Ya está en tu comercio" : p.descripcion}</small>
                      </span>
                    </button>
                  ))}
                  <button
                    type="button"
                    className={`sm-prop-cat-item${elegido === NUEVO ? " sm-prop-cat-item--sel" : ""}`}
                    disabled={enviando}
                    onClick={() => this.elegirProducto(NUEVO)}
                  >
                    <span className="sm-prop-cat-sin">✳️</span>
                    <span>
                      Producto nuevo
                      <small>No está en la lista: lo creo yo</small>
                    </span>
                  </button>
                </div>
              </>
            )}
          </>
        )}

        {elegido !== null && (
          <>
            <span className="sm-prop-label">3. Datos en tu comercio</span>
            {elegido === NUEVO && (
              <>
                <label className="sm-prop-label" htmlFor="alta-nombre">Nombre (obligatorio)</label>
                <input
                  id="alta-nombre"
                  className="sm-prop-campo"
                  placeholder="Ej.: Villa del Sur 2 L"
                  maxLength={80}
                  required
                  value={nombre}
                  onChange={(e) => this.setState({ nombre: e.target.value, error: "" })}
                />
              </>
            )}
            <label className="sm-prop-label" htmlFor="alta-desc">
              Descripción (obligatoria) · {descripcion.length}/300
            </label>
            <textarea
              id="alta-desc"
              className="sm-prop-campo"
              placeholder="Ej.: Agua mineral sin gas, botella de 2 litros"
              maxLength={300}
              required
              value={descripcion}
              onChange={(e) => this.setState({ descripcion: e.target.value, error: "" })}
            />
            <label className="sm-prop-label" htmlFor="alta-precio">Precio (obligatorio)</label>
            <label className="sm-prop-precio">
              $
              <input
                id="alta-precio"
                className="sm-prop-campo"
                inputMode="decimal"
                placeholder="1500"
                required
                value={precio}
                onChange={(e) => this.setState({ precio: e.target.value, error: "" })}
              />
            </label>
            <div className="sm-prop-fila">
              {vista && <img className="sm-prop-img" style={{ width: 64, height: 64 }} src={vista} alt="" />}
              <button
                type="button"
                className="sm-prop-btn-foto"
                style={{ width: "auto", padding: "8px 14px" }}
                onClick={() => this.inputArchivo.current && this.inputArchivo.current.click()}
                disabled={enviando}
              >
                📷 {vista ? "Cambiar foto" : "Foto (opcional)"}
              </button>
              <input
                ref={this.inputArchivo}
                type="file"
                accept="image/*"
                style={{ display: "none" }}
                onChange={this.elegirArchivo}
              />
            </div>
          </>
        )}

        {error && <p className="sm-prop-error">{error}</p>}

        <div className="sm-prop-alta-btns">
          <button type="submit" className="sm-prop-guardar" style={{ marginLeft: 0 }} disabled={enviando || elegido === null}>
            {enviando ? "Agregando..." : "Agregar a mi comercio"}
          </button>
          <button type="button" className="sm-prop-no" onClick={this.props.onCancelar} disabled={enviando}>
            Cancelar
          </button>
        </div>
      </form>
    );
  }
}

export default class Propietario extends React.Component {
  constructor(props) {
    super(props);
    let token = null;
    try { token = sessionStorage.getItem(CLAVE_TOKEN); } catch (e) { /* sin almacenamiento */ }

    this.state = {
      token,
      comercios: [],
      cargandoComercios: !token,
      comercioId: "",
      clave: "",
      ingresando: false,
      errorLogin: "",
      comercio: null,
      productos: [],
      cargando: !!token,
      errorLista: "",
      filtro: "",
      mostrarAlta: false,
      avisoAlta: "",
    };
  }

  componentDidMount() {
    if (this.state.token) this.cargarProductos();
    else this.cargarComercios();
  }

  // ---------- Comunicación con el servidor ----------
  pedir = async (ruta, opciones = {}) => {
    const cabeceras = { ...(opciones.headers || {}) };
    if (this.state.token) cabeceras.Authorization = `Bearer ${this.state.token}`;
    const respuesta = await fetch(`${API_URL}${ruta}`, { ...opciones, headers: cabeceras });

    if (respuesta.status === 401 && this.state.token) {
      this.cerrarSesion("Tu sesión venció. Ingresá de nuevo.");
      throw new Error("Sesión vencida");
    }
    let datos = null;
    try { datos = await respuesta.json(); } catch (e) { /* sin cuerpo */ }
    if (!respuesta.ok) {
      const detalle = datos && datos.detail;
      throw new Error(typeof detalle === "string" ? detalle : "Error del servidor");
    }
    return datos;
  };

  cargarComercios = async () => {
    this.setState({ cargandoComercios: true });
    try {
      const datos = await this.pedir("/comercios/");
      this.setState({ comercios: datos.comercios || [], cargandoComercios: false });
    } catch (e) {
      this.setState({ cargandoComercios: false, errorLogin: "No se pudo cargar la lista de comercios." });
    }
  };

  cargarProductos = async () => {
    this.setState({ cargando: true, errorLista: "" });
    try {
      const datos = await this.pedir("/propietario/productos");
      this.setState({ comercio: datos.comercio, productos: datos.productos || [], cargando: false });
    } catch (e) {
      if (e.message !== "Sesión vencida") {
        this.setState({ cargando: false, errorLista: "No se pudieron cargar los productos." });
      }
    }
  };

  // ---------- Ingreso y salida ----------
  ingresar = async (e) => {
    if (e) e.preventDefault();
    const { comercioId, clave } = this.state;
    if (!comercioId || !clave.trim()) {
      this.setState({ errorLogin: "Elegí tu comercio y escribí tu clave." });
      return;
    }
    this.setState({ ingresando: true, errorLogin: "" });
    try {
      const datos = await this.pedir("/propietario/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ comercio_id: Number(comercioId), clave }),
      });
      try { sessionStorage.setItem(CLAVE_TOKEN, datos.token); } catch (err) { /* sin almacenamiento */ }
      this.setState(
        { token: datos.token, comercio: datos.comercio, clave: "", ingresando: false },
        this.cargarProductos
      );
    } catch (error) {
      this.setState({ ingresando: false, errorLogin: error.message || "No se pudo ingresar." });
    }
  };

  cerrarSesion = (mensaje = "") => {
    try { sessionStorage.removeItem(CLAVE_TOKEN); } catch (e) { /* sin almacenamiento */ }
    this.setState(
      { token: null, comercio: null, productos: [], clave: "", errorLogin: mensaje },
      this.cargarComercios
    );
  };

  salir = async () => {
    try { await this.pedir("/propietario/logout", { method: "POST" }); } catch (e) { /* igual se sale */ }
    this.cerrarSesion("");
  };

  // ---------- Guardar cambios de un producto ----------
  guardarProducto = async (producto, cambios) => {
    let foto = producto.foto;
    let fotoPropia = producto.foto_propia;

    if (cambios.archivo) {
      const reducida = await reducirImagen(cambios.archivo);
      const formulario = new FormData();
      formulario.append("file", reducida, "foto.jpg");
      const subida = await this.pedir(`/propietario/productos/${producto.id}/foto`, {
        method: "POST",
        body: formulario,
      });
      foto = subida.foto;
      fotoPropia = true;
    }

    let descripcion = producto.descripcion;
    let precio = producto.precio;
    if (cambios.descripcion !== undefined || cambios.precio !== undefined) {
      const cuerpo = {};
      if (cambios.descripcion !== undefined) cuerpo.descripcion = cambios.descripcion;
      if (cambios.precio !== undefined) cuerpo.precio = cambios.precio;
      const guardado = await this.pedir(`/propietario/productos/${producto.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(cuerpo),
      });
      descripcion = guardado.descripcion;
      precio = guardado.precio;
    }

    this.setState((estado) => ({
      productos: estado.productos.map((p) =>
        p.id === producto.id ? { ...p, descripcion, precio, foto, foto_propia: fotoPropia } : p
      ),
    }));
    return { descripcion, precio };
  };

  // ---------- Alta de un producto (etapa 2) ----------
  altaLista = async (trabajadorId, archivo) => {
    let aviso = "✅ Producto agregado a tu comercio.";
    if (archivo) {
      try {
        const reducida = await reducirImagen(archivo);
        const formulario = new FormData();
        formulario.append("file", reducida, "foto.jpg");
        await this.pedir(`/propietario/productos/${trabajadorId}/foto`, { method: "POST", body: formulario });
      } catch (e) {
        aviso = "✅ Producto agregado, pero la foto no se pudo subir: probá de nuevo desde su tarjeta.";
      }
    }
    this.setState({ mostrarAlta: false, avisoAlta: aviso, filtro: "" });
    await this.cargarProductos();
  };

  // ---------- Quitar un producto del comercio (etapa 2) ----------
  quitarProducto = async (producto) => {
    await this.pedir(`/propietario/productos/${producto.id}`, { method: "DELETE" });
    this.setState((estado) => ({
      productos: estado.productos.filter((p) => p.id !== producto.id),
    }));
  };

  // ---------- Pantallas ----------
  renderLogin() {
    const { comercios, cargandoComercios, comercioId, clave, ingresando, errorLogin } = this.state;
    return (
      <form className="sm-prop-login" onSubmit={this.ingresar}>
        <h1>Panel del comercio</h1>

        <label className="sm-prop-label" htmlFor="prop-comercio">Tu comercio</label>
        <select
          id="prop-comercio"
          className="sm-prop-campo"
          value={comercioId}
          disabled={cargandoComercios}
          onChange={(e) => this.setState({ comercioId: e.target.value, errorLogin: "" })}
        >
          <option value="">{cargandoComercios ? "Cargando..." : "Elegí tu comercio"}</option>
          {comercios.map((c) => (
            <option key={c.id} value={c.id}>{c.nombre}</option>
          ))}
        </select>

        <label className="sm-prop-label" htmlFor="prop-clave">Tu clave</label>
        <input
          id="prop-clave"
          className="sm-prop-campo"
          type="password"
          autoComplete="current-password"
          value={clave}
          onChange={(e) => this.setState({ clave: e.target.value, errorLogin: "" })}
        />

        {errorLogin && <p className="sm-prop-error">{errorLogin}</p>}

        <button className="sm-btn" type="submit" disabled={ingresando}>
          {ingresando ? "Ingresando..." : "Ingresar"}
        </button>
      </form>
    );
  }

  renderLista() {
    const { comercio, productos, cargando, errorLista, filtro, mostrarAlta, avisoAlta } = this.state;

    if (cargando) {
      return (
        <div className="sm-block">
          <div className="sm-spinner" />
          <p className="sm-status--muted" style={{ margin: 0 }}>Cargando tus productos...</p>
        </div>
      );
    }
    if (errorLista) {
      return (
        <div className="sm-block">
          <p>{errorLista}</p>
          <button className="sm-btn" onClick={this.cargarProductos}>Reintentar</button>
        </div>
      );
    }

    const buscado = quitarTildes(filtro.trim());
    const visibles = buscado
      ? productos.filter((p) =>
          quitarTildes(`${p.nombre} ${p.rubro} ${p.descripcion}`).includes(buscado)
        )
      : productos;

    let rubroActual = null;
    return (
      <>
        <header className="sm-prop-head">
          <div>
            <span className="sm-prop-kicker">Panel del comercio</span>
            <h1>{comercio ? comercio.nombre : ""}</h1>
          </div>
          <button className="sm-prop-salir" onClick={this.salir}>Salir</button>
        </header>

        {mostrarAlta ? (
          <FormAlta
            pedir={this.pedir}
            onListo={this.altaLista}
            onCancelar={() => this.setState({ mostrarAlta: false })}
          />
        ) : (
          <div className="sm-prop-barra">
            <input
              className="sm-prop-campo"
              placeholder="Buscar por nombre, rubro o descripción"
              value={filtro}
              onChange={(e) => this.setState({ filtro: e.target.value })}
            />
            <button
              type="button"
              className="sm-prop-agregar"
              onClick={() => this.setState({ mostrarAlta: true, avisoAlta: "" })}
            >
              ➕ Agregar
            </button>
          </div>
        )}
        {avisoAlta && <p className="sm-prop-ok">{avisoAlta}</p>}
        <p className="sm-prop-label" style={{ margin: "8px 0 0" }}>
          {visibles.length} {visibles.length === 1 ? "producto" : "productos"}
        </p>

        {visibles.map((p) => {
          const encabezado = p.rubro !== rubroActual;
          rubroActual = p.rubro;
          return (
            <React.Fragment key={p.id}>
              {encabezado && <h2 className="sm-prop-rubro">{p.rubro}</h2>}
              <TarjetaProducto producto={p} onGuardar={this.guardarProducto} onQuitar={this.quitarProducto} />
            </React.Fragment>
          );
        })}
      </>
    );
  }

  render() {
    return (
      <div className="sm-prop">
        <style>{CSS}</style>
        {this.state.token ? this.renderLista() : this.renderLogin()}
      </div>
    );
  }
}
