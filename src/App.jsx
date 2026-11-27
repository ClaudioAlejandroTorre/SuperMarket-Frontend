import React from "react";
import Appi from "./Appi";
import SelectorOficios from "./SelectorOficios";
import { API_URL } from "./config";
import laburantesImg from "./assets/Laburantes.png";
import Opi from './Opi'; // Ajusta la ruta si está en otra carpeta, ej: './components/Opi'


export default class App extends React.Component {
  constructor(props) {
    super(props);
    this.state = {
      latitud: null, longitud: null, value: "", otrabusqueda: false,
      acceptedTerms: true, showTermsModal: false, mostrarOpi: false,
      trabajadorId: null, carrito: {},
    };
  }

  getWebDeviceId = () => {
    let id = localStorage.getItem("web_device_id");
    if (!id) {
      id = "WEB-" + Math.random().toString(36).substring(2, 12).toUpperCase();
      localStorage.setItem("web_device_id", id);
    }
    return id;
  };

  agregarUnidadCarrito = (item) => {
    this.setState((prev) => {
      const nuevoCarrito = { ...prev.carrito };
      const key = `${item.servicio}_${item.uid}`;
      const precio = parseFloat(String(item.precio).replace(/[^0-9.-]+/g, "")) || 0;
      if (nuevoCarrito[key]) {
        nuevoCarrito[key] = { ...nuevoCarrito[key], cantidad: nuevoCarrito[key].cantidad + 1 };
      } else {
        nuevoCarrito[key] = {
          keyGlobal: key, uid: item.uid, idt: item.idt, nombre: item.nombre,
          penales: item.penales, servicio: item.servicio, whatsapp: item.whatsapp,
          token: item.token, precio, cantidad: 1,
        };
      }
      return { carrito: nuevoCarrito };
    });
  };

  quitarUnidadCarrito = (item) => {
    this.setState((prev) => {
      const nuevoCarrito = { ...prev.carrito };
      const key = `${item.servicio}_${item.uid}`;
      if (!nuevoCarrito[key]) return null;
      if (nuevoCarrito[key].cantidad > 1) {
        nuevoCarrito[key] = { ...nuevoCarrito[key], cantidad: nuevoCarrito[key].cantidad - 1 };
      } else {
        delete nuevoCarrito[key];
      }
      return { carrito: nuevoCarrito };
    });
  };

  vaciarCarrito = () => this.setState({ carrito: {} });

  obtenerResumenCarrito = () => {
    const items = Object.values(this.state.carrito);
    const cantidad = items.reduce((acc, p) => acc + p.cantidad, 0);
    const total = items.reduce((acc, p) => acc + p.precio * p.cantidad, 0);
    return { cantidad, total, items };
  };

