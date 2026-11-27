import React, { useState, useEffect } from "react";
import { API_URL } from "./config";

// Los estilos están en la hoja global que inyecta App.jsx (clases "sm-...").

export default function Opi({ trabajadorId, onVolver }) {
  const [opiniones, setOpiniones] = useState([]);
  const [comentario, setComentario] = useState("");
  const [calificacion, setCalificacion] = useState("");
  const [mostrarFormulario, setMostrarFormulario] = useState(false);

  useEffect(() => {
    fetch(`${API_URL}/opiniones_por_trabajador/${trabajadorId}`)
      .then((res) => res.json())
      .then((data) => setOpiniones(Array.isArray(data) ? data.reverse() : []))
      .catch((err) => console.error("Error al cargar opiniones:", err));
  }, [trabajadorId]);

  const enviarOpinion = async () => {
    if (!comentario || !calificacion) {
      alert("Complete todos los campos");
      return;
    }

    try {
      const res = await fetch(`${API_URL}/opiniones/${trabajadorId}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          comentario,
          calificacion: parseInt(calificacion, 10),
        }),
      });

      if (res.ok) {
        const nuevas = await fetch(`${API_URL}/opiniones_por_trabajador/${trabajadorId}`)
          .then((r) => r.json())
          .catch((err) => {
            console.error("Error al actualizar opiniones:", err);
          });

        setOpiniones(Array.isArray(nuevas) ? nuevas.reverse() : []);
        setComentario("");
        setCalificacion("");
        setMostrarFormulario(false);
      } else {
        const err = await res.text();
        alert("Error al registrar la opinión: " + err);
      }
    } catch (error) {
      console.error(error);
      alert("Fallo de red");
    }
  };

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
            placeholder="Comentario"
            value={comentario}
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
          <button onClick={enviarOpinion} className="sm-btn sm-btn--full">
            Enviar Opinión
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

      {opiniones.length === 0 ? (
        <p className="sm-opi-empty">Aún no hay opiniones registradas.</p>
      ) : (
        opiniones
          .slice()
          .reverse()
          .map((op, index) => (
            <div key={index} className="sm-opinion">
              <p className="sm-opinion-text">"{op.comentario}"</p>
              <div className="sm-opinion-meta">
                <span className="sm-rating">Calificación: {op.calificacion}</span>
                <span className="sm-fecha">
                  Fecha:{" "}
                  {op.fecha ? op.fecha.split("T")[0].split("-").reverse().join("/") : "N/D"}
                </span>
              </div>
            </div>
          ))
      )}
    </div>
  );
}
