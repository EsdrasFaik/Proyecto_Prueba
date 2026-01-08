import { useEffect, useState } from "react";
import { AxiosPrivado } from "../../componentes/axios/Axios";
import {
 ProductosListar, CargosListar,
 
    ProductosTiposListar,  PromocionesListar, 
} from "../../configuracion/apiUrls";
import { useContextUsuario } from "../usuario/UsuarioContext";
import { EmpleadoContext } from "./EmpleadoContext";

export const EmpleadoState = (props) => {
    const { token } = useContextUsuario();
    const [empleado, setEmpleado] = useState(null);
    const [listaCargos, setListaCargos] = useState([]);
    const [listaProductos, setListaProductos] = useState([]);
    
    const [listaPromociones, setListaPromociones] = useState([]);
    const [listaTiposProductos, setListaTiposProductos] = useState([]);
    
    const [actualizar, setActualizar] = useState(false);


    useEffect(() => {
        Lista();
    }, []);

  
    const Lista = async () => {
        try {


            await ActualizarLista(ProductosListar, setListaProductos);
            await ActualizarLista(CargosListar, setListaCargos);
            await ActualizarLista(PromocionesListar, setListaPromociones);
            await ActualizarLista(ProductosTiposListar, setListaTiposProductos);
           
        } catch (error) {
            console.log(error);
        }
    };

    const ActualizarLista = async (url, setDatos) => {
        AxiosPrivado.defaults.headers.common["Authorization"] = `Bearer ${token}`;
        try {
            const respuesta = await AxiosPrivado.get(url);
            const data = respuesta.data || [];
            setDatos(data);
            return data;
        } catch (error) {
            console.error(`Error al actualizar la lista desde ${url}:`, error);
            setDatos([]);
            return [];
        }
    };


    return (
        <EmpleadoContext.Provider
            value={{
                empleado,
               
                listaProductos,
                listaCargos,
                listaPromociones,
                listaTiposProductos,
                
                actualizar,
 
 
                setEmpleado,
                setListaCargos,
                setListaProductos,
              
                setListaPromociones,
                setListaTiposProductos,
                
                Lista,
                ActualizarLista,
            }}
        >
            {props.children}
        </EmpleadoContext.Provider>
    );
};