  registrarTrackingPedido = async (wasap, dni) => {
    try {
      const combinedId = `${this.getWebDeviceId()}-NAVEGADOR-${wasap}-CONTACTO:${dni}`;
      await fetch(`${API_URL}/tracking/`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          latitud: parseFloat(this.state.latitud || 0),
          longitud: parseFloat(this.state.longitud || 0),
          id_android: combinedId,
        }),
      });
    } catch (e) { console.log("Error tracking:", e); }
  };
  guardarUbicacion = (lat, lon) => this.setState({ latitud: lat, longitud: lon });
  
  renderTotalizadorGlobal = () => {
    const { cantidad, total } = this.obtenerResumenCarrito();
    if (cantidad === 0) return null;

    return (
      <div style={styles.totalizadorFijo}>
        <div>
          <div style={styles.totalizadorCantidad}>
            🛒 {cantidad} {cantidad === 1 ? "artículo" : "artículos"}
          </div>
          <div style={styles.totalizadorMonto}>$ {total.toLocaleString("es-AR")}</div>
        </div>

        <div style={{ display: "flex", gap: "8px" }}>
          <button
            style={styles.pedirButton}
            onClick={() => {
              try {
                const { items, total } = this.obtenerResumenCarrito();
                const primerProducto = items.length > 0 ? items[0] : null;
                let tel = String(primerProducto?.whatsapp || primerProducto?.wsapp || "").replace(/[^0-9]/g, "");

                if (!tel) {
                  alert("No se encontró teléfono del comercio.");
                  return;
                }

                // Asegura formato internacional Argentina (549...) si el número vino sin 54
                if (tel.length === 10) {
                  tel = "549" + tel;
                } else if (tel.startsWith("0")) {
                  tel = "549" + tel.slice(1);
                }

                const lineas = items
                  .map((p) => "• " + p.cantidad + " x " + p.nombre + " - $ " + (p.precio * p.cantidad).toLocaleString("es-AR"))
                  .join("\n");

                const texto =
                  "Hola! Quisiera realizar el siguiente pedido:\n\n" +
                  lineas + "\n\n" +
                  "*Total: $ " + total.toLocaleString("es-AR") + "*\n\n" +
                  "Se te informará por WhatsApp cuando podes retirar tu pedido. Respondé ahora la Forma de Pago y tu número de DNI. Gracias";

                this.registrarTrackingPedido(tel, String(primerProducto?.token || ""));

          <button
            style={styles.pedirButton}
            onClick={() => {
              try {
                const { items, total } = this.obtenerResumenCarrito();
                const primerProducto = items.length > 0 ? items[0] : null;
                let tel = String(primerProducto?.whatsapp || primerProducto?.wsapp || "").replace(/[^0-9]/g, "");

                if (!tel) {
                  alert("No se encontró teléfono del comercio.");
                  return;
                }

                // Asegura formato internacional Argentina (549...) si el número vino sin 54
                if (tel.length === 10) {
                  tel = "549" + tel;
                } else if (tel.startsWith("0")) {
                  tel = "549" + tel.slice(1);
                }

                const lineas = items
                  .map((p) => "• " + p.cantidad + " x " + p.nombre + " - $ " + (p.precio * p.cantidad).toLocaleString("es-AR"))
                  .join("\n");

                const texto =
                  "Hola! Quisiera realizar el siguiente pedido:\n\n" +
                  lineas + "\n\n" +
                  "*Total: $ " + total.toLocaleString("es-AR") + "*\n\n" +
                  "Se te informará por WhatsApp cuando podes retirar tu pedido. Respondé ahora la Forma de Pago y tu número de DNI. Gracias";

                this.registrarTrackingPedido(tel, String(primerProducto?.token || ""));

                const urlWa = `https://whatsapp.com{tel}&text=${encodeURIComponent(texto)}`;
                const esMovil = /Android|iPhone|iPad|iPod/i.test(navigator.userAgent);

                if (esMovil) {
                  window.location.href = urlWa;
                } else {
                  window.open(urlWa, "_blank");
                }
              } catch (err) {
                alert("Error al abrir WhatsApp: " + err.message);
              }
            }}
          >
            💬 Pedir
          </button>
                const esMovil = /Android|iPhone|iPad|iPod/i.test(navigator.userAgent);

                if (esMovil) {
                  window.location.href = urlWa;
                } else {
                  window.open(urlWa, "_blank");
                }
              } catch (err) {
                alert("Error al abrir WhatsApp: " + err.message);
              }
            }}
          >
            💬 Pedir
          </button>



          <button style={styles.vaciarButton} onClick={this.vaciarCarrito}>
            Vaciar
          </button>
        </div>
      </div>
    );
  };



  render() {
if (this.state.mostrarOpi) {
    return (
      <div style={{ padding: "20px", textAlign: "center" }}>
        <button onClick={() => this.setState({ mostrarOpi: false })}>⬅ Volver</button>
        <p>Opiniones sobre el producto: {this.state.trabajadorId}</p>

        {/* Aquí renderizas el componente pasando el ID */}
        <Opi trabajadorId={this.state.trabajadorId} />
      </div>
    );
  }

    if (this.state.value) {
      return (
        <div style={{ minHeight: "100vh", backgroundColor: "#fff" }}>
          <div style={{ textAlign: "center", paddingTop: "16px" }}>
            <button style={styles.buttonVolverRubro} onClick={() => this.setState({ value: "", otrabusqueda: true })}>
              ⬅ Seguir con otro Producto
            </button>
          </div>
          <Appi
            tieneAcceso={this.state.value} userLatitud={this.state.latitud} userLongitud={this.state.longitud}
            carrito={this.state.carrito} onAgregarUnidad={this.agregarUnidadCarrito}
            onQuitarUnidad={this.quitarUnidadCarrito}
            onVerOpiniones={(id) => this.setState({ mostrarOpi: true, trabajadorId: id })}
          />
          {this.renderTotalizadorGlobal()}
        </div>
      );
    }

    return (
      <div style={styles.pageContainer}>
        <h1 style={styles.mainTitle}>SUPERMARKET <br /><span style={{ fontSize: "18px" }}>Más cerca y más Barato</span></h1>

        <SelectorOficios
          value={this.state.value} setValue={(val) => this.setState({ value: val })}
          habilitado={true} otrabusqueda={this.state.otrabusqueda}
          onUbicacionObtenida={this.guardarUbicacion} latitud={this.state.latitud} longitud={this.state.longitud}
        />

        <div style={{ textAlign: "center", marginTop: "24px" }}>
          <img src={laburantesImg} alt="SuperMarket" style={{ width: "160px", height: "240px", borderRadius: "10px", objectFit: "cover" }} />
          <p style={{ color: "blue", fontSize: "13px", marginTop: "12px" }}>Consultas por e-mail:<br />soporte.supermarket@gmail.com</p>
        </div>

        {this.renderTotalizadorGlobal()}
      </div>
    );

  }
}

const styles = {
  pageContainer: { maxWidth: "600px", margin: "0 auto", padding: "20px", paddingBottom: "120px", fontFamily: "sans-serif" },
  mainTitle: { fontSize: "24px", fontWeight: "bold", textAlign: "center", textDecoration: "underline", color: "#057a09" },
  buttonVolverRubro: { padding: "8px 16px", border: "2px solid red", borderRadius: "8px", backgroundColor: "white", color: "green", fontSize: "16px", fontWeight: "bold", cursor: "pointer" },
  totalizadorFijo: { position: "fixed", bottom: 0, left: 0, right: 0, zIndex: 999, backgroundColor: "#042609", borderTop: "2px solid #ffd700", padding: "12px 20px", display: "flex", justifyContent: "space-between", alignItems: "center" },
  totalizadorCantidad: { color: "#d4edda", fontSize: "14px", fontWeight: "600" },
  totalizadorMonto: { color: "#ffd700", fontSize: "20px", fontWeight: "bold" },
  pedirButton: { backgroundColor: "#25D366", color: "#fff", fontWeight: "bold", fontSize: "16px", padding: "10px 16px", borderRadius: "8px", border: "none", cursor: "pointer" },
  vaciarButton: { backgroundColor: "#c0392b", color: "#fff", fontWeight: "bold", fontSize: "14px", padding: "10px 12px", borderRadius: "8px", border: "none", cursor: "pointer" },
};
