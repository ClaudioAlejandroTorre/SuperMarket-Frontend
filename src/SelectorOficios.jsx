import React from "react";
import { API_URL } from "./config";
import { ProductoFila, CSS_FILA, aItem } from "./Appi";

// Los estilos están en la hoja global que inyecta App.jsx (clases "sm-...").

// Botón "Ver Rubros": mismo tamaño y estilo que el de "🔥 Promociones" (Promos.jsx)
const CSS_RUBROS = `
.sm-rubros-link {
  display: flex; align-items: center; justify-content: space-between; gap: 12px;
  width: 100%; cursor: pointer; font: inherit; text-align: left;
  background: var(--blanco); color: var(--hoja-oscuro);
  border: 1.5px solid var(--hoja); border-radius: 14px; padding: 14px 18px;
  font-family: var(--display); font-weight: 800; font-size: 20px;
  transition: background .15s, color .15s;
}
.sm-rubros-link:hover { background: var(--hoja-claro); }
.sm-rubros-flecha { font-size: 26px; line-height: 1; transition: transform .2s; }
.sm-rubros-flecha--abierta { transform: rotate(90deg); }
/* Promociones pegado arriba de "Ver Rubros", dentro de la misma tarjeta blanca */
.sm-promos-junto:empty { display: none; }
.sm-promos-junto { margin-bottom: 10px; }
.sm-promos-junto > * { margin: 0 !important; padding: 0 !important; max-width: none !important; }
`;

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
    this.timerTeclado = null;   // cierra el teclado cuando el cliente deja de tipear
    this.ultimaTecla = 0;
    this.controladorFetch = null;
    this.inputRef = React.createRef();

    this.state = {
      filtro: "",
      oficiosFiltrados: [],
      detalles: {},
      productos: [],   // con comercio elegido: tarjetas de productos encontrados
      rubros: [],      // rubros relacionados, para "ver todo el rubro"
      cargando: false,
      verRubros: false,        // lista de rubros del comercio abierta
      rubrosComercio: null,    // null = todavía no se pidieron
      cargandoRubros: false,
      errorRubros: false,
    };
  }

  componentWillUnmount() {
    if (this.timerBusqueda) clearTimeout(this.timerBusqueda);
    if (this.timerTeclado) clearTimeout(this.timerTeclado);
    if (this.controladorFetch) this.controladorFetch.abort();
  }

  // Cierra el teclado para ver los productos, pero solo cuando el cliente dejó de tipear
  // un momento (si se cerraba en medio de una palabra, el dedo caía en la barra del navegador).
  programarCierreTeclado = () => {
    if (this.timerTeclado) clearTimeout(this.timerTeclado);
    const PAUSA_MS = 1300;
    const espera = Math.max(0, PAUSA_MS - (Date.now() - this.ultimaTecla));
    this.timerTeclado = setTimeout(() => {
      const input = this.inputRef.current;
      if (input && document.activeElement === input && this.state.productos.length > 0) {
        input.blur();
        this.mostrarResultados();
      }
    }, espera);
  };

  // Cuando el cliente terminó de escribir y hay productos, se pasan a la pantalla de resultados
  // (igual que al elegir un rubro: "Seguir con otro Producto" arriba y sin el campo de búsqueda)
  mostrarResultados = () => {
    const { productos, filtro, cargando } = this.state;
    if (cargando || productos.length === 0 || filtro.trim() === "") return;
    if (this.props.onMostrarResultados) this.props.onMostrarResultados(filtro.trim(), productos);
  };

  handleFiltro = (e) => {
    const texto = e.target.value;
    this.setState({ filtro: texto });

    // Mientras el cliente tipea, el teclado no se cierra
    this.ultimaTecla = Date.now();
    if (this.timerTeclado) clearTimeout(this.timerTeclado);
    if (this.timerBusqueda) clearTimeout(this.timerBusqueda);

    const filtroLimpio = texto.trim().toLowerCase();

    if (filtroLimpio === "") {
      if (this.controladorFetch) this.controladorFetch.abort();
      this.setState({ oficiosFiltrados: [], detalles: {}, productos: [], rubros: [], cargando: false });
      return;
    }

    this.timerBusqueda = setTimeout(async () => {
      if (this.controladorFetch) this.controladorFetch.abort();
      this.controladorFetch = new AbortController();

      this.setState({ cargando: true });

      try {
        const { comercioId } = this.props;

        // Con comercio elegido: se muestran directamente las tarjetas de los productos
        if (comercioId != null) {
          const respuesta = await fetch(
            `${API_URL}/comercios/${comercioId}/buscar?q=${encodeURIComponent(filtroLimpio)}`,
            { signal: this.controladorFetch.signal }
          );
          if (!respuesta.ok) throw new Error("Error al buscar productos");
          const datos = await respuesta.json();
          const productos = (datos.productos || []).map((p) => aItem(p));
          this.setState({ productos, rubros: datos.rubros || [], cargando: false }, () => {
            if (productos.length > 0) this.programarCierreTeclado();
          });
          return;
        }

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

        this.setState({ oficiosFiltrados: filtrados, detalles, cargando: false });
      } catch (error) {
        if (error.name !== "AbortError") {
          console.log("Error al buscar oficios:", error);
          this.setState({ cargando: false });
        }
      }
    }, 200);
  };

  // Tecla de búsqueda / Enter del teclado: se cierra el teclado para ver los productos
  alPresionarTecla = (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      if (this.inputRef.current) this.inputRef.current.blur();
      this.mostrarResultados();
    }
  };

  // Al abrir los rubros, el botón "Ver Rubros" sube hasta arriba de la pantalla:
  // así la lista queda a la vista sin tener que deslizar el dedo.
  rubrosRef = React.createRef();
  subirRubros = () => {
    requestAnimationFrame(() => {
      const boton = this.rubrosRef.current;
      if (!boton) return;
      const y = boton.getBoundingClientRect().top + window.scrollY - 8;
      try { window.scrollTo({ top: Math.max(0, y), behavior: "smooth" }); } catch (e) { window.scrollTo(0, Math.max(0, y)); }
    });
  };

  // "Ver Rubros": abre o cierra la lista de rubros del comercio (se pide una sola vez)
  alternarRubros = async () => {
    const abrir = !this.state.verRubros;
    this.setState({ verRubros: abrir }, () => { if (abrir) this.subirRubros(); });
    if (!abrir || this.state.cargandoRubros) return;
    if (this.state.rubrosComercio !== null && !this.state.errorRubros) return;
    this.setState({ cargandoRubros: true, errorRubros: false });
    try {
      const respuesta = await fetch(`${API_URL}/comercios/${this.props.comercioId}/rubros`);
      if (!respuesta.ok) throw new Error("Error al obtener los rubros");
      const datos = await respuesta.json();
      this.setState({ rubrosComercio: datos.rubros || [], cargandoRubros: false }, () => {
        if (this.state.verRubros) this.subirRubros();
      });
    } catch (error) {
      console.log("Error al cargar rubros:", error);
      this.setState({ cargandoRubros: false, errorRubros: true });
    }
  };

  // Vacía la búsqueda y sube hasta el buscador. No se abre el teclado:
  // aparece recién cuando el cliente toca el campo de búsqueda.
  limpiarBusqueda = () => {
    if (this.timerBusqueda) clearTimeout(this.timerBusqueda);
    if (this.controladorFetch) this.controladorFetch.abort();
    this.setState(
      { filtro: "", productos: [], rubros: [], oficiosFiltrados: [], detalles: {}, cargando: false },
      () => {
        const input = this.inputRef.current;
        if (input) {
          input.blur();
          input.scrollIntoView({ behavior: "smooth", block: "center" });
        }
      }
    );
  };

  // Botón / gesto "atrás" del celular (lo llama App.jsx). Devuelve true si lo resolvió acá:
  // primero borra la búsqueda escrita; si no había, cierra la lista de rubros abierta.
  // ¿Hay un paso atrás adentro del buscador? (búsqueda escrita o lista de rubros abierta)
  tieneAtras = () => this.state.filtro.trim() !== "" || !!this.state.verRubros;

  manejarAtras = () => {
    if (this.state.filtro.trim() !== "") {
      this.limpiarBusqueda();
      return true;
    }
    if (this.state.verRubros) {
      this.setState({ verRubros: false });
      return true;
    }
    return false;
  };

  render() {
    const { oficiosFiltrados, detalles, filtro, cargando, productos } = this.state;
    const { value, setValue, habilitado, comercioId } = this.props;

    return (
      <div>
        <div className="sm-input-wrap">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <circle cx="11" cy="11" r="7" />
            <path d="m20 20-3.5-3.5" />
          </svg>
          <input
            type="text"
            ref={this.inputRef}
            className="sm-input sm-input--buscar"
            placeholder="Escribí el producto que buscás"
            value={filtro}
            onChange={this.handleFiltro}
            onKeyDown={this.alPresionarTecla}
            enterKeyHint="search"
          />
        </div>

        {/* Link "Ver Rubros": solo con el buscador vacío */}
        {comercioId != null && filtro.trim() === "" && (
          <div className="sm-rubros-ver">
            <style>{CSS_RUBROS}</style>
            {/* Botón de Promociones (lo pasa App.jsx), arriba de "Ver Rubros" para que la lista de rubros quede pegada a su botón */}
            {this.props.debajoDeRubros && <div className="sm-promos-junto">{this.props.debajoDeRubros}</div>}
            <button ref={this.rubrosRef} type="button" className="sm-rubros-link" onClick={this.alternarRubros} aria-expanded={this.state.verRubros}>
              <span>📂 {this.state.verRubros ? "Ocultar Rubros" : "Ver Rubros"}</span>
              <span aria-hidden="true" className={`sm-rubros-flecha${this.state.verRubros ? " sm-rubros-flecha--abierta" : ""}`}>›</span>
            </button>
            {this.state.verRubros && (
              this.state.cargandoRubros ? (
                <p className="sm-status">Cargando rubros...</p>
              ) : this.state.errorRubros ? (
                <p className="sm-status sm-status--muted">No se pudieron cargar los rubros. Tocá "Ver Rubros" de nuevo.</p>
              ) : (this.state.rubrosComercio || []).length === 0 ? (
                <p className="sm-status sm-status--muted">Este comercio todavía no tiene productos cargados.</p>
              ) : (
                <div className="sm-options" style={{ marginTop: 8 }}>
                  {this.state.rubrosComercio.map((r) => (
                    <button
                      key={r.titulo}
                      type="button"
                      className="sm-option"
                      onClick={() => habilitado && setValue(r.titulo, "")}
                      disabled={!habilitado}
                    >
                      <span style={{ textAlign: "left", color: "var(--tomate)", fontSize: 19, fontWeight: 700 }}>
                        {r.titulo}
                        <small style={{ display: "block", fontSize: 12, fontWeight: 500, color: "var(--apagado)", marginTop: 2 }}>
                          {r.cantidad} {r.cantidad === 1 ? "producto" : "productos"}
                        </small>
                      </span>
                      <span aria-hidden="true">›</span>
                    </button>
                  ))}
                </div>
              )
            )}
          </div>
        )}

        {cargando && <p className="sm-status">Buscando...</p>}

        {comercioId == null && !cargando && filtro.trim() !== "" && oficiosFiltrados.length === 0 && (
          <p className="sm-status sm-status--muted">
            (No encontramos productos que coincidan con "{filtro.trim().toUpperCase()}")
          </p>
        )}

        {comercioId != null && !cargando && filtro.trim() !== "" && (
          productos.length === 0 ? (
            <p className="sm-status sm-status--muted">
              (No encontramos productos que coincidan con "{filtro.trim().toUpperCase()}")
            </p>
          ) : (
            <>
              <div className="sm-busq-head">
                <button
                  type="button"
                  className="sm-back sm-back--verde"
                  style={{ alignSelf: "flex-start" }}
                  onClick={this.limpiarBusqueda}
                >
                  ⬅ Buscar otro producto
                </button>
              </div>
              <div className="sm-lista">
                <style>{CSS_FILA}</style>
                {productos.map((item) => (
                  <ProductoFila
                    key={`${item.servicio}_${item.uid}`}
                    item={item}
                    carrito={this.props.carrito}
                    onAgregarUnidad={this.props.onAgregarUnidad}
                    onQuitarUnidad={this.props.onQuitarUnidad}
                    resaltar={filtro.trim()}
                  />
                ))}
              </div>
            </>
          )
        )}

        <div className="sm-options">
          {comercioId == null && oficiosFiltrados.map((item, index) => (
            <button
              key={`${item}-${index}`}
              className={`sm-option${value === item ? " sm-option--sel" : ""}`}
              onClick={() =>
                habilitado &&
                // Se pasa lo tecleado para mostrar primero los productos que coinciden
                setValue(item, filtro.trim())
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
