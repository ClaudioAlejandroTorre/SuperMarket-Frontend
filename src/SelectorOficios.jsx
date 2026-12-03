import React from "react";
import { API_URL } from "./config";

// Los estilos están en la hoja global que inyecta App.jsx (clases "sm-...").

let ubicacionYaVerificada = false;

export default class SelectorOficios extends React.Component {
  constructor(props) {
    super(props);
    this.timerBusqueda = null;
    this.controladorFetch = null;
    this.reconocimientoVoz = null;

    this.state = {
      latitud: null,
      longitud: null,
      permiso: null,
      filtro: "",
      oficiosFiltrados: [],
      cargando: false,
      escuchando: false,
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
    if (this.reconocimientoVoz) this.reconocimientoVoz.stop();
  }

  handleVoz = () => {
    // Chrome y Edge ofrecen reconocimiento de voz mediante esta API.
    const SpeechRecognition =
      window.SpeechRecognition || window.webkitSpeechRecognition;

    if (!SpeechRecognition) {
      alert("Tu navegador no permite búsquedas por voz. Probá con Chrome o Edge.");
      return;
    }

    // Si ya está escuchando, el mismo botón permite detenerlo.
    if (this.state.escuchando && this.reconocimientoVoz) {
      this.reconocimientoVoz.stop();
      return;
    }

    const reconocimiento = new SpeechRecognition();
    this.reconocimientoVoz = reconocimiento;
    reconocimiento.lang = "es-AR";
    reconocimiento.interimResults = false;
    reconocimiento.maxAlternatives = 1;

    reconocimiento.onstart = () => this.setState({ escuchando: true });

    reconocimiento.onresult = (event) => {
      const texto = event.results[0][0].transcript.trim();
      if (texto) {
        // Reutiliza exactamente la búsqueda que funciona al escribir.
        this.handleFiltro({ target: { value: texto } });
      }
    };

    reconocimiento.onerror = (event) => {
      this.setState({ escuchando: false });
      if (event.error !== "no-speech" && event.error !== "aborted") {
        alert("No se pudo reconocer la voz. Revisá el permiso del micrófono e intentá nuevamente.");
      }
    };

    reconocimiento.onend = () => {
      this.setState({ escuchando: false });
      this.reconocimientoVoz = null;
    };

    try {
      reconocimiento.start();
    } catch (error) {
      this.setState({ escuchando: false });
      this.reconocimientoVoz = null;
      alert("No se pudo iniciar el micrófono. Intentá nuevamente.");
    }
  };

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
    const { permiso, oficiosFiltrados, filtro, cargando, escuchando } = this.state;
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
        <h3 className="sm-sel-title">📌 Elegí el Producto que buscás</h3>

        <div className="sm-input-wrap">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <circle cx="11" cy="11" r="7" />
            <path d="m20 20-3.5-3.5" />
          </svg>
          <input
            type="text"
            className="sm-input"
            placeholder="Escribí o buscá por voz"
            value={filtro}
            onChange={this.handleFiltro}
          />
          <button
            type="button"
            onClick={this.handleVoz}
            aria-label={escuchando ? "Detener búsqueda por voz" : "Buscar producto por voz"}
            title={escuchando ? "Detener" : "Buscar por voz"}
            style={{
              border: "none",
              background: escuchando ? "#d93025" : "#1769aa",
              color: "white",
              borderRadius: "10px",
              minWidth: "44px",
              height: "44px",
              marginLeft: "8px",
              cursor: "pointer",
              fontSize: "21px",
              flexShrink: 0,
            }}
          >
            {escuchando ? "■" : "🎙️"}
          </button>
        </div>
        {escuchando && (
          <p className="sm-status" role="status">Escuchando... hablá ahora</p>
        )}

        {cargando && <p className="sm-status">Buscando...</p>}

        {!cargando && filtro.trim() !== "" && oficiosFiltrados.length === 0 && (
          <p className="sm-status sm-status--muted">
            (No hay oficios que comiencen con "{filtro.trim().toUpperCase()}")
          </p>
        )}

        <div className="sm-options">
          {oficiosFiltrados.map((item, index) => (
            <button
              key={`${item}-${index}`}
              className={`sm-option${value === item ? " sm-option--sel" : ""}`}
              onClick={() => habilitado && setValue(item)}
              disabled={!habilitado}
            >
              {item}
              <span aria-hidden="true">›</span>
            </button>
          ))}
        </div>
      </div>
    );
  }
}
