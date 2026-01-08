import React from "react";
import { Link } from "react-router-dom";
import { useContextUsuario } from '../../contexto/usuario/UsuarioContext'; // Asegúrate de tener el contexto disponible
import ModalBootstrap from "../modal/ModalBootstrap";
import CarritoProductos from "./CarritoProducto";
import CarritoServicios from "./CarritoServicio";

const ModalCarrito = ({ modalIsOpen, setModalIsOpen, carritoCita, carritoServicio }) => {
  const { usuario } = useContextUsuario();
  const isEmpleado = usuario?.tipo === "Empleado";

  const rutaCitas = isEmpleado ? "/app/admin/citas/nuevo" : "/app/clientes/citas/nuevo";
  const rutaPedidos = isEmpleado ? "/app/admin/pedidos/nuevo" : "/app/clientes/pedidos/nuevo";

  return (
    <ModalBootstrap
      isListItem={true}
      estiloBoton="custom-class"
      nombreBoton="Carrito"
      iconBoton="fas fa-shopping-cart"
      modalIsOpen={modalIsOpen}
      setModalIsOpen={setModalIsOpen}
      titulo="Carrito de compras seleccionadas"
    >
      <CarritoProductos carritoCita={carritoCita} />
      <div className="modal-footer">
        <Link
          to={rutaCitas}
          className="btn btn-primary"
          style={{ padding: "10px 20px", fontSize: "16px" }}
        >
          Guardar Mis Citas
        </Link>
      </div>
      <CarritoServicios carritoServicio={carritoServicio} />

      {/* Botones de acción */}
      <div className="modal-footer">
        <Link
          to={rutaPedidos}
          className="btn btn-warning"
          style={{ padding: "10px 20px", fontSize: "16px" }}
        >
          Guardar Mis Pedidos
        </Link>
      </div>
    </ModalBootstrap>
  );
};

export default ModalCarrito;
