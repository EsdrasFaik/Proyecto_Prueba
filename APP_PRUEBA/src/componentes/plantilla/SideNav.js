import React, { useState, useEffect, useMemo } from "react";
import { Link, useLocation } from "react-router-dom";
import {
  ImagenCliente,
  ImagenEmpleado,
  ImagenMesero,
} from "../../configuracion/apiUrls";
import { useContextUsuario } from "../../contexto/usuario/UsuarioContext";
import CerrarSesionButton from "../contenedores/CerrarSesion";
import NavItems from "./NavItems";
import RelojDigital from "./RelojDigital";
import { NegocioConfig } from "../../configuracion/Empresa";

const navItemEmpleados = [
  {
    nombre: "Productos",
    icono: "fas fa-tag",
    url: "/app/admin/productos",
    urls: [
      { url: "/app/admin/productos/nuevo", permiso: "Nuevo", nombre: "Nuevo" },
      { url: "/app/admin/productos/buscar", permiso: "Buscar", nombre: "Buscar" },
      { url: "/app/admin/productos/editar", permiso: "Editar", nombre: "Editar" },
      { url: "/app/admin/productos/tipos", permiso: "Tipos", nombre: "Categorias" },
      { url: "/app/admin/productos/promociones", permiso: "Promociones", nombre: "Promociones" },
    ]
  },
];


const SideNav = () => {
  const { usuario } = useContextUsuario();
  const location = useLocation();
  const [expandedItems, setExpandedItems] = useState([]);
  const normalizarRuta = (ruta = "") => ruta.replace(/\/+$/, "");
  const accesosUsuario = useMemo(() => {
    return Object.fromEntries(
      (usuario?.accesos || [])
        .filter((item) => item?.ruta && item?.permisos)
        .map((item) => {
          const ruta = normalizarRuta(item.ruta);
          const permisos = item.permisos.split(",").map((p) => p.trim());
          return [ruta, permisos];
        })
    );
  }, [usuario?.accesos]);

  const navFiltrado = (navItems) => {
    return navItems
      .map((item) => {
        const rutaItem = normalizarRuta(item.url || "");
        const permisos = accesosUsuario[rutaItem];
        if (!permisos) return null;

        const urlsFiltradas =
          item.urls?.filter((sub) => sub.permiso && permisos.includes(sub.permiso)) || [];
        return urlsFiltradas.length > 0 ? { ...item, urls: urlsFiltradas } : null;
      })
      .filter(Boolean);
  };

  const navItems = useMemo(() => {
    switch (usuario?.tipo) {
      case "Empleado":
        return navFiltrado(navItemEmpleados);
      default:
        return [];
    }
  }, [usuario?.tipo, accesosUsuario]);

 

  const handleMenuToggle = (index) => {
    setExpandedItems((prev) =>
      prev.includes(index) ? prev.filter((item) => item !== index) : [...prev, index]
    );
  };

  const isMenuExpanded = (index) => expandedItems.includes(index);

  const imagen = usuario?.datoPersonales?.imagen
    ? usuario.tipo === "Cliente"
      ? ImagenCliente + usuario.datoPersonales.imagen
      : usuario.tipo === "Mesero"
        ? ImagenMesero + usuario.datoPersonales.imagen
        : ImagenEmpleado + usuario.datoPersonales.imagen
    : ImagenCliente + "clientes.jpeg";

  const nombreUsuario =
    usuario?.login != null
      ? `${usuario.datoPersonales.primerNombre} ${usuario.datoPersonales.primerApellido}`
      : "Usuario";

  const rutaPerfil =
    usuario?.tipo === "Empleado"
      ? "/app/admin/perfil"
      : usuario?.tipo === "Mesero"
        ? "/app/meseros/perfil"
        : usuario?.tipo === "Cocina"
          ? "/app/cocina/perfil"
          : usuario?.tipo === "Cliente"
            ? "/app/clientes/perfil"
            : "#";

  const rutaInicio =
    usuario?.tipo === "Empleado"
      ? "/app/admin/empleados/"
      : usuario?.tipo === "Mesero"
        ? "/app/meseros/"
        : usuario?.tipo === "Cocina"
          ? "/app/cocina/"
          : usuario?.tipo === "Cliente"
            ? "/app/clientes/"
            : "/app/home";

  return (
    <aside className="main-sidebar elevation-4" style={{
      backgroundColor: "#0f172a", // Fondo azul oscuro profundo (moderno)
      borderRight: "1px solid rgba(255,255,255,0.05)",
      transition: "width 0.3s ease",
      overflowX: "hidden"
    }}>

      {/* Header con Logo */}
      <Link to={rutaInicio} className="brand-link" style={{
        padding: "25px 15px",
        borderBottom: "1px solid rgba(255,255,255,0.05)",
        display: "flex",
        alignItems: "center",
        textDecoration: "none"
      }}>
        <img
          src="/APPTEST.png"
          alt="Logo"
          className="brand-image img-circle"
          style={{
            width: "38px",
            height: "38px",
            border: "2px solid #3b82f6",
            boxShadow: "0 0 15px rgba(59, 130, 246, 0.5)"
          }}
        />
        <span className="brand-text ml-3" style={{
          color: "#fff",
          fontWeight: "700",
          fontSize: "1.3rem",
          letterSpacing: "1px"
        }}>APPTEST</span>
      </Link>

      <div className="sidebar" style={{ padding: "0 12px" }}>

        {/* Perfil de Usuario Premium */}
        <div className="user-panel mt-4 mb-4" style={{
          background: "rgba(255,255,255,0.03)",
          borderRadius: "15px",
          padding: "12px",
          border: "1px solid rgba(255,255,255,0.05)"
        }}>
          <Link to={rutaPerfil} className="d-flex align-items-center" style={{ textDecoration: "none" }}>
            <div className="image">
              <img
                src={imagen}
                className="img-circle elevation-2"
                alt="User"
                crossOrigin="anonymous"
                style={{ width: "40px", height: "40px", objectFit: "cover" }}
              />
            </div>
            <div className="info ml-3">
              <span className="d-block" style={{ color: "#f8fafc", fontWeight: "600", fontSize: "0.9rem" }}>
                {nombreUsuario}
              </span>
              <span className="text-success" style={{ fontSize: "0.7rem", fontWeight: "bold", display: "flex", alignItems: "center" }}>
                <span style={{ width: "8px", height: "8px", background: "#22c55e", borderRadius: "50%", marginRight: "5px" }}></span>
                En línea
              </span>
            </div>
          </Link>
        </div>

        {/* Menú de Navegación */}
        <nav className="mt-2">
          <ul className="nav nav-pills nav-sidebar flex-column nav-child-indent" role="menu">
            <li className="nav-header" style={{
              color: "#64748b",
              fontSize: "0.7rem",
              fontWeight: "800",
              letterSpacing: "1.5px",
              padding: "10px 15px",
              textTransform: "uppercase"
            }}>
              Menu Principal
            </li>

            
            <NavItems
              items={navItems}
              handleMenuToggle={handleMenuToggle}
              isMenuExpanded={isMenuExpanded}
            />
            <li className="nav-item mt-5">
              <RelojDigital />
            </li>
          </ul>
        </nav>
      </div>

      {/* Footer Fijo con Botón Cerrar Sesión */}
      <div className="sidebar-footer" style={{
        position: "absolute",
        bottom: 0,
        width: "100%",
        padding: "20px",
        background: "linear-gradient(to top, #0f172a 80%, transparent)",
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center"
      }}>
        <CerrarSesionButton />
        <button className="btn btn-link p-0" style={{ color: "#64748b" }}>
          <i className="fas fa-cog"></i>
        </button>
      </div>
    </aside>
  );
};

export default SideNav;
