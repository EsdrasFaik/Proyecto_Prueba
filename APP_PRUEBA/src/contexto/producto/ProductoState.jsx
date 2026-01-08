import React, { useEffect, useState } from "react";
import { AxiosPrivado } from "../../componentes/axios/Axios";
import { ProductosListar, ProductosTiposListar } from "../../configuracion/apiUrls";
import { useContextUsuario } from "../usuario/UsuarioContext";
import { ProductoContext } from "./ProductoContext";

export const ProductoState = (props) => {
    const { token } = useContextUsuario();
    const [producto, setProducto] = useState(null);
    const [listaProductos, setListaProductos] = useState([]);
    const [listaTiposProductos, setListaTiposProductos] = useState([]);
    const [actualizar, setActualizar] = useState(false);

    useEffect(()=>{
        Lista();
    }, []);

    const Lista = async () => {
        try {
            ActualizarLista(ProductosListar, setListaProductos);
            ActualizarLista(ProductosTiposListar, setListaTiposProductos);
        } catch (error) {
            console.log(error);
        }
    };
    
    const ActualizarLista = async (url, setDatos) => {
        AxiosPrivado.defaults.headers.common['Authorization'] = `Bearer ${token}`;
        try {
            await AxiosPrivado.get(url)
            .then((respuesta)=>{
                //console.log(respuesta.data);
                setDatos(respuesta.data);
            });
        } catch (error) {
            console.log(error);
            setDatos([]);
        }
    }

    return (
        <ProductoContext.Provider value={{
            producto: producto,
            listaProductos: listaProductos,
            listaTiposProductos: listaTiposProductos,
            actualizar,
            setActualizar,
            setProducto,
            setListaProductos,
            setListaTiposProductos,
            Lista,
            ActualizarLista,
        }}>
            {props.children}
        </ProductoContext.Provider>
    )
}