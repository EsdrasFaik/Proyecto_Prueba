import React, { useState, useEffect } from "react";
import Card from "../../../../componentes/contenedores/Card";
import Page from "../../../../componentes/plantilla/Page";
import { useContextUsuario } from "../../../../contexto/usuario/UsuarioContext";
import { useContextProducto } from "../../../../contexto/producto/ProductoContext";
import TablaBuscarProductos from "./TablaBuscarProductos";
import {
  ProductosNombre,
  ProductosCodigo,
  ProductosListar,
} from "../../../../configuracion/apiUrls";
import { useContextEmpleado } from "../../../../contexto/empleado/EmpleadoContext";

const HomeBuscarProductos = () => {
  const { listaProductos, setListaProductos, ActualizarLista } = useContextEmpleado();
  const { token } = useContextUsuario();
  const [busqueda, setBusqueda] = useState("");
  const [tipoBusqueda, setTipoBusqueda] = useState("nombre");
  const [errorBusqueda, setErrorBusqueda] = useState(false);

  const datos = {
    titulo: {
      titulo: "Busqueda productos",
      url: "/app/productos",
      tituloUrl: "productos",
      nombreUrl: "buscar",
    },
  };

  useEffect(() => {
    // Cargar la lista de productos al montar el componente
    ActualizarLista(ProductosListar, setListaProductos);
  }, []);

  useEffect(() => {
    const handleBuscar = () => {
      if (!busqueda) {
        // Si el campo de búsqueda está vacío, cargar la lista completa de productos
        ActualizarLista(ProductosListar, setListaProductos);
      } else if (busqueda.length >= 3) {
        setErrorBusqueda(false);
        if (tipoBusqueda === "codigo") {
          ActualizarLista(ProductosCodigo + busqueda, setListaProductos);
        } else if (tipoBusqueda === "nombre") {
          ActualizarLista(ProductosNombre + busqueda, setListaProductos);
        }
      }
    };

    handleBuscar();
  }, [busqueda, tipoBusqueda]);

  const handleChangeBusqueda = (e) => {
    const value = e.target.value;
    setBusqueda(value);
    if (value.length < 3 && value.length > 0) {
      setErrorBusqueda(true);
    } else {
      setErrorBusqueda(false);
    }
  };

  return (
    <Page datos={datos}>
      <Card titulo="Modulo para buscar productos">
        {/* Informacion general y creacion */}
        <div>
          <p className="card-text">
            Este módulo permite buscar productos por nombre, codigo, descripcion, precios y costo
          </p>
        </div>
      </Card>
      <Card titulo="Buscar productos">
        <TablaBuscarProductos datos={listaProductos}></TablaBuscarProductos>
      </Card>
    </Page>
  );
};

export default HomeBuscarProductos;