import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import { useContextEmpleado } from "../../contexto/empleado/EmpleadoContext";
import { useContextUsuario } from "../../contexto/usuario/UsuarioContext";

import { AxiosPrivado } from "../axios/Axios";

import ModoOscuro from "./ModoOscuro";

const Header = () => {
  const navigate = useNavigate();

  const empleadoContext = useContextEmpleado() || {};
  const usuarioContext = useContextUsuario() || {};
  const { usuario } = usuarioContext;
  const tipoUsuario = usuario?.tipo;

  const { carritoCitas = [], carritoPedidos = [] } = usuarioContext;

  const [citasPendientes, setCitasPendientes] = useState(0);
  const [pedidosPendientes, setPedidosPendientes] = useState(0);
  const [modalIsOpenCitas, setModalIsOpenCitas] = useState(false);
  const [modalIsOpenPedidos, setModalIsOpenPedidos] = useState(false);
  const [isCajaOpen, setIsCajaOpen] = useState(false);

  const { alertas = [], listaProductosBajoStock = [] } = empleadoContext;

  const underStockCount = listaProductosBajoStock.length;
  const creditosVencidosCount = alertas.length;
  

  useEffect(() => {
    if (tipoUsuario === "Empleado") {
  
  
    }
  }, [tipoUsuario]);





  return (
    <>
      <nav className="main-header navbar navbar-expand navbar-white navbar-light bg-transparent">
        <ul className="navbar-nav">
          <li className="nav-item">
            <a className="nav-link" data-widget="pushmenu" href="#" role="button">
              <i className="fas fa-bars"></i>
            </a>
          </li>
          {tipoUsuario === "Cliente" && (
            <>
          <li className="nav-item d-none d-sm-inline-block">
                <Link to="/app/clientes/productos" className="nav-link">Productos</Link>
          </li>
            </>
          )}
        </ul>
        <ul className="navbar-nav ml-auto">
          
         
         
          {/* Botones funcionales */}
          <li className="nav-item">
            <a className="nav-link" data-widget="fullscreen" href="#" role="button">
              <i className="fas fa-expand-arrows-alt"></i>
            </a>
          </li>
          <ModoOscuro/>
        </ul>
      </nav>
    </>
  );
};

export default Header;
