import React from "react";
import { API_URL } from "./config";
import { totalPromo, etiquetaPromo, precioPromoTexto, pesos } from "./Promos";

// Panel del comercio. Se abre con  https://TU-WEB/#propietario
// Usa las variables de color de la hoja global que inyecta App.jsx.
// La seguridad la hace el servidor: acá solo se muestra lo que el servidor permite.

const CLAVE_TOKEN = "sm_prop_token";
const CLAVE_ADMIN = "sm_admin_token";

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
.sm-prop-tabs { display: flex; gap: 8px; margin-bottom: 14px; }
.sm-prop-tabs { flex-wrap: wrap; }
.sm-prop-tab {
  flex: 1; font: inherit; font-weight: 800; cursor: pointer; padding: 11px 12px; border-radius: 12px;
  background: var(--blanco, #fff); color: var(--hoja-oscuro, #093b22); border: 1.5px solid var(--linea, #dde6df);
}
.sm-prop-tab--sel { background: var(--hoja, #0f5b34); color: #fff; border-color: var(--hoja, #0f5b34); }
.sm-prop-promo {
  display: grid; grid-template-columns: 220px 1fr; gap: 16px; align-items: start;
  background: var(--blanco, #fff); border: 1px solid var(--linea, #dde6df); border-radius: 14px;
  padding: 14px; margin-bottom: 12px;
}
.sm-prop-promo--nueva { border: 2px solid var(--hoja, #0f5b34); }
.sm-prop-promo .sm-promo { flex: none; width: 100%; max-width: none; }
.sm-prop-promo-campos { display: flex; flex-direction: column; gap: 8px; min-width: 0; }
.sm-prop-check { display: flex; align-items: center; gap: 8px; font-weight: 700; }
@media (max-width: 620px) { .sm-prop-promo { grid-template-columns: 1fr; } }
.sm-prop-admin-link {
  background: none; border: 0; padding: 4px 0 0; cursor: pointer; font: inherit;
  color: var(--apagado, #5d6e64); font-size: 13px; font-weight: 600; text-decoration: underline;
}
.sm-prop-head--admin { background: #12201a; }
.sm-adm-com {
  background: var(--blanco, #fff); border: 1px solid var(--linea, #dde6df); border-radius: 14px;
  padding: 14px; margin-bottom: 10px; display: flex; flex-direction: column; gap: 8px;
}
.sm-adm-com--off { opacity: .6; }
.sm-adm-com h3 { margin: 0; font-family: var(--display, system-ui); font-size: 18px; }
.sm-adm-meta { display: flex; flex-wrap: wrap; gap: 6px 14px; font-size: 13px; color: var(--apagado, #5d6e64); font-weight: 600; }
.sm-adm-badge { border-radius: 999px; padding: 2px 10px; font-size: 12px; font-weight: 800; }
.sm-adm-badge--on { background: var(--hoja-claro, #e4f1e8); color: var(--hoja-oscuro, #093b22); }
.sm-adm-badge--off { background: #fdecea; color: var(--tomate-oscuro, #c9341f); }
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

// ---------- Administrador: crear y gestionar comercios ----------
class TarjetaComercioAdmin extends React.Component {
  state = { clave: "", mostrarClave: false, slug: "", mostrarSlug: false, guardando: false, mensaje: null };

  cambiar = async (cuerpo, aviso) => {
    this.setState({ guardando: true, mensaje: null });
    try {
      const c = await this.props.pedir(`/admin/comercios/${this.props.comercio.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(cuerpo),
      });
      this.props.onCambiado(c);
      this.setState({ guardando: false, clave: "", mostrarClave: false, mostrarSlug: false, mensaje: { tipo: "ok", texto: aviso } });
    } catch (error) {
      this.setState({ guardando: false, mensaje: { tipo: "error", texto: "⚠️ " + (error.message || "No se pudo guardar") } });
    }
  };

  render() {
    const { comercio: c } = this.props;
    const { clave, mostrarClave, slug, mostrarSlug, guardando, mensaje } = this.state;
    const link = c.slug ? `${window.location.origin}/${c.slug}` : "";
    return (
      <article className={`sm-adm-com${c.activo ? "" : " sm-adm-com--off"}`}>
        <h3>
          {c.nombre}{" "}
          <span className={`sm-adm-badge ${c.activo ? "sm-adm-badge--on" : "sm-adm-badge--off"}`}>
            {c.activo ? "Activo" : "Oculto"}
          </span>
        </h3>
        <div className="sm-adm-meta">
          <span>🛒 {c.productos} {c.productos === 1 ? "producto" : "productos"}</span>
          <span>📲 {c.tiene_whatsapp ? c.whatsapp : "Sin WhatsApp"}</span>
          {c.slug && (
            <span className={`sm-adm-badge ${c.exclusivo ? "sm-adm-badge--on" : "sm-adm-badge--off"}`}>
              {c.exclusivo ? "🔒 Link exclusivo" : "🔓 Link con otros comercios"}
            </span>
          )}
          {(c.direccion || c.localidad) && <span>📍 {[c.direccion, c.localidad].filter(Boolean).join(", ")}</span>}
        </div>
        <div className="sm-adm-meta">
          {link ? (
            <span>🔗 <a href={link} target="_blank" rel="noreferrer">{link.replace(/^https?:\/\//, "")}</a></span>
          ) : (
            <span className="sm-prop-error">🔗 Sin link propio</span>
          )}
        </div>

        <div className="sm-prop-fila">
          <button
            type="button"
            className={c.activo ? "sm-prop-quitar" : "sm-prop-guardar"}
            style={{ marginLeft: 0 }}
            disabled={guardando}
            onClick={() =>
              this.cambiar(
                { activo: !c.activo },
                c.activo ? "✅ Oculto: ya no aparece en la tienda ni puede entrar al panel." : "✅ Activo otra vez."
              )
            }
          >
            {c.activo ? "Ocultar comercio" : "Activar comercio"}
          </button>
          {!mostrarClave && (
            <button type="button" className="sm-prop-no" disabled={guardando} onClick={() => this.setState({ mostrarClave: true, mensaje: null })}>
              🔑 Nueva clave
            </button>
          )}
          {c.slug && (
            <button
              type="button"
              className="sm-prop-no"
              disabled={guardando}
              onClick={() =>
                this.cambiar(
                  { exclusivo: !c.exclusivo },
                  c.exclusivo
                    ? "✅ Link exclusivo desactivado: desde su link, el cliente también puede ver otros comercios."
                    : "✅ Link exclusivo activado: quien entre por su link solo ve este comercio."
                )
              }
            >
              {c.exclusivo ? "🔓 Quitar exclusivo" : "🔒 Hacer exclusivo"}
            </button>
          )}
          {!mostrarSlug && (
            <button type="button" className="sm-prop-no" disabled={guardando}
              onClick={() => this.setState({ mostrarSlug: true, slug: c.slug || "", mensaje: null })}>
              🔗 {c.slug ? "Cambiar link" : "Poner link"}
            </button>
          )}
        </div>

        {mostrarSlug && (
          <div className="sm-prop-fila">
            <span className="sm-prop-label">{window.location.host}/</span>
            <input
              className="sm-prop-campo"
              style={{ flex: 1, minWidth: 140 }}
              placeholder="ej.: hornoparcero"
              maxLength={40}
              value={slug}
              onChange={(e) => this.setState({ slug: e.target.value.toLowerCase().replace(/\s+/g, ""), mensaje: null })}
            />
            <button
              type="button"
              className="sm-prop-guardar"
              style={{ marginLeft: 0 }}
              disabled={guardando || slug.trim().length < 2}
              onClick={() => this.cambiar({ slug }, `✅ Link guardado: ${window.location.host}/${slug}. Si ya lo habían compartido con el link anterior, ese deja de funcionar.`)}
            >
              Guardar link
            </button>
            <button type="button" className="sm-prop-no" disabled={guardando} onClick={() => this.setState({ mostrarSlug: false })}>
              Cancelar
            </button>
          </div>
        )}

        {mostrarClave && (
          <div className="sm-prop-fila">
            <input
              className="sm-prop-campo"
              style={{ flex: 1, minWidth: 160 }}
              placeholder="Clave nueva (mínimo 6)"
              value={clave}
              onChange={(e) => this.setState({ clave: e.target.value, mensaje: null })}
            />
            <button
              type="button"
              className="sm-prop-guardar"
              style={{ marginLeft: 0 }}
              disabled={guardando || !clave.trim()}
              onClick={() => this.cambiar({ clave }, `✅ Clave cambiada. Pasale la nueva a ${c.nombre}.`)}
            >
              Guardar clave
            </button>
            <button type="button" className="sm-prop-no" disabled={guardando} onClick={() => this.setState({ mostrarClave: false, clave: "" })}>
              Cancelar
            </button>
          </div>
        )}
        {mensaje && <p className={mensaje.tipo === "ok" ? "sm-prop-ok" : "sm-prop-error"}>{mensaje.texto}</p>}
      </article>
    );
  }
}

class PanelAdmin extends React.Component {
  state = {
    comercios: [], cargando: true, error: "",
    nombre: "", clave: "", whatsapp: "", direccion: "", localidad: "", slug: "",
    creando: false, mensaje: null,
  };

  componentDidMount() {
    this.cargar();
  }

  pedir = async (ruta, opciones = {}) => {
    const cabeceras = { ...(opciones.headers || {}), Authorization: `Bearer ${this.props.token}` };
    const respuesta = await fetch(`${API_URL}${ruta}`, { ...opciones, headers: cabeceras });
    if (respuesta.status === 401) {
      this.props.onSalir("Tu sesión de administrador venció. Ingresá de nuevo.");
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

  cargar = async () => {
    this.setState({ cargando: true, error: "" });
    try {
      const datos = await this.pedir("/admin/comercios");
      this.setState({ comercios: datos.comercios || [], cargando: false });
    } catch (e) {
      if (e.message !== "Sesión vencida") this.setState({ cargando: false, error: "No se pudieron cargar los comercios." });
    }
  };

  crear = async (e) => {
    if (e) e.preventDefault();
    const { nombre, clave, whatsapp, direccion, localidad, slug } = this.state;
    if (!nombre.trim() || !clave.trim()) {
      this.setState({ mensaje: { tipo: "error", texto: "⚠️ El nombre y la clave son obligatorios." } });
      return;
    }
    this.setState({ creando: true, mensaje: null });
    try {
      const c = await this.pedir("/admin/comercios", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ nombre, clave, whatsapp, direccion, localidad, slug }),
      });
      this.setState((st) => ({
        creando: false,
        comercios: [...st.comercios, c].sort((a, b) => a.nombre.localeCompare(b.nombre)),
        nombre: "", clave: "", whatsapp: "", direccion: "", localidad: "", slug: "",
        mensaje: {
          tipo: "ok",
          texto: `✅ ${c.nombre} creado${c.slug ? ` con el link ${window.location.host}/${c.slug}` : ""}. Pasale su clave para que entre al panel y cargue sus productos.`,
        },
      }));
    } catch (error) {
      this.setState({ creando: false, mensaje: { tipo: "error", texto: "⚠️ " + (error.message || "No se pudo crear") } });
    }
  };

  cambiado = (c) => this.setState((st) => ({ comercios: st.comercios.map((x) => (x.id === c.id ? c : x)) }));

  render() {
    const { comercios, cargando, error, nombre, clave, whatsapp, direccion, localidad, slug, creando, mensaje } = this.state;
    // Sugerencia de link armada con el nombre (igual que hace el servidor si se deja vacío)
    const sugerido = (nombre || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "").slice(0, 40);
    return (
      <>
        <header className="sm-prop-head sm-prop-head--admin">
          <div>
            <span className="sm-prop-kicker">Administración</span>
            <h1>Comercios</h1>
          </div>
          <button className="sm-prop-salir" onClick={() => this.props.onSalir("")}>Salir</button>
        </header>

        <form className="sm-prop-alta" onSubmit={this.crear}>
          <h2>➕ Nuevo comercio</h2>
          <label className="sm-prop-label" htmlFor="ad-nombre">Nombre (obligatorio)</label>
          <input id="ad-nombre" className="sm-prop-campo" maxLength={60} placeholder="Ej.: Almacén Don José"
            value={nombre} onChange={(e) => this.setState({ nombre: e.target.value, mensaje: null })} />
          <label className="sm-prop-label" htmlFor="ad-clave">Clave inicial del panel (obligatoria, mínimo 6)</label>
          <input id="ad-clave" className="sm-prop-campo" maxLength={64} placeholder="Se la pasás al comerciante; después la puede cambiar"
            value={clave} onChange={(e) => this.setState({ clave: e.target.value, mensaje: null })} />
          <label className="sm-prop-label" htmlFor="ad-wa">WhatsApp para pedidos (opcional)</label>
          <input id="ad-wa" className="sm-prop-campo" inputMode="tel" placeholder="Ej.: 221 592-9729"
            value={whatsapp} onChange={(e) => this.setState({ whatsapp: e.target.value, mensaje: null })} />
          <label className="sm-prop-label" htmlFor="ad-dir">Dirección (opcional)</label>
          <input id="ad-dir" className="sm-prop-campo" maxLength={120} placeholder="Ej.: Calle 12 N° 900"
            value={direccion} onChange={(e) => this.setState({ direccion: e.target.value, mensaje: null })} />
          <label className="sm-prop-label" htmlFor="ad-loc">Localidad (opcional)</label>
          <input id="ad-loc" className="sm-prop-campo" maxLength={80} placeholder="Ej.: La Plata"
            value={localidad} onChange={(e) => this.setState({ localidad: e.target.value, mensaje: null })} />
          <label className="sm-prop-label" htmlFor="ad-slug">
            Link propio (opcional): {window.location.host}/{slug || sugerido || "…"}
          </label>
          <input id="ad-slug" className="sm-prop-campo" maxLength={40}
            placeholder={sugerido ? `Si lo dejás vacío queda: ${sugerido}` : "Ej.: almacendonjose"}
            value={slug} onChange={(e) => this.setState({ slug: e.target.value.toLowerCase().replace(/\s+/g, ""), mensaje: null })} />
          <div className="sm-prop-alta-btns">
            <button type="submit" className="sm-prop-guardar" style={{ marginLeft: 0 }} disabled={creando}>
              {creando ? "Creando..." : "Crear comercio"}
            </button>
          </div>
          {mensaje && <p className={mensaje.tipo === "ok" ? "sm-prop-ok" : "sm-prop-error"}>{mensaje.texto}</p>}
        </form>

        <h2 className="sm-prop-rubro">Comercios existentes</h2>
        {cargando ? (
          <div className="sm-block"><div className="sm-spinner" /></div>
        ) : error ? (
          <div className="sm-block">
            <p>{error}</p>
            <button className="sm-btn" onClick={this.cargar}>Reintentar</button>
          </div>
        ) : (
          comercios.map((c) => (
            <TarjetaComercioAdmin key={c.id} comercio={c} pedir={this.pedir} onCambiado={this.cambiado} />
          ))
        )}
      </>
    );
  }
}

// ---------- Mi comercio: WhatsApp, dirección y clave ----------
class PanelComercio extends React.Component {
  state = {
    cargando: true,
    error: "",
    datos: null,
    whatsapp: "",
    direccion: "",
    localidad: "",
    horario: "",
    guardando: false,
    mensaje: null,
    subiendoFoto: false,
    mensajeFoto: null,
    actual: "",
    nueva: "",
    repetir: "",
    cambiando: false,
    mensajeClave: null,
  };

  inputFoto = React.createRef();

  // Link propio del comercio: puertostore.com/<slug>
  linkPropio = () => {
    const slug = this.state.datos && this.state.datos.slug;
    return slug ? `${window.location.origin}/${slug}` : "";
  };

  copiarLink = async () => {
    const link = this.linkPropio();
    if (!link) return;
    try {
      await navigator.clipboard.writeText(link);
      this.setState({ linkCopiado: true });
    } catch (e) {
      window.prompt("Copiá tu link:", link);
    }
    setTimeout(() => this.setState({ linkCopiado: false }), 2500);
  };

  componentDidMount() {
    this.cargar();
  }

  cargar = async () => {
    this.setState({ cargando: true, error: "" });
    try {
      const d = await this.props.pedir("/propietario/comercio");
      this.setState({
        cargando: false, datos: d,
        whatsapp: d.whatsapp, direccion: d.direccion, localidad: d.localidad, horario: d.horario || "",
      });
    } catch (e) {
      if (e.message !== "Sesión vencida") this.setState({ cargando: false, error: "No se pudieron cargar los datos del comercio." });
    }
  };

  guardar = async (e) => {
    if (e) e.preventDefault();
    const { whatsapp, direccion, localidad, horario } = this.state;
    this.setState({ guardando: true, mensaje: null });
    try {
      const d = await this.props.pedir("/propietario/comercio", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ whatsapp, direccion, localidad, horario }),
      });
      this.setState({
        guardando: false, datos: d,
        whatsapp: d.whatsapp, direccion: d.direccion, localidad: d.localidad, horario: d.horario || "",
        mensaje: { tipo: "ok", texto: "✅ Datos guardados" },
      });
    } catch (error) {
      this.setState({ guardando: false, mensaje: { tipo: "error", texto: "⚠️ " + (error.message || "No se pudo guardar") } });
    }
  };

  // Foto o logo del comercio: se sube apenas se elige (no espera a "Guardar datos")
  elegirFoto = async (e) => {
    const archivo = e.target.files && e.target.files[0];
    e.target.value = "";
    if (!archivo) return;
    this.setState({ subiendoFoto: true, mensajeFoto: null });
    try {
      const reducida = await reducirImagen(archivo, 800);
      const formulario = new FormData();
      formulario.append("file", reducida, "logo.jpg");
      const d = await this.props.pedir("/propietario/comercio/foto", { method: "POST", body: formulario });
      this.setState((st) => ({ subiendoFoto: false, datos: { ...st.datos, foto: d.foto }, mensajeFoto: { tipo: "ok", texto: "✅ Foto guardada" } }));
    } catch (error) {
      this.setState({ subiendoFoto: false, mensajeFoto: { tipo: "error", texto: "⚠️ " + (error.message || "No se pudo subir la foto") } });
    }
  };

  quitarFoto = async () => {
    this.setState({ subiendoFoto: true, mensajeFoto: null });
    try {
      const d = await this.props.pedir("/propietario/comercio/foto", { method: "DELETE" });
      this.setState((st) => ({ subiendoFoto: false, datos: { ...st.datos, foto: d.foto }, mensajeFoto: { tipo: "ok", texto: "✅ Foto quitada" } }));
    } catch (error) {
      this.setState({ subiendoFoto: false, mensajeFoto: { tipo: "error", texto: "⚠️ " + (error.message || "No se pudo quitar la foto") } });
    }
  };

  cambiarClave = async (e) => {
    if (e) e.preventDefault();
    const { actual, nueva, repetir } = this.state;
    if (!actual || !nueva) {
      this.setState({ mensajeClave: { tipo: "error", texto: "⚠️ Completá la clave actual y la nueva." } });
      return;
    }
    if (nueva !== repetir) {
      this.setState({ mensajeClave: { tipo: "error", texto: "⚠️ La clave nueva y su repetición no coinciden." } });
      return;
    }
    this.setState({ cambiando: true, mensajeClave: null });
    try {
      await this.props.pedir("/propietario/clave", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ actual, nueva }),
      });
      this.setState({
        cambiando: false, actual: "", nueva: "", repetir: "",
        mensajeClave: { tipo: "ok", texto: "✅ Clave cambiada. La próxima vez ingresá con la nueva." },
      });
    } catch (error) {
      this.setState({ cambiando: false, mensajeClave: { tipo: "error", texto: "⚠️ " + (error.message || "No se pudo cambiar") } });
    }
  };

  render() {
    const {
      cargando, error, datos, whatsapp, direccion, localidad, horario, guardando, mensaje,
      subiendoFoto, mensajeFoto, actual, nueva, repetir, cambiando, mensajeClave,
    } = this.state;

    if (cargando) {
      return (
        <div className="sm-block">
          <div className="sm-spinner" />
          <p className="sm-status--muted" style={{ margin: 0 }}>Cargando datos del comercio...</p>
        </div>
      );
    }
    if (error) {
      return (
        <div className="sm-block">
          <p>{error}</p>
          <button className="sm-btn" onClick={this.cargar}>Reintentar</button>
        </div>
      );
    }

    const foto = datos && datos.foto;
    return (
      <>
        <div className="sm-prop-alta">
          <h2>🏪 Foto o logo del comercio</h2>
          <div className="sm-prop-fila">
            {foto ? (
              <img className="sm-prop-img" style={{ borderRadius: "50%" }} src={foto} alt="Foto del comercio" />
            ) : (
              <div className="sm-prop-img" style={{ borderRadius: "50%" }} aria-hidden="true">🏪</div>
            )}
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              <button
                type="button"
                className="sm-prop-btn-foto"
                style={{ width: "auto", padding: "8px 14px" }}
                onClick={() => this.inputFoto.current && this.inputFoto.current.click()}
                disabled={subiendoFoto}
              >
                📷 {subiendoFoto ? "Subiendo..." : foto ? "Cambiar foto" : "Elegir foto"}
              </button>
              {foto && (
                <button type="button" className="sm-prop-quitar" onClick={this.quitarFoto} disabled={subiendoFoto}>
                  🗑️ Quitar foto
                </button>
              )}
            </div>
            <input ref={this.inputFoto} type="file" accept="image/*" style={{ display: "none" }} onChange={this.elegirFoto} />
          </div>
          <p className="sm-prop-label" style={{ margin: 0 }}>
            Se ve redonda junto al nombre de tu comercio en la tienda. Queda mejor una foto cuadrada del logo o del frente del local.
          </p>
          {mensajeFoto && <p className={mensajeFoto.tipo === "ok" ? "sm-prop-ok" : "sm-prop-error"}>{mensajeFoto.texto}</p>}
        </div>

        {this.linkPropio() && (
          <div className="sm-prop-alta">
            <h2>🔗 Tu link en Puerto Store</h2>
            <p className="sm-prop-label" style={{ margin: 0 }}>
              Compartilo en WhatsApp, Instagram o en un cartel: tus clientes entran directo a tus productos.
            </p>
            <a href={this.linkPropio()} target="_blank" rel="noreferrer" style={{ fontWeight: 700, fontSize: 18, wordBreak: "break-all" }}>
              {this.linkPropio().replace(/^https?:\/\//, "")}
            </a>
            <button type="button" className="sm-btn" onClick={this.copiarLink}>
              {this.state.linkCopiado ? "✅ Link copiado" : "📋 Copiar link"}
            </button>
          </div>
        )}

        <form className="sm-prop-alta" onSubmit={this.guardar}>
          <h2>📲 WhatsApp para pedidos</h2>
          {datos && !datos.tiene_whatsapp && (
            <p className="sm-prop-error">
              Todavía no tenés WhatsApp cargado: tus clientes no pueden enviarte pedidos.
            </p>
          )}
          <label className="sm-prop-label" htmlFor="mc-wa">Número de celular con código de área</label>
          <input
            id="mc-wa"
            className="sm-prop-campo"
            inputMode="tel"
            placeholder="Ej.: 221 592-9729"
            value={whatsapp}
            onChange={(e) => this.setState({ whatsapp: e.target.value, mensaje: null })}
          />
          <p className="sm-prop-label" style={{ margin: 0 }}>
            Podés escribirlo como quieras (con o sin 0, 15, espacios o guiones): se guarda en el formato de WhatsApp.
            Si lo dejás vacío, dejás de recibir pedidos.
          </p>

          <h2 style={{ marginTop: 10 }}>📍 Dirección</h2>
          <label className="sm-prop-label" htmlFor="mc-dir">Calle y número</label>
          <input
            id="mc-dir"
            className="sm-prop-campo"
            maxLength={120}
            placeholder="Ej.: Calle 12 N° 850"
            value={direccion}
            onChange={(e) => this.setState({ direccion: e.target.value, mensaje: null })}
          />
          <label className="sm-prop-label" htmlFor="mc-loc">Localidad</label>
          <input
            id="mc-loc"
            className="sm-prop-campo"
            maxLength={80}
            placeholder="Ej.: La Plata"
            value={localidad}
            onChange={(e) => this.setState({ localidad: e.target.value, mensaje: null })}
          />

          <h2 style={{ marginTop: 10 }}>🕒 Horario de atención</h2>
          <label className="sm-prop-label" htmlFor="mc-hor">Días y horarios · {horario.length}/120</label>
          <input
            id="mc-hor"
            className="sm-prop-campo"
            maxLength={120}
            placeholder="Ej.: Mar a Sáb 10 a 21 · Dom 10:30 a 16 · Lun cerrado"
            value={horario}
            onChange={(e) => this.setState({ horario: e.target.value, mensaje: null })}
          />

          <div className="sm-prop-alta-btns">
            <button type="submit" className="sm-prop-guardar" style={{ marginLeft: 0 }} disabled={guardando}>
              {guardando ? "Guardando..." : "Guardar datos"}
            </button>
          </div>
          {mensaje && <p className={mensaje.tipo === "ok" ? "sm-prop-ok" : "sm-prop-error"}>{mensaje.texto}</p>}
        </form>

        <form className="sm-prop-alta" onSubmit={this.cambiarClave}>
          <h2>🔑 Cambiar la clave del panel</h2>
          <label className="sm-prop-label" htmlFor="mc-actual">Clave actual</label>
          <input
            id="mc-actual"
            type="password"
            autoComplete="current-password"
            className="sm-prop-campo"
            value={actual}
            onChange={(e) => this.setState({ actual: e.target.value, mensajeClave: null })}
          />
          <label className="sm-prop-label" htmlFor="mc-nueva">Clave nueva (mínimo 6 caracteres)</label>
          <input
            id="mc-nueva"
            type="password"
            autoComplete="new-password"
            className="sm-prop-campo"
            value={nueva}
            onChange={(e) => this.setState({ nueva: e.target.value, mensajeClave: null })}
          />
          <label className="sm-prop-label" htmlFor="mc-repetir">Repetí la clave nueva</label>
          <input
            id="mc-repetir"
            type="password"
            autoComplete="new-password"
            className="sm-prop-campo"
            value={repetir}
            onChange={(e) => this.setState({ repetir: e.target.value, mensajeClave: null })}
          />
          <p className="sm-prop-label" style={{ margin: 0 }}>
            No distingue mayúsculas, espacios ni guiones. Al cambiarla se cierran las otras sesiones abiertas.
          </p>
          <div className="sm-prop-alta-btns">
            <button type="submit" className="sm-prop-guardar" style={{ marginLeft: 0 }} disabled={cambiando}>
              {cambiando ? "Cambiando..." : "Cambiar clave"}
            </button>
          </div>
          {mensajeClave && (
            <p className={mensajeClave.tipo === "ok" ? "sm-prop-ok" : "sm-prop-error"}>{mensajeClave.texto}</p>
          )}
        </form>
      </>
    );
  }
}

// ---------- Promociones del comercio ----------
const MAX_PROMOS = 6;

// Tipos de promo (la misma regla la aplica el servidor al cobrar)
const TIPOS_PROMO = [
  { id: "precio", texto: "Precio especial" },
  { id: "descuento", texto: "% de descuento" },
  { id: "nxm", texto: "Llevá N y pagá M (2x1, 3x2…)" },
  { id: "segunda", texto: "% de descuento en la 2.ª unidad" },
  { id: "combo", texto: "Combo: N unidades por un precio" },
];
const VALORES_INICIALES = {
  precio: ["", ""], descuento: ["20", ""], nxm: ["3", "2"], segunda: ["50", ""], combo: ["6", ""],
};
const numero = (x) => {
  const n = parseFloat(String(x == null ? "" : x).replace(",", "."));
  return Number.isFinite(n) ? n : null;
};
const tituloAutomatico = (tipo, v1, v2, producto) => {
  if (!producto) return "";
  const p = { tipo, v1: numero(v1), v2: numero(v2) };
  if (tipo === "precio") return `${producto} a ${pesos(p.v1).replace("$ ", "$")}`.slice(0, 60);
  if (tipo === "segunda") return `${etiquetaPromo(p)}: ${producto}`.slice(0, 60);
  if (tipo === "combo") return `Combo: ${p.v1} ${producto} por ${pesos(p.v2).replace("$ ", "$")}`.slice(0, 60);
  return `${etiquetaPromo(p)} en ${producto}`.slice(0, 60);
};

class TarjetaPromo extends React.Component {
  constructor(props) {
    super(props);
    const p = props.promo || {};
    this.inputArchivo = React.createRef();
    const tipo = p.tipo || "precio";
    this.state = {
      titulo: p.titulo || "",
      tituloManual: !!props.promo, // una promo ya guardada conserva su título
      texto: p.texto || "",
      hasta: p.hasta || "",
      activa: p.activa !== false,
      trabajadorId: p.trabajador_id ? String(p.trabajador_id) : "",
      tipo,
      v1: p.v1 != null ? String(p.v1) : VALORES_INICIALES[tipo][0],
      v2: p.v2 != null ? String(p.v2) : VALORES_INICIALES[tipo][1],
      archivo: null,
      vista: null,
      guardando: false,
      confirmando: false,
      mensaje: null,
    };
  }

  productoElegido = () =>
    (this.props.productos || []).find((x) => String(x.id) === String(this.state.trabajadorId)) || null;

  // Cambia producto, tipo o valores y, si el título no se escribió a mano, lo arma solo
  cambiarRegla = (cambios) => {
    this.setState((st) => {
      const nuevo = { ...st, ...cambios, mensaje: null };
      if (cambios.tipo && cambios.tipo !== st.tipo) {
        nuevo.v1 = VALORES_INICIALES[cambios.tipo][0];
        nuevo.v2 = VALORES_INICIALES[cambios.tipo][1];
      }
      if (!nuevo.tituloManual) {
        const prod = (this.props.productos || []).find((x) => String(x.id) === String(nuevo.trabajadorId));
        nuevo.titulo = tituloAutomatico(nuevo.tipo, nuevo.v1, nuevo.v2, prod ? prod.nombre : "");
      }
      return nuevo;
    });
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
    const { promo, pedir, onGuardada } = this.props;
    const { titulo, texto, hasta, activa, archivo, trabajadorId, tipo, v1, v2 } = this.state;
    if (!trabajadorId) {
      this.setState({ mensaje: { tipo: "error", texto: "⚠️ Elegí el producto de la promoción." } });
      return;
    }
    this.setState({ guardando: true, mensaje: null });
    try {
      const cuerpo = JSON.stringify({
        titulo, texto, hasta, activa,
        trabajador_id: Number(trabajadorId), tipo, v1: numero(v1), v2: numero(v2),
      });
      const guardada = promo
        ? await pedir(`/propietario/promociones/${promo.id}`, {
            method: "PUT", headers: { "Content-Type": "application/json" }, body: cuerpo,
          })
        : await pedir("/propietario/promociones", {
            method: "POST", headers: { "Content-Type": "application/json" }, body: cuerpo,
          });

      let aviso = "✅ Guardada";
      if (archivo) {
        try {
          const reducida = await reducirImagen(archivo, 1400);
          const formulario = new FormData();
          formulario.append("file", reducida, "promo.jpg");
          const subida = await pedir(`/propietario/promociones/${guardada.id}/foto`, { method: "POST", body: formulario });
          guardada.foto = subida.foto;
        } catch (e) {
          aviso = "✅ Guardada, pero la foto no se pudo subir: probá de nuevo.";
        }
      }
      if (this.state.vista) URL.revokeObjectURL(this.state.vista);
      this.setState({ guardando: false, archivo: null, vista: null, mensaje: { tipo: "ok", texto: aviso } });
      onGuardada(guardada, !promo);
    } catch (error) {
      this.setState({ guardando: false, mensaje: { tipo: "error", texto: "⚠️ " + (error.message || "No se pudo guardar") } });
    }
  };

  quitar = async () => {
    const { promo, pedir, onQuitada } = this.props;
    this.setState({ guardando: true, mensaje: null });
    try {
      await pedir(`/propietario/promociones/${promo.id}`, { method: "DELETE" });
      onQuitada(promo.id);
    } catch (error) {
      this.setState({ guardando: false, confirmando: false, mensaje: { tipo: "error", texto: "⚠️ " + (error.message || "No se pudo quitar") } });
    }
  };

  render() {
    const { promo, onCancelar, productos = [] } = this.props;
    const { titulo, texto, hasta, activa, vista, guardando, confirmando, mensaje, trabajadorId, tipo, v1, v2 } = this.state;
    const prod = this.productoElegido();
    const foto = vista || (promo && promo.foto) || (prod && prod.foto);
    const id = promo ? promo.id : "nueva";
    const base = prod ? numero(prod.precio) || 0 : 0;
    const regla = { tipo, v1: numero(v1), v2: numero(v2), precio_base: base };
    // Cantidad de ejemplo para mostrar el ahorro
    const ejemplo = tipo === "nxm" || tipo === "combo" ? regla.v1 || 1 : tipo === "segunda" ? 2 : 1;
    const conPromo = base && regla.v1 ? totalPromo(base, ejemplo, regla) : 0;
    const sinPromo = base * ejemplo;
    // Productos agrupados por rubro para el desplegable
    const porRubro = {};
    productos.forEach((x) => { (porRubro[x.rubro] = porRubro[x.rubro] || []).push(x); });

    return (
      <article className={`sm-prop-promo${promo ? "" : " sm-prop-promo--nueva"}`}>
        {/* Vista previa: se ve igual que en la portada */}
        <div>
          <div className="sm-promo" style={{ opacity: activa ? 1 : 0.45 }}>
            {foto ? (
              <img className="sm-promo-img" src={foto} alt="" />
            ) : (
              <span className="sm-promo-fondo" style={{ background: "linear-gradient(135deg, #0f5b34 0%, #1f8a50 100%)" }} />
            )}
            <span className="sm-promo-velo" />
            {hasta && <span className="sm-promo-hasta">Hasta el {hasta.split("-").reverse().slice(0, 2).join("/")}</span>}
            <span className="sm-promo-cuerpo">
              <strong className="sm-promo-titulo">{titulo || "Título de la promo"}</strong>
              {texto && <span className="sm-promo-texto">{texto}</span>}
            </span>
          </div>
          <button
            type="button"
            className="sm-prop-btn-foto"
            style={{ marginTop: 8 }}
            onClick={() => this.inputArchivo.current && this.inputArchivo.current.click()}
            disabled={guardando}
          >
            📷 {foto ? "Cambiar foto" : "Elegir foto"}
          </button>
          <input ref={this.inputArchivo} type="file" accept="image/*" style={{ display: "none" }} onChange={this.elegirArchivo} />
        </div>

        <div className="sm-prop-promo-campos">
          <label className="sm-prop-label" htmlFor={`pp-${id}`}>1. Producto de la promo</label>
          <select
            id={`pp-${id}`}
            className="sm-prop-campo"
            value={trabajadorId}
            onChange={(e) => this.cambiarRegla({ trabajadorId: e.target.value })}
          >
            <option value="">Elegí uno de tus productos</option>
            {Object.keys(porRubro).map((rubro) => (
              <optgroup key={rubro} label={rubro}>
                {porRubro[rubro].map((x) => (
                  <option key={x.id} value={x.id}>
                    {x.nombre} — {x.precio ? pesos(numero(x.precio)) : "sin precio"}
                  </option>
                ))}
              </optgroup>
            ))}
          </select>

          <label className="sm-prop-label" htmlFor={`pk-${id}`}>2. Tipo de promo</label>
          <select
            id={`pk-${id}`}
            className="sm-prop-campo"
            value={tipo}
            onChange={(e) => this.cambiarRegla({ tipo: e.target.value })}
          >
            {TIPOS_PROMO.map((t) => <option key={t.id} value={t.id}>{t.texto}</option>)}
          </select>

          <div className="sm-prop-fila">
            {tipo === "precio" && (
              <label className="sm-prop-precio">Precio de promo por unidad $
                <input className="sm-prop-campo" inputMode="decimal" value={v1} placeholder="Ej.: 2990"
                  onChange={(e) => this.cambiarRegla({ v1: e.target.value })} />
              </label>
            )}
            {tipo === "descuento" && (
              <label className="sm-prop-precio">Descuento %
                <input className="sm-prop-campo" inputMode="numeric" value={v1} placeholder="Ej.: 20"
                  onChange={(e) => this.cambiarRegla({ v1: e.target.value })} />
              </label>
            )}
            {tipo === "nxm" && (
              <>
                <label className="sm-prop-precio">Lleva
                  <input className="sm-prop-campo" style={{ width: 70 }} inputMode="numeric" value={v1}
                    onChange={(e) => this.cambiarRegla({ v1: e.target.value })} />
                </label>
                <label className="sm-prop-precio">Paga
                  <input className="sm-prop-campo" style={{ width: 70 }} inputMode="numeric" value={v2}
                    onChange={(e) => this.cambiarRegla({ v2: e.target.value })} />
                </label>
              </>
            )}
            {tipo === "segunda" && (
              <label className="sm-prop-precio">Descuento en la 2.ª unidad %
                <input className="sm-prop-campo" style={{ width: 80 }} inputMode="numeric" value={v1} placeholder="50"
                  onChange={(e) => this.cambiarRegla({ v1: e.target.value })} />
              </label>
            )}
            {tipo === "combo" && (
              <>
                <label className="sm-prop-precio">Cantidad
                  <input className="sm-prop-campo" style={{ width: 70 }} inputMode="numeric" value={v1}
                    onChange={(e) => this.cambiarRegla({ v1: e.target.value })} />
                </label>
                <label className="sm-prop-precio">Precio total $
                  <input className="sm-prop-campo" inputMode="decimal" value={v2} placeholder="Ej.: 13000"
                    onChange={(e) => this.cambiarRegla({ v2: e.target.value })} />
                </label>
              </>
            )}
          </div>

          {prod && base > 0 && conPromo > 0 && (
            <p className="sm-prop-ok" style={{ fontWeight: 700 }}>
              Precio normal {pesos(base)} c/u → <span>{precioPromoTexto(regla)}</span>
              {conPromo < sinPromo && (
                <> · {ejemplo} {ejemplo === 1 ? "unidad" : "unidades"}: {pesos(conPromo)} (ahorra {pesos(sinPromo - conPromo)})</>
              )}
            </p>
          )}
          {prod && !(base > 0) && (
            <p className="sm-prop-error">Este producto no tiene precio: cargale el precio en "Productos" antes de hacer la promo.</p>
          )}

          <label className="sm-prop-label" htmlFor={`pt-${id}`}>Título · {titulo.length}/60 (se arma solo; podés cambiarlo)</label>
          <input
            id={`pt-${id}`}
            className="sm-prop-campo"
            maxLength={60}
            placeholder="Se completa al elegir producto y tipo"
            value={titulo}
            onChange={(e) => this.setState({ titulo: e.target.value, tituloManual: e.target.value.trim() !== "", mensaje: null })}
          />
          <label className="sm-prop-label" htmlFor={`px-${id}`}>Texto · {texto.length}/200</label>
          <textarea
            id={`px-${id}`}
            className="sm-prop-campo"
            maxLength={200}
            placeholder="Ej.: Llevando 2 paquetes de 1 kg, pagás uno. Solo este fin de semana."
            value={texto}
            onChange={(e) => this.setState({ texto: e.target.value, mensaje: null })}
          />
          <div className="sm-prop-fila">
            <label className="sm-prop-precio" htmlFor={`ph-${id}`}>
              Vence
              <input
                id={`ph-${id}`}
                type="date"
                className="sm-prop-campo"
                style={{ width: "auto" }}
                value={hasta}
                onChange={(e) => this.setState({ hasta: e.target.value, mensaje: null })}
              />
            </label>
            <label className="sm-prop-check">
              <input
                type="checkbox"
                checked={activa}
                onChange={(e) => this.setState({ activa: e.target.checked, mensaje: null })}
              />
              Visible en la tienda
            </label>
          </div>
          <p className="sm-prop-label" style={{ margin: 0 }}>Sin fecha de vencimiento, se muestra hasta que la quites o la ocultes.</p>

          <div className="sm-prop-fila">
            <button type="button" className="sm-prop-guardar" style={{ marginLeft: 0 }} onClick={this.guardar} disabled={guardando}>
              {guardando ? "Guardando..." : promo ? "Guardar cambios" : "Publicar promoción"}
            </button>
            {promo ? (
              !confirmando && (
                <button type="button" className="sm-prop-quitar" onClick={() => this.setState({ confirmando: true })} disabled={guardando}>
                  🗑️ Quitar
                </button>
              )
            ) : (
              <button type="button" className="sm-prop-no" onClick={onCancelar} disabled={guardando}>
                Cancelar
              </button>
            )}
          </div>

          {confirmando && (
            <div className="sm-prop-confirma" role="alert">
              <p>¿Quitar esta promoción? Se borra también su foto. No se puede deshacer.</p>
              <div className="sm-prop-confirma-btns">
                <button type="button" className="sm-prop-si" onClick={this.quitar} disabled={guardando}>
                  {guardando ? "Quitando..." : "Sí, quitar"}
                </button>
                <button type="button" className="sm-prop-no" onClick={() => this.setState({ confirmando: false })} disabled={guardando}>
                  Cancelar
                </button>
              </div>
            </div>
          )}
          {mensaje && <p className={mensaje.tipo === "ok" ? "sm-prop-ok" : "sm-prop-error"}>{mensaje.texto}</p>}
        </div>
      </article>
    );
  }
}

class PanelPromos extends React.Component {
  state = { promos: [], productos: [], cargando: true, error: "", nueva: false };

  componentDidMount() {
    this.cargar();
  }

  cargar = async () => {
    this.setState({ cargando: true, error: "" });
    try {
      const [datos, prods] = await Promise.all([
        this.props.pedir("/propietario/promociones"),
        this.props.pedir("/propietario/productos"),
      ]);
      this.setState({ promos: datos.promociones || [], productos: (prods && prods.productos) || [], cargando: false });
    } catch (e) {
      if (e.message !== "Sesión vencida") this.setState({ cargando: false, error: "No se pudieron cargar tus promociones." });
    }
  };

  guardada = (promo, esNueva) => {
    this.setState((st) => ({
      nueva: esNueva ? false : st.nueva,
      promos: esNueva ? [promo, ...st.promos] : st.promos.map((p) => (p.id === promo.id ? promo : p)),
    }));
  };

  quitada = (id) => this.setState((st) => ({ promos: st.promos.filter((p) => p.id !== id) }));

  render() {
    const { promos, productos, cargando, error, nueva } = this.state;
    const { pedir, comercioNombre } = this.props;

    if (cargando) {
      return (
        <div className="sm-block">
          <div className="sm-spinner" />
          <p className="sm-status--muted" style={{ margin: 0 }}>Cargando tus promociones...</p>
        </div>
      );
    }
    if (error) {
      return (
        <div className="sm-block">
          <p>{error}</p>
          <button className="sm-btn" onClick={this.cargar}>Reintentar</button>
        </div>
      );
    }

    return (
      <>
        <div className="sm-prop-barra">
          <p className="sm-prop-label" style={{ margin: 0, flex: 1 }}>
            {promos.length} de {MAX_PROMOS} promociones. Se muestran en la portada de la tienda.
          </p>
          {!nueva && promos.length < MAX_PROMOS && (
            <button type="button" className="sm-prop-agregar" onClick={() => this.setState({ nueva: true })}>
              ➕ Nueva promoción
            </button>
          )}
        </div>

        {nueva && (
          <TarjetaPromo
            promo={null}
            productos={productos}
            pedir={pedir}
            comercioNombre={comercioNombre}
            onGuardada={this.guardada}
            onCancelar={() => this.setState({ nueva: false })}
          />
        )}

        {promos.length === 0 && !nueva && (
          <div className="sm-empty" style={{ padding: "30px 16px" }}>
            <span style={{ fontSize: 40 }}>📣</span>
            <strong>Todavía no tenés promociones</strong>
            <p style={{ margin: "6px 0 0" }}>Elegí un producto y el tipo de promo: tus clientes la agregan al carrito con su precio.</p>
          </div>
        )}

        {promos.map((p) => (
          <TarjetaPromo
            key={p.id}
            promo={p}
            productos={productos}
            pedir={pedir}
            comercioNombre={comercioNombre}
            onGuardada={this.guardada}
            onQuitada={this.quitada}
          />
        ))}
      </>
    );
  }
}

// ---------- Formulario de alta (etapa 2) ----------
const NUEVO = "nuevo";
const RUBRO_NUEVO = "__rubro_nuevo__";

class FormAlta extends React.Component {
  constructor(props) {
    super(props);
    this.inputArchivo = React.createRef();
    this.state = {
      rubros: [],
      cargandoRubros: true,
      servicioId: "",
      rubroNuevo: "",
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
    if (servicioId === RUBRO_NUEVO) {
      // Rubro nuevo: todavía no tiene productos, así que el producto también es nuevo
      this.setState({ cargandoCatalogo: false, elegido: NUEVO });
      return;
    }
    try {
      const datos = await this.props.pedir(`/propietario/catalogo/${servicioId}`);
      // Puede haber llegado otra elección mientras tanto
      if (this.state.servicioId === servicioId) {
        const catalogo = datos.productos || [];
        // Cada comercio es independiente: siempre se carga un producto nuevo.
        // La lista solo muestra lo que el comercio ya tiene en ese rubro.
        this.setState({ catalogo, cargandoCatalogo: false, elegido: NUEVO });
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
    const { servicioId, rubroNuevo, elegido, nombre, descripcion, precio, archivo } = this.state;
    const esRubroNuevo = servicioId === RUBRO_NUEVO;
    if (!servicioId) return this.setState({ error: "Elegí el rubro." });
    if (esRubroNuevo && !rubroNuevo.trim()) return this.setState({ error: "Escribí el nombre del rubro nuevo." });
    if (elegido === null) return this.setState({ error: "Elegí un producto de la lista o “Producto nuevo”." });
    if (elegido === NUEVO && !nombre.trim()) return this.setState({ error: "Escribí el nombre del producto." });
    if (!descripcion.trim()) return this.setState({ error: "Escribí una descripción." });
    if (!precio.trim()) return this.setState({ error: "Escribí el precio." });

    const cuerpo = { descripcion, precio };
    if (esRubroNuevo) cuerpo.rubro_nuevo = rubroNuevo;
    else cuerpo.servicio_id = Number(servicioId);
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
      rubros, cargandoRubros, servicioId, rubroNuevo, catalogo, cargandoCatalogo, elegido,
      nombre, descripcion, precio, vista, enviando, error,
    } = this.state;


    return (
      <form className="sm-prop-alta" onSubmit={this.enviar}>
        <h2>➕ Agregar producto</h2>

        <label className="sm-prop-label" htmlFor="alta-rubro">1. Rubro (uno tuyo o uno nuevo)</label>
        <select
          id="alta-rubro"
          className="sm-prop-campo"
          value={servicioId}
          disabled={cargandoRubros || enviando}
          onChange={(e) => this.elegirRubro(e.target.value)}
        >
          <option value="">
            {cargandoRubros ? "Cargando..." : rubros.length ? "Elegí uno de tus rubros" : "Todavía no tenés rubros"}
          </option>
          {rubros.map((r) => (
            <option key={r.id} value={r.id}>{r.titulo}</option>
          ))}
          {!cargandoRubros && <option value={RUBRO_NUEVO}>✳️ Rubro nuevo (no está en la lista)</option>}
        </select>

        {servicioId === RUBRO_NUEVO && (
          <>
            <label className="sm-prop-label" htmlFor="alta-rubro-nuevo">Nombre del rubro nuevo (obligatorio)</label>
            <input
              id="alta-rubro-nuevo"
              className="sm-prop-campo"
              placeholder="Ej.: Artículos de Limpieza"
              maxLength={60}
              required
              value={rubroNuevo}
              onChange={(e) => this.setState({ rubroNuevo: e.target.value, error: "" })}
            />
          </>
        )}

        {servicioId && servicioId !== RUBRO_NUEVO && (
          cargandoCatalogo ? (
            <p className="sm-prop-label" style={{ margin: 0 }}>Cargando tus productos del rubro...</p>
          ) : catalogo.length > 0 ? (
            <p className="sm-prop-label" style={{ margin: 0 }}>
              Ya tenés en este rubro: {catalogo.map((p) => p.nombre).join(", ")}
            </p>
          ) : null
        )}

        {elegido !== null && (
          <>
            <span className="sm-prop-label">2. Producto nuevo</span>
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
      vista: "productos",
      adminToken: (() => { try { return sessionStorage.getItem(CLAVE_ADMIN); } catch (e) { return null; } })(),
      modoAdmin: false,
      claveAdmin: "",
      ingresandoAdmin: false,
      errorAdmin: "",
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

  // ---------- Administrador ----------
  ingresarAdmin = async (e) => {
    if (e) e.preventDefault();
    const { claveAdmin } = this.state;
    if (!claveAdmin.trim()) {
      this.setState({ errorAdmin: "Escribí la clave de administrador." });
      return;
    }
    this.setState({ ingresandoAdmin: true, errorAdmin: "" });
    try {
      const respuesta = await fetch(`${API_URL}/admin/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ clave: claveAdmin }),
      });
      let datos = null;
      try { datos = await respuesta.json(); } catch (err) { /* sin cuerpo */ }
      if (!respuesta.ok) throw new Error(datos && typeof datos.detail === "string" ? datos.detail : "No se pudo ingresar");
      try { sessionStorage.setItem(CLAVE_ADMIN, datos.token); } catch (err) { /* sin almacenamiento */ }
      this.setState({ adminToken: datos.token, claveAdmin: "", ingresandoAdmin: false });
    } catch (error) {
      this.setState({ ingresandoAdmin: false, errorAdmin: error.message || "No se pudo ingresar." });
    }
  };

  salirAdmin = (mensaje = "") => {
    try { sessionStorage.removeItem(CLAVE_ADMIN); } catch (e) { /* sin almacenamiento */ }
    this.setState({ adminToken: null, modoAdmin: !!mensaje, errorAdmin: mensaje });
    if (!this.state.comercios.length) this.cargarComercios();
  };

  renderLoginAdmin() {
    const { claveAdmin, ingresandoAdmin, errorAdmin } = this.state;
    return (
      <form className="sm-prop-login" onSubmit={this.ingresarAdmin}>
        <h1>Administración</h1>
        <label className="sm-prop-label" htmlFor="adm-clave">Clave de administrador</label>
        <input
          id="adm-clave"
          className="sm-prop-campo"
          type="password"
          autoComplete="current-password"
          value={claveAdmin}
          onChange={(e) => this.setState({ claveAdmin: e.target.value, errorAdmin: "" })}
        />
        {errorAdmin && <p className="sm-prop-error">{errorAdmin}</p>}
        <button className="sm-btn" type="submit" disabled={ingresandoAdmin}>
          {ingresandoAdmin ? "Ingresando..." : "Ingresar"}
        </button>
        <button type="button" className="sm-prop-admin-link" onClick={() => this.setState({ modoAdmin: false, errorAdmin: "" })}>
          ← Volver al ingreso de comercios
        </button>
      </form>
    );
  }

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
        <button type="button" className="sm-prop-admin-link" onClick={() => this.setState({ modoAdmin: true, errorLogin: "" })}>
          🔐 Entrar como administrador
        </button>
      </form>
    );
  }

  renderLista() {
    const { comercio, productos, cargando, errorLista, filtro, mostrarAlta, avisoAlta, vista } = this.state;

    const encabezado = (
      <>
        <header className="sm-prop-head">
          <div>
            <span className="sm-prop-kicker">Panel del comercio</span>
            <h1>{comercio ? comercio.nombre : ""}</h1>
          </div>
          <button className="sm-prop-salir" onClick={this.salir}>Salir</button>
        </header>
        <div className="sm-prop-tabs" role="tablist">
          <button
            type="button"
            role="tab"
            aria-selected={vista === "productos"}
            className={`sm-prop-tab${vista === "productos" ? " sm-prop-tab--sel" : ""}`}
            onClick={() => this.setState({ vista: "productos" })}
          >
            🛒 Productos
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={vista === "promociones"}
            className={`sm-prop-tab${vista === "promociones" ? " sm-prop-tab--sel" : ""}`}
            onClick={() => this.setState({ vista: "promociones" })}
          >
            📣 Promociones
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={vista === "comercio"}
            className={`sm-prop-tab${vista === "comercio" ? " sm-prop-tab--sel" : ""}`}
            onClick={() => this.setState({ vista: "comercio" })}
          >
            ⚙️ Mi comercio
          </button>
        </div>
      </>
    );

    if (vista === "comercio") {
      return (
        <>
          {encabezado}
          <PanelComercio pedir={this.pedir} />
        </>
      );
    }

    if (vista === "promociones") {
      return (
        <>
          {encabezado}
          <PanelPromos pedir={this.pedir} comercioNombre={comercio ? comercio.nombre : ""} />
        </>
      );
    }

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
        {encabezado}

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
        {this.state.adminToken ? (
          <PanelAdmin token={this.state.adminToken} onSalir={this.salirAdmin} />
        ) : this.state.token ? (
          this.renderLista()
        ) : this.state.modoAdmin ? (
          this.renderLoginAdmin()
        ) : (
          this.renderLogin()
        )}
      </div>
    );
  }
}
