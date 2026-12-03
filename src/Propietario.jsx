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
    };
  }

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
    const { descripcion, precio, archivo, vista, guardando, mensaje } = this.state;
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
          </div>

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
    const { comercio, productos, cargando, errorLista, filtro } = this.state;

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

        <input
          className="sm-prop-campo"
          placeholder="Buscar por nombre, rubro o descripción"
          value={filtro}
          onChange={(e) => this.setState({ filtro: e.target.value })}
        />
        <p className="sm-prop-label" style={{ margin: "8px 0 0" }}>
          {visibles.length} {visibles.length === 1 ? "producto" : "productos"}
        </p>

        {visibles.map((p) => {
          const encabezado = p.rubro !== rubroActual;
          rubroActual = p.rubro;
          return (
            <React.Fragment key={p.id}>
              {encabezado && <h2 className="sm-prop-rubro">{p.rubro}</h2>}
              <TarjetaProducto producto={p} onGuardar={this.guardarProducto} />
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
