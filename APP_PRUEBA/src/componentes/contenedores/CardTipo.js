import React from "react";
// Componente para mostrar cada tipo de producto como Card
const CardTipo = ({ id, imagen, nombre, onClick }) => {
  return (
    <div
      className="card"
      style={{ width: "10rem", cursor: "pointer", margin: "10px" }}
      onClick={() => onClick(id)}
    >
      <img
        src={imagen}
        className="card-img-top"
        alt={nombre}
        style={{ objectFit: "cover", height: "8rem" }}
      />
      <div className="card-body p-2">
        <h5
          className="card-title text-center"
          style={{ fontSize: "0.9rem", margin: 0 }}
        >
          {nombre}
        </h5>
      </div>
    </div>
  );
};

export default CardTipo;