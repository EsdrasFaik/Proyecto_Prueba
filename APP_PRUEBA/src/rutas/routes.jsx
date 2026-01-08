import { Navigate, Route, createBrowserRouter, createRoutesFromElements } from 'react-router-dom';
import PageHome from '../componentes/plantilla/PageHome';

import HomeAccesos from '../paginas/empleados/accesos/HomeAccesos';
import HomeBuscarEmpleados from '../paginas/empleados/buscar/HomeBuscarEmpleados';

import HomeCargos from "../paginas/empleados/cargos/HomeCargos";

import EditarEmpleados from "../paginas/empleados/EditarEmpleados";

import HomeEmpleados from '../paginas/empleados/HomeEmpleado';

import NuevoEmpleado from "../paginas/empleados/NuevoEmpleado";


import HomeBuscarProductos from "../paginas/empleados/productos/buscar/HomeBuscarProductos";
import HomeEditarProductos from "../paginas/empleados/productos/editar/HomeEditarProductos";
import EditarProductos from "../paginas/empleados/productos/editar/EditarProducto";



import HomeProductos from "../paginas/empleados/productos/HomeProductos";

import NuevoProducto from "../paginas/empleados/productos/NuevoProducto";

import HomePromociones from '../paginas/empleados/productos/promociones/HomePromocion';
import NuevaPromociones from '../paginas/empleados/productos/promociones/NuevaPromocion';
import EditarPromociones from '../paginas/empleados/productos/promociones/EditarPromocion';
import HomeTiposProductos from "../paginas/empleados/productos/tipos/HomeTipoProducto";



import ActualizarContrasena from "../paginas/login/ActualizarContraseña";

import EnviarPin from "../paginas/login/EnviarPin";

import LandingPage from "../paginas/landingPage/LandingPage"
import Login from "../paginas/login/Login";

import ModalRegistroCliente from "../paginas/login/ModalRegistroCliente";

import { AutenticacionRoute } from "./AutenticacionRoute";


import { EmpleadoLayout } from "./EmpleadoLayout";

import { ProductoLayout } from "./ProductoLayout";



export const routes = createBrowserRouter(
  createRoutesFromElements(
    <Route>

      <Route path="/" element={<LandingPage />} />

      <Route path="/login" element={<Login />} />
      <Route path="/recuperar-pin" element={<EnviarPin />} />
      <Route path="/actualizar-contrasena" element={<ActualizarContrasena />} />
      <Route path="/registro-cliente" element={<ModalRegistroCliente />} />
      <Route path="app/" element={<AutenticacionRoute />}>

      

       

     

        <Route path="admin" element={<EmpleadoLayout />}>
          <Route path="perfil" element={<HomeEmpleados />} />
          <Route path="empleados" element={<EmpleadoLayout />}>
            <Route path="editar" element={<EditarEmpleados />} />
            <Route path="buscar" element={<HomeBuscarEmpleados />} />
            <Route path="nuevo" element={<NuevoEmpleado />} />
            <Route path="cargos" element={<HomeCargos />} />
            <Route path="accesos" element={<HomeAccesos />} />
          </Route>


         

       

          <Route path="productos" element={<ProductoLayout />}>
            <Route path="" element={<HomeProductos />} />
            <Route path="nuevo" element={<NuevoProducto />} />
            <Route path="buscar" element={<HomeBuscarProductos />} />
            <Route path="editar" element={<HomeEditarProductos />} />
            <Route path="productoeditar/:id" element={<EditarProductos />} />
            <Route path="tipos" element={<HomeTiposProductos />} />
            <Route path="promociones" element={<HomePromociones />} />
            <Route path="nueva" element={<NuevaPromociones />} />
            <Route path="promocioneditar/:id" element={<EditarPromociones />} />
          </Route>

        


         

          

          

        


     


        

         

        </Route>
        <Route path="home" element={<PageHome />} />
      </Route>
      <Route path="*" element={<Navigate to="/" />} />
    </Route>
  ),
  {
    future: {
      v7_startTransition: true,
      v7_relativeSplatPath: true,
      v7_fetcherPersist: true,
      v7_normalizeFormMethod: true,
      v7_partialHydration: true,
      v7_skipActionErrorRevalidation: true,
    },
  }
);