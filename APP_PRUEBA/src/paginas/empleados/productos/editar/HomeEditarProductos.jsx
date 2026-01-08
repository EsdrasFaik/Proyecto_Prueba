import React, { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import Card from "../../../../componentes/contenedores/Card";
import Page from "../../../../componentes/plantilla/Page";
import {
  ProductosCodigo,
  ProductosListar,
  ProductosNombre,
} from "../../../../configuracion/apiUrls";
import { useContextUsuario } from "../../../../contexto/usuario/UsuarioContext";
import TablaEditarProductos from "./TablaEditarProducto";
import { Link } from "react-router-dom";
import { useContextEmpleado } from "../../../../contexto/empleado/EmpleadoContext";

const HomeEditarProductos = () => {
  const { listaProductos, setListaProductos, ActualizarLista } = useContextEmpleado();
  const { token } = useContextUsuario();
  const [busqueda, setBusqueda] = useState("");
  const [tipoBusqueda, setTipoBusqueda] = useState("nombre");
  const [errorBusqueda, setErrorBusqueda] = useState(false);
  const [productoEditarImagenes, setProductoEditarImagenes] = useState(null);
  const navigate = useNavigate();

  const refTabla = useRef(null);


  const datos = {
    titulo: {
      titulo: "Edicion de productos",
      url: "/app/admin/productos",
      tituloUrl: "productos",
      nombreUrl: "editar",
    },
  };

  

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
      <Card
        titulo="Módulo para editar productos"
        pie={
          <Link to={"/app/admin/productos/nuevo"}>
            <button className="btn btn-info d-flex align-items-center gap-2 px-3 py-2 fw-bold shadow-sm rounded">
              <i className="fas fa-box mx-2"></i>
              <span>Nuevo producto</span>
            </button>
          </Link>
        }
      >
        <div>
          <p className="card-text">
            Este módulo permite editar productos. Selecciona un producto de la tabla para modificar sus imágenes.
          </p>
        </div>
      </Card>


      <div ref={refTabla}>
        <Card titulo="Editar productos">
          <TablaEditarProductos
            datos={listaProductos}
            setProductoEditarImagenes={setProductoEditarImagenes}
          />
        </Card>
      </div>
    </Page>
  );
};

export default HomeEditarProductos;