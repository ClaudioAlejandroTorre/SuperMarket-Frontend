import React, { useState, useEffect } from "react";
import { API_URL } from "./config";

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
      }
 else {
        const err = await res.text();
        alert("Error al registrar la opinión: " + err);
      }
    } catch (error) {
      console.error(error);
      alert("Fallo de red");
    }
  };

  return (
    <div style={styles.pageWrapper}>
      {onVolver && (
        <div style={{ textAlign: "center" }}>
          <button style={styles.buttonVolver} onClick={onVolver}>
            <span style={styles.iconContainer}>⬅</span>
            <span>Volver</span>
          </button>
        </div>
      )}

      <div style={styles.container}>
        {mostrarFormulario ? (
          <div style={{ marginBottom: "20px" }}>
            <textarea
              style={styles.textarea}
              placeholder="Comentario"
              value={comentario}
              onChange={(e) => setComentario(e.target.value)}
              rows={3}
            />
            <input
              type="number"
              min="0"
              max="10"
              style={styles.input}
              placeholder="Calificación (0 a 10)"
              value={calificacion}
              onChange={(e) => setCalificacion(e.target.value)}
            />
            <button onClick={enviarOpinion} style={styles.botonEnviar}>
              Enviar Opinión
            </button>
          </div>
        ) : (
          <button onClick={() => setMostrarFormulario(true)} style={styles.botonEnviar}>
            Agregar Opinión
          </button>
        )}

        {opiniones.length === 0 ? (
          <p style={{ fontStyle: "italic", marginBottom: "10px" }}>
            Aún no hay opiniones registradas.
          </p>
        ) : (
          opiniones
            .slice()
            .reverse()
            .map((op, index) => (
              <div key={index} style={styles.opinion}>
                <div style={styles.comentario}>"{op.comentario}"</div>
                <div style={styles.calificacion}>Calificación: {op.calificacion}</div>
                <div style={styles.fecha}>
                  Fecha:{" "}
                  {op.fecha ? op.fecha.split("T")[0].split("-").reverse().join("/") : "N/D"}
                </div>
              </div>
            ))
        )}
        {/* AGREGAR ESTE BLOQUE DEBAJO */}
        {onVolver && (
          <div style={{ textAlign: "center", marginTop: "15px" }}>
            <button style={styles.buttonVolver} onClick={onVolver}>
              <span style={styles.iconContainer}>⬅</span>
              <span>Volver</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

const styles = {
  pageWrapper: {
    maxWidth: "600px",
    margin: "0 auto",
    backgroundColor: "white",
    minHeight: "100vh",
    fontFamily: "sans-serif",
  },
  container: {
    padding: "20px",
  },
  opinion: {
    backgroundColor: "skyblue",
    marginBottom: "10px",
    padding: "12px",
    borderRadius: "6px",
  },
  buttonVolver: {
    display: "inline-flex",
    alignItems: "center",
    padding: "8px 14px",
    border: "2px solid green",
    borderRadius: "8px",
    backgroundColor: "white",
    marginTop: "20px",
    cursor: "pointer",
    fontSize: "16px",
    fontWeight: "bold",
    color: "#094712",
  },
  iconContainer: {
    backgroundColor: "skyblue",
    padding: "2px 6px",
    borderRadius: "4px",
    marginRight: "8px",
  },
  comentario: {
    fontStyle: "italic",
  },
  calificacion: {
    marginTop: "5px",
    fontWeight: "bold",
  },
  fecha: {
    marginTop: "4px",
    fontSize: "13px",
  },
  textarea: {
    width: "100%",
    boxSizing: "border-box",
    border: "1px solid #ccc",
    marginBottom: "10px",
    padding: "8px",
    borderRadius: "4px",
    fontFamily: "sans-serif",
    fontSize: "15px",
  },
  input: {
    width: "100%",
    boxSizing: "border-box",
    border: "1px solid #ccc",
    marginBottom: "10px",
    padding: "8px",
    borderRadius: "4px",
    fontSize: "15px",
  },
  botonEnviar: {
    width: "100%",
    backgroundColor: "#057a09",
    color: "white",
    padding: "10px",
    borderRadius: "8px",
    fontSize: "18px",
    marginBottom: "15px",
    border: "1px solid #CCC",
    cursor: "pointer",
  },
};
