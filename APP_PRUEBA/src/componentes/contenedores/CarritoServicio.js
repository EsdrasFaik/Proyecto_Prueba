import React from "react";
import { useContextUsuario } from "../../contexto/usuario/UsuarioContext";

const CarritoServicios = () => {
    const { carritoCitas = [] } = useContextUsuario();
    return (
        <div className="container">
            {/* Título */}
            <h4 className="text-info fw-bold mb-3">Servicio seleccionados</h4>
            {/* Contenido del carrito */}
            {carritoCitas.length === 0 ? (
                <p className="text-muted text-center fst-italic">
                    No tienes servicios en tu carrito.
                </p>
            ) : (
                <ul className="list-group list-group-flush">
                    {carritoCitas.map((servicio) => (
                        <li
                            key={servicio.id}
                            className="list-group-item d-flex justify-content-between align-items-center px-3 py-2 border-bottom"
                        >
                            <span className="fw-medium">{servicio.nombre}</span>
                            <span className="badge bg-info rounded-pill">
                                L {servicio.precio}
                            </span>
                        </li>
                    ))}
                </ul>
            )}
        </div>
    );
};

export default CarritoServicios;
