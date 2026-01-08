import React from 'react';
import Card from '../../../../componentes/contenedores/Card';
import Page from '../../../../componentes/plantilla/Page';
import { useContextProducto } from '../../../../contexto/producto/ProductoContext';
import { useContextUsuario } from "../../../../contexto/usuario/UsuarioContext";
import ModalTipoProducto from './ModalTipoProducto';
import TablaTipoProductos from './TablaTipoProducto';
import { useContextEmpleado } from "../../../../contexto/empleado/EmpleadoContext";

const HomeTiposProductos = () => {
    const { listaTiposProductos, setListaTiposProductos, ActualizarLista } = useContextEmpleado();
    console.log('Categorías recibidas del contexto:', listaTiposProductos); 
    const { token } = useContextUsuario();
    const datos = {
        titulo: {
            titulo: "Nueva categoria de producto",
            url: "/app/admin/productos",
            tituloUrl: "prodcutos",
            nombreUrl: "tipos"
        }
    }
    return (
        <Page datos={datos}>
            <Card
                titulo="Modulo de gestión de tipos"
                pie={<ModalTipoProducto token={token} setListaTiposProductos={setListaTiposProductos} ActualizarLista={ActualizarLista} />}
            >
                {/* Informacion general y creacion */}
                <div>
                    <p className="card-text">
                        Este módulo ayuda en la organización y administrasión de las categorias de los productos.
                    </p>
                </div>
            </Card>
            <Card titulo="Lista de categorias">
                <TablaTipoProductos datos={listaTiposProductos}></TablaTipoProductos>
            </Card>
        </Page>
    )
}

export default HomeTiposProductos;