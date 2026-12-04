import React from "react";
import { API_URL } from "./config";

// Los estilos están en la hoja global que inyecta App.jsx (clases "sm-...").

let ubicacionYaVerificada = false;

// Palabras que no cuentan al buscar (por ejemplo, la "y" de "Cafés, Tés y Yerbas")
const CONECTORES = new Set([
  "y", "e", "o", "u", "de", "del", "la", "las", "el", "los", "con", "para", "en", "a", "al", "por", "sin",
]);

const quitarTildes = (str) =>
  str.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

// Un rubro coincide si el texto tecleado es el comienzo del rubro
// o el comienzo de cualquiera de sus palabras (sin contar los conectores).
const coincideRubro = (rubro, textoTecleado) => {
  const titulo = quitarTildes(rubro);
  const buscado = quitarTildes(textoTecleado);
  if (titulo.startsWith(buscado)) return true;
  return titulo
    .split(/[^a-z0-9]+/)
    .filter((palabra) => palabra && !CONECTORES.has(palabra))
    .some((palabra) => palabra.startsWith(buscado));
};

export default class SelectorOficios extends React.Component {
  constructor(props) {
    super(props);
    this.timerBusqueda = null;
    this.controladorFetch = null;
    this.inputRef = React.createRef();

    this.state = {
      latitud: null,
      longitud: null,
      permiso: null,
      filtro: "",
      oficiosFiltrados: [],
      detalles: {},
      cargando: false,
    };
  }

  async componentDidMount() {
    if (this.props.latitud != null && this.props.longitud != null) {
      this.setState({
        latitud: this.props.latitud,
        longitud: this.props.longitud,
        permiso: true,
      });
      return;
    }

    if (!ubicacionYaVerificada) {
      ubicacionYaVerificada = true;
      this.obtenerLocalidadDesdeNavegador();
    } else {
      this.setState({ permiso: true });
    }
  }

  componentWillUnmount() {
    if (this.timerBusqueda) clearTimeout(this.timerBusqueda);
    if (this.controladorFetch) this.controladorFetch.abort();
  }

  obtenerLocalidadDesdeNavegador = () => {
    if (!("geolocation" in navigator)) {
      alert("Tu navegador no soporta geolocalización.");
      this.setState({ permiso: false });
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const lat = position.coords.latitude;
        const lon = position.coords.longitude;
        this.setState({ latitud: lat, longitud: lon, permiso: true });

        if (typeof this.props.onUbicacionObtenida === "function") {
          this.props.onUbicacionObtenida(lat, lon);
        }
      },
      (error) => {
        console.error("Error al obtener ubicación:", error);
        alert("Permiso denegado: Se necesita acceso a la ubicación para usar la app.");
        this.setState({ permiso: false });
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };

  handleFiltro = (e) => {
    const texto = e.target.value;
    this.setState({ filtro: texto });

    if (this.timerBusqueda) clearTimeout(this.timerBusqueda);

    const filtroLimpio = texto.trim().toLowerCase();

    if (filtroLimpio === "") {
      if (this.controladorFetch) this.controladorFetch.abort();
      this.setState({ oficiosFiltrados: [], detalles: {}, cargando: false });
      return;
    }

    this.timerBusqueda = setTimeout(async () => {
      if (this.controladorFetch) this.controladorFetch.abort();
      this.controladorFetch = new AbortController();

      this.setState({ cargando: true });

      try {
        // Con comercio elegido: solo los rubros que ese comercio vende
        const { comercioId } = this.props;
        const url = comercioId != null
          ? `${API_URL}/comercios/${comercioId}/servicios/?q=${encodeURIComponent(filtroLimpio)}`
          : `${API_URL}/Servicios/?q=${encodeURIComponent(filtroLimpio)}`;
        const respuesta = await fetch(url, {
          signal: this.controladorFetch.signal,
        });

        if (!respuesta.ok) throw new Error("Error al obtener los servicios");

        const datos = await respuesta.json();
        const lista = datos.RegLog || [];

        // Con comercio: el servidor ya busca en rubros y productos. Sin comercio
        // (endpoint anterior) se filtra acá por las palabras del rubro.
        const filtrados = comercioId != null
          ? lista.filter((o) => typeof o === "string")
          : lista.filter((o) => typeof o === "string" && coincideRubro(o, filtroLimpio));
        const detalles = comercioId != null ? datos.detalle || {} : {};

        this.setState({ oficiosFiltrados: filtrados, detalles, cargando: false }, () => {
          // Se cierra el teclado para que no tape los productos
          if (filtrados.length > 0 && this.inputRef.current) {
            this.inputRef.current.blur();
          }
        });
      } catch (error) {
        if (error.name !== "AbortError") {
          console.log("Error al buscar oficios:", error);
          this.setState({ cargando: false });
        }
      }
    }, 200);
  };

  render() {
    const { permiso, oficiosFiltrados, detalles, filtro, cargando } = this.state;
    const { value, setValue, habilitado } = this.props;

    if (permiso === false) {
      return (
        <div className="sm-block">
          <p>
            No se puede usar la web sin activar el permiso de ubicación en el navegador.
          </p>
          <button className="sm-btn" onClick={this.obtenerLocalidadDesdeNavegador}>
            Reintentar permiso de ubicación
          </button>
        </div>
      );
    }

    if (permiso === null) {
      return (
        <div className="sm-block">
          <div className="sm-spinner" />
          <p className="sm-status--muted" style={{ margin: 0 }}>Verificando ubicación...</p>
        </div>
      );
    }

    return (
      <div>
        <h3 className="sm-sel-title">📌 Elegí el Producto que estás buscando</h3>

        <div className="sm-input-wrap">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <circle cx="11" cy="11" r="7" />
            <path d="m20 20-3.5-3.5" />
          </svg>
          <input
            type="text"
            ref={this.inputRef}
            className="sm-input"
            placeholder="Tecleá su primer letra"
            value={filtro}
            onChange={this.handleFiltro}
          />
        </div>

        {cargando && <p className="sm-status">Buscando...</p>}

        {!cargando && filtro.trim() !== "" && oficiosFiltrados.length === 0 && (
          <p className="sm-status sm-status--muted">
            (No encontramos productos que coincidan con "{filtro.trim().toUpperCase()}")
          </p>
        )}

        <div className="sm-options">
          {oficiosFiltrados.map((item, index) => (
            <button
              key={`${item}-${index}`}
              className={`sm-option${value === item ? " sm-option--sel" : ""}`}
              onClick={() =>
                habilitado &&
                // Si el rubro apareció por un producto, se pasa lo tecleado para mostrar solo los que coinciden
                setValue(item, detalles[item] ? filtro.trim() : "")
              }
              disabled={!habilitado}
            >
              <span style={{ textAlign: "left" }}>
                {item}
                {detalles[item] && (
                  <small style={{ display: "block", fontSize: 12, fontWeight: 500, opacity: 0.7, marginTop: 2 }}>
                    {detalles[item]}
                  </small>
                )}
              </span>
              <span aria-hidden="true">›</span>
            </button>
          ))}
        </div>
      </div>
    );
  }
}
