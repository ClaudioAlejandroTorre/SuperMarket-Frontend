import React from "react";
import { API_URL } from "./config";
import emblemaImg from "./assets/emblema.png";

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
      const res = await fetch(`${API_URL}/Listo_trabajadoresPorServicio/${encodeURIComponent(query)}`);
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
      <div key={item.uid} style={styles.bloqueProducto}>
        <div style={styles.tituloServicio}>{item.servicio}</div>

        <div
          style={{
            ...styles.cardContainer,
            ...(cantidadEnCarrito > 0 ? styles.cardSeleccionada : {}),
          }}
        >
          <div style={styles.imagenWrapper}>
            {item.foto && item.foto.trim() !== "" ? (
              <img src={item.foto} alt={item.nombre} style={styles.imagenProducto} />
            ) : (
              <img src={emblemaImg} alt="Emblema" style={styles.imagenDefault} />
            )}
          </div>

          <div style={styles.nombreTexto}>{item.nombre}</div>

          <div style={styles.detalleTexto}>Descripción: {item.penales}</div>
          <div style={styles.detalleTexto}>Precio: $ {item.precio}</div>

          {cantidadEnCarrito === 0 ? (
            <button
              style={styles.carritoButtonInactivo}
              onClick={() => this.props.onAgregarUnidad(item)}
            >
              🛒 Agregar al carrito
            </button>
          ) : (
            <div style={styles.selectorCantidadBox}>
              <button
                style={styles.botonMenos}
                onClick={() => this.props.onQuitarUnidad(item)}
              >
                -
              </button>

              <div style={{ textAlign: "center" }}>
                <div style={styles.cantidadNumeroTexto}>
                  🛒 {cantidadEnCarrito} {cantidadEnCarrito === 1 ? "unid." : "unids."}
                </div>
                <div style={styles.subtotalProductoTexto}>
                  $ {(itemEnCarrito.precio * cantidadEnCarrito).toLocaleString("es-AR")}
                </div>
              </div>

              <button
                style={styles.botonMas}
                onClick={() => this.props.onAgregarUnidad(item)}
              >
                +
              </button>
            </div>
          )}

          <div
            style={styles.opinionText}
            onClick={() => this.props.onVerOpiniones(item.idt)}
          >
            Ver opiniones 💬💬💬💬💬
          </div>
        </div>
      </div>
    );
  };

  render() {
    const { mostrarInputClave, claveInput, resultados } = this.state;

    return (
      <div style={styles.scrollContenido}>
        {mostrarInputClave && (
          <div style={styles.bloqueClave}>
            <label>Ingresá tu DNI:</label>
            <input
              style={styles.inputDni}
              value={claveInput}
              onChange={(e) => this.setState({ claveInput: e.target.value })}
            />
            <button onClick={this.verificarClave}>Verificar Clave</button>
          </div>
        )}

        {resultados?.length > 0 ? (
          resultados.map((item) => this.renderProducto(item))
        ) : (
          <p style={styles.sinResultados}>Producto inexistente</p>
        )}
      </div>
    );
  }
}

const styles = {
  scrollContenido: {
    padding: "16px",
    paddingBottom: "140px",
    maxWidth: "520px",
    margin: "0 auto",
  },
  bloqueProducto: { marginBottom: "22px" },
  bloqueClave: { margin: "20px 0" },
  inputDni: { border: "1px solid #ccc", width: "100%", margin: "10px 0", padding: "8px" },
  sinResultados: { textAlign: "center", color: "blue", marginTop: "20px", fontSize: "18px" },
  tituloServicio: {
    color: "green",
    textAlign: "center",
    fontSize: "18px",
    fontWeight: "bold",
    marginBottom: "6px",
  },
  imagenWrapper: {
    width: "100%",
    display: "flex",
    justifyContent: "center",
    marginBottom: "10px",
  },
  imagenProducto: {
    width: "240px",
    height: "240px",
    borderRadius: "10px",
    objectFit: "cover",
  },
  imagenDefault: {
    width: "100px",
    height: "100px",
    borderRadius: "4px",
    objectFit: "contain",
  },
  nombreTexto: {
    color: "gold",
    fontSize: "20px",
    fontWeight: "bold",
    textAlign: "center",
    marginBottom: "8px",
  },
  detalleTexto: { color: "white", fontSize: "17px", margin: "4px 0" },
  cardContainer: {
    backgroundColor: "#094712",
    padding: "16px",
    borderRadius: "10px",
    border: "2px solid transparent",
  },
  cardSeleccionada: { borderColor: "#ffd700" },
  carritoButtonInactivo: {
    backgroundColor: "#e67e22",
    color: "#fff",
    fontWeight: "bold",
    fontSize: "16px",
    padding: "12px",
    borderRadius: "8px",
    border: "none",
    display: "block",
    margin: "14px auto 0",
    width: "85%",
    cursor: "pointer",
  },
  selectorCantidadBox: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: "#042609",
    border: "1px solid #ffd700",
    borderRadius: "8px",
    margin: "14px auto 0",
    padding: "8px 12px",
    width: "85%",
  },
  botonMenos: {
    backgroundColor: "#c0392b",
    color: "#fff",
    width: "38px",
    height: "38px",
    borderRadius: "6px",
    border: "none",
    fontSize: "22px",
    fontWeight: "bold",
    cursor: "pointer",
  },
  botonMas: {
    backgroundColor: "#27ae60",
    color: "#fff",
    width: "38px",
    height: "38px",
    borderRadius: "6px",
    border: "none",
    fontSize: "22px",
    fontWeight: "bold",
    cursor: "pointer",
  },
  cantidadNumeroTexto: { color: "#fff", fontSize: "16px", fontWeight: "bold" },
  subtotalProductoTexto: { color: "#ffd700", fontSize: "14px", fontWeight: "600" },
  opinionText: {
    color: "skyblue",
    marginTop: "12px",
    textAlign: "center",
    textDecoration: "underline",
    cursor: "pointer",
  },
};
