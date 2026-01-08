import React from "react";
import { Link } from "react-router-dom";
import { useContextUsuario } from '../../contexto/usuario/UsuarioContext';
import ModalBootstrap from "../modal/ModalBootstrap";
import CarritoServicios from "./CarritoServicio";

const ModalCarritoCitas = ({ modalIsOpen, setModalIsOpen, carritoCita }) => {
  const { usuario } = useContextUsuario();
  const isEmpleado = usuario?.tipo === "Empleado";

  const rutaCitas = isEmpleado ? "/app/admin/citas/editar" : "/app/clientes/citas/nuevo";

  return (
    <ModalBootstrap
      estiloBoton="btn btn-link text-secondary p-0"
      iconBoton="fas fa-shopping-cart"
      modalIsOpen={modalIsOpen}
      setModalIsOpen={setModalIsOpen}
      titulo={isEmpleado ? "Servicios Pendientes" : "Carrito de Compras Seleccionadas"}
      pie={
        <Link
          to={rutaCitas}
          className="btn btn-primary mx-2"
          style={{ fontSize: "16px" }}
        >
          {isEmpleado ? "Ver Citas Pendientes" : "Guardar mis citas"}
        </Link>
      }
    >
      <CarritoServicios carritoServicio={carritoCita} isEmpleado={isEmpleado} />
    </ModalBootstrap>
  );
};

export default ModalCarritoCitas;
