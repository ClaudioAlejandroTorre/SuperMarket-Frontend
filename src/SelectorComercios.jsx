import React from "react";
import { API_URL } from "./config";

// Los estilos están en la hoja global que inyecta App.jsx (clases "sm-...").

export default class SelectorComercios extends React.Component {
  state = { comercios: [], cargando: true, error: false };

  componentDidMount() {
    this.cargarComercios();
  }

  componentWillUnmount() {
    this.desmontado = true;
  }

  cargarComercios = async () => {
    this.setState({ cargando: true, error: false });
    try {
      const respuesta = await fetch(`${API_URL}/comercios/`);
      if (!respuesta.ok) throw new Error("Error al obtener los comercios");
      const datos = await respuesta.json();
      if (!this.desmontado) {
        this.setState({ comercios: datos.comercios || [], cargando: false });
      }
    } catch (e) {
      console.log("Error al cargar comercios:", e);
      if (!this.desmontado) this.setState({ cargando: false, error: true });
    }
  };

  render() {
    const { comercios, cargando, error } = this.state;
    const { value, setValue, habilitado = true } = this.props;

    if (cargando) {
      return (
        <div className="sm-block">
          <div className="sm-spinner" />
          <p className="sm-status--muted" style={{ margin: 0 }}>
            Cargando comercios... (puede tardar unos segundos)
          </p>
        </div>
      );
    }

    if (error) {
      return (
        <div className="sm-block">
          <p>No se pudieron cargar los comercios.</p>
          <button className="sm-btn" onClick={this.cargarComercios}>
            Reintentar
          </button>
        </div>
      );
    }

    // Si algún comercio tiene foto, los que no tienen muestran un círculo con 🏪 para que la lista quede pareja
    const hayFotos = comercios.some((c) => c.foto);
    const circulo = {
      width: 40, height: 40, flex: "none", borderRadius: "50%", objectFit: "cover",
      background: "var(--hoja-claro)", display: "inline-flex", alignItems: "center", justifyContent: "center",
      fontSize: 20, boxShadow: "0 0 0 1.5px var(--linea)",
    };

    return (
      <div>
        <h3 className="sm-sel-title">🏪 Elegí el Comercio</h3>

        <div className="sm-options">
          {comercios.map((comercio) => (
            <button
              key={comercio.id}
              className={`sm-option${value?.id === comercio.id ? " sm-option--sel" : ""}`}
              onClick={() => habilitado && setValue(comercio)}
              disabled={!habilitado}
            >
              <span style={{ display: "flex", alignItems: "center", gap: 12, minWidth: 0, color: "var(--tinta)", fontSize: 17, lineHeight: 1.2 }}>
                {comercio.foto ? (
                  <img src={comercio.foto} alt="" loading="lazy" style={circulo} />
                ) : hayFotos ? (
                  <span aria-hidden="true" style={circulo}>🏪</span>
                ) : null}
                {comercio.nombre}
              </span>
              <span aria-hidden="true">›</span>
            </button>
          ))}
        </div>
      </div>
    );
  }
}
