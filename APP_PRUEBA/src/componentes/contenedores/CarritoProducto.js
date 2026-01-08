import React from "react";
import { useContextUsuario } from "../../contexto/usuario/UsuarioContext";

const CarritoProductos = () => {
    const { carritoPedidos = [] } = useContextUsuario();
    return (
        <div className="container">
            {/* Título */}
            <h4 className="text-primary fw-bold mb-3">Productos seleccionados</h4>
            {/* Contenido del carrito */}
            {carritoPedidos.length === 0 ? (
                <p className="text-muted text-center fst-italic">
                    No tienes productos en tu carrito.
                </p>
            ) : (
                <ul className="list-group list-group-flush">
                    {carritoPedidos.map((producto) => (
                        <li
                            key={producto.id}
                            className="list-group-item d-flex justify-content-between align-items-center px-3 py-2 border-bottom"
                        >
                            <span className="fw-medium">{producto.nombre}</span>
                            <span className="badge bg-primary rounded-pill">
                                L {producto.precio}
                            </span>
                        </li>
                    ))}
                </ul>
            )}
        </div>
    );
};

export default CarritoProductos;