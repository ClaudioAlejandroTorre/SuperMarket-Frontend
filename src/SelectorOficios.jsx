import React from "react";
import { API_URL } from "./config";

let ubicacionYaVerificada = false;

export default class SelectorOficios extends React.Component {
  constructor(props) {
    super(props);
    this.timerBusqueda = null;
    this.controladorFetch = null;

    this.state = {
      latitud: null,
      longitud: null,
      permiso: null,
      filtro: "",
      oficiosFiltrados: [],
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
      this.setState({ oficiosFiltrados: [], cargando: false });
      return;
    }

    this.timerBusqueda = setTimeout(async () => {
      if (this.controladorFetch) this.controladorFetch.abort();
      this.controladorFetch = new AbortController();

      this.setState({ cargando: true });

      try {
        const url = `${API_URL}/Servicios/?q=${encodeURIComponent(filtroLimpio)}`;
        const respuesta = await fetch(url, {
          signal: this.controladorFetch.signal,
        });

        if (!respuesta.ok) throw new Error("Error al obtener los servicios");

        const datos = await respuesta.json();
        const lista = datos.RegLog || [];

        const quitarTildes = (str) =>
          str.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

        const filtrados = lista.filter(
          (o) => typeof o === "string" && quitarTildes(o).includes(quitarTildes(filtroLimpio))
        );

        this.setState({ oficiosFiltrados: filtrados, cargando: false });
      } catch (error) {
        if (error.name !== "AbortError") {
          console.log("Error al buscar oficios:", error);
          this.setState({ cargando: false });
        }
      }
    }, 200);
  };

  render() {
    const { permiso, oficiosFiltrados, filtro, cargando } = this.state;
    const { value, setValue, habilitado } = this.props;

    if (permiso === false) {
      return (
        <div style={styles.bloqueoContainer}>
          <p style={styles.bloqueoTexto}>
            No se puede usar la web sin activar el permiso de ubicación en el navegador.
          </p>
          <button style={styles.btnReintentar} onClick={this.obtenerLocalidadDesdeNavegador}>
            Reintentar permiso de ubicación
          </button>
        </div>
      );
    }

    if (permiso === null) {
      return (
        <div style={styles.container}>
          <p>Verificando ubicación...</p>
        </div>
      );
    }

    return (
      <div style={{ padding: "10px", maxWidth: "500px", margin: "0 auto" }}>
        <h3 style={styles.titulo}>📌 Elegí el Producto que buscás</h3>

        <input
          type="text"
          style={styles.inputFiltro}
          placeholder="Tecleá su primer letra"
          value={filtro}
          onChange={this.handleFiltro}
        />

        {cargando && <p style={{ textAlign: "center", color: "#057a09" }}>Buscando...</p>}

        {!cargando && filtro.trim() !== "" && oficiosFiltrados.length === 0 && (
          <p style={{ textAlign: "center", marginTop: "10px", color: "gray" }}>
            (No hay oficios que comiencen con "{filtro.trim().toUpperCase()}")
          </p>
        )}

        <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
          {oficiosFiltrados.map((item, index) => (
            <button
              key={`${item}-${index}`}
              style={{
                ...styles.opcion,
                ...(value === item ? styles.opcionSeleccionada : {}),
                ...(!habilitado ? styles.opcionDesactivada : {}),
              }}
              onClick={() => habilitado && setValue(item)}
              disabled={!habilitado}
            >
              {item}
            </button>
          ))}
        </div>
      </div>
    );
  }
}

const styles = {
  container: { textAlign: "center", padding: "20px" },
  bloqueoContainer: { textAlign: "center", padding: "20px" },
  bloqueoTexto: { fontSize: "18px", marginBottom: "20px" },
  btnReintentar: { padding: "10px 16px", cursor: "pointer", fontSize: "16px" },
  titulo: { fontWeight: "bold", marginBottom: "10px", fontSize: "20px", color: "#057a09" },
  inputFiltro: {
    width: "100%",
    boxSizing: "border-box",
    backgroundColor: "#f2f2f2",
    borderRadius: "8px",
    padding: "12px",
    marginBottom: "12px",
    border: "1px solid #ccc",
    color: "red",
    fontSize: "16px",
  },
  opcion: {
    backgroundColor: "#0d480f",
    color: "white",
    padding: "12px",
    borderRadius: "10px",
    border: "none",
    fontSize: "18px",
    cursor: "pointer",
    boxShadow: "0 2px 4px rgba(0,0,0,0.2)",
  },
  opcionSeleccionada: { textDecoration: "underline" },
  opcionDesactivada: { opacity: 0.5, cursor: "not-allowed" },
};
