import React, { useState, useEffect } from "react";
import { API_URL } from "./config";

// Los estilos están en la hoja global que inyecta App.jsx (clases "sm-...").
// Las opiniones son sobre el COMERCIO (no sobre un producto).

export default function Opi({ comercioId, comercioNombre, onVolver }) {
  const [opiniones, setOpiniones] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [comentario, setComentario] = useState("");
  const [calificacion, setCalificacion] = useState("");
  const [mostrarFormulario, setMostrarFormulario] = useState(false);
  const [enviando, setEnviando] = useState(false);

  const cargarOpiniones = async () => {
    try {
      const res = await fetch(`${API_URL}/comercios/${comercioId}/opiniones`);
      const data = await res.json();
      setOpiniones(Array.isArray(data) ? data : []); // el servidor las entrega de la más nueva a la más vieja
    } catch (err) {
      console.error("Error al cargar opiniones:", err);
    } finally {
      setCargando(false);
    }
  };

  useEffect(() => {
    setCargando(true);
    cargarOpiniones();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [comercioId]);

  const enviarOpinion = async () => {
    const nota = parseInt(calificacion, 10);
    if (!comentario.trim() || Number.isNaN(nota)) {
      alert("Complete todos los campos");
      return;
    }
    if (nota < 0 || nota > 10) {
      alert("La calificación debe estar entre 0 y 10");
      return;
    }

    setEnviando(true);
    try {
      const res = await fetch(`${API_URL}/comercios/${comercioId}/opiniones`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ comentario: comentario.trim(), calificacion: nota }),
      });

      if (res.ok) {
        await cargarOpiniones();
        setComentario("");
        setCalificacion("");
        setMostrarFormulario(false);
      } else {
        let detalle = "";
        try {
          const err = await res.json();
          detalle = typeof err.detail === "string" ? err.detail : "";
        } catch (e) {
          /* sin cuerpo */
        }
        alert("Error al registrar la opinión" + (detalle ? ": " + detalle : ""));
      }
    } catch (error) {
      console.error(error);
      alert("Fallo de red");
    } finally {
      setEnviando(false);
    }
  };

  const promedio =
    opiniones.length > 0
      ? (opiniones.reduce((acc, op) => acc + (Number(op.calificacion) || 0), 0) / opiniones.length).toFixed(1)
      : null;

  return (
    <div className="sm-opi">
      {onVolver && (
        <div style={{ marginBottom: 16 }}>
          <button className="sm-back" onClick={onVolver}>
            <span>⬅</span>
            <span>Volver</span>
          </button>
        </div>
      )}

      {mostrarFormulario ? (
        <div className="sm-form">
          <textarea
            className="sm-input sm-input--plain sm-textarea"
            placeholder={comercioNombre ? `Tu opinión sobre ${comercioNombre}` : "Comentario"}
            value={comentario}
            maxLength={500}
            onChange={(e) => setComentario(e.target.value)}
            rows={3}
          />
          <input
            type="number"
            min="0"
            max="10"
            className="sm-input sm-input--plain"
            placeholder="Calificación (0 a 10)"
            value={calificacion}
            onChange={(e) => setCalificacion(e.target.value)}
          />
          <button onClick={enviarOpinion} disabled={enviando} className="sm-btn sm-btn--full">
            {enviando ? "Enviando..." : "Enviar Opinión"}
          </button>
        </div>
      ) : (
        <button
          onClick={() => setMostrarFormulario(true)}
          className="sm-btn sm-btn--full"
          style={{ marginBottom: 18 }}
        >
          Agregar Opinión
        </button>
      )}

      {promedio !== null && (
        <p style={{ fontWeight: 700, margin: "0 0 12px" }}>
          Calificación promedio: {promedio} · {opiniones.length}{" "}
          {opiniones.length === 1 ? "opinión" : "opiniones"}
        </p>
      )}

      {cargando ? (
        <p className="sm-opi-empty">Cargando opiniones...</p>
      ) : opiniones.length === 0 ? (
        <p className="sm-opi-empty">Aún no hay opiniones registradas.</p>
      ) : (
        opiniones.map((op) => (
          <div key={op.id} className="sm-opinion">
            <p className="sm-opinion-text">"{op.comentario}"</p>
            <div className="sm-opinion-meta">
              <span className="sm-rating">Calificación: {op.calificacion}</span>
              <span className="sm-fecha">
                Fecha: {op.fecha ? op.fecha.split("T")[0].split("-").reverse().join("/") : "N/D"}
              </span>
            </div>
          </div>
        ))
      )}
    </div>
  );
}
