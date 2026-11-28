import React from "react";

// Los estilos están en la hoja global que inyecta App.jsx (clases "sm-...").

// Lista fija por ahora; más adelante puede venir de la API.
const COMERCIOS = ["SuperMarket 62", "El Arca", "Video 12", "Danoi", "Bahía"];

export default function SelectorComercios({ value, setValue, habilitado = true }) {
  return (
    <div>
      <h3 className="sm-sel-title">🏪 Elegí el Comercio</h3>

      <div className="sm-options">
        {COMERCIOS.map((comercio) => (
          <button
            key={comercio}
            className={`sm-option${value === comercio ? " sm-option--sel" : ""}`}
            onClick={() => habilitado && setValue(comercio)}
            disabled={!habilitado}
          >
            {comercio}
            <span aria-hidden="true">›</span>
          </button>
        ))}
      </div>
    </div>
  );
}
