import { mostraAlertaError, mostraAlertaOk, mostraAlertaPregunta } from "../../../componentes/alerts/sweetAlert";
import { useEffect, useState } from "react";
import { AxiosPrivado } from "../../../componentes/axios/Axios";
import { ProductosEliminar, ProductosListar } from "../../../configuracion/apiUrls";

const EliminarProducto = ({ datos, token, setListaProductos, ActualizarLista }) => {
    const [eliminar, setEliminar] = useState(false);

    useEffect(() => {
        if (eliminar) {
            eliminarProducto();
        }
        // Agregamos una función de limpieza para el useEffect
        return () => setEliminar(false);
    }, [eliminar]);

    const eliminarProductoPregunta = () => {
        // --- 1. VALIDACIÓN ---
        // Se comprueba si la propiedad 'pedidosCount' (que viene de la API) es mayor que cero.
        if (datos.pedidosCount > 0) {
            mostraAlertaError(`El producto "${datos.nombre}" no se puede eliminar porque tiene pedidos asociados.`);
            return; // La función se detiene aquí y no continúa.
        }

        // --- 2. CONFIRMACIÓN ---
        // Si la validación anterior pasa (pedidosCount es 0), se muestra la pregunta.
        mostraAlertaPregunta(
            setEliminar,
            `¿Deseas eliminar el producto ${datos.nombre} de forma permanente?`,
            "warning"
        );
    };

    const eliminarProducto = async () => {
        if (!datos.id) {
            mostraAlertaError("Seleccione un producto");
        } else {
            try {
                // Se configura el token para esta petición específica
                const config = {
                    headers: {
                        'Authorization': `Bearer ${token}`
                    }
                };
                await AxiosPrivado.delete(ProductosEliminar + datos.id, config);
                
                // Si la eliminación fue exitosa:
                mostraAlertaOk("Registro eliminado correctamente");
                ActualizarLista(ProductosListar, setListaProductos);

            } catch (error) {
                // Manejo de errores simplificado
                console.log(error);
                const msjError = error.response?.data?.error || "Ocurrió un error desconocido al eliminar.";
                mostraAlertaError(msjError);
            }
        }

        setEliminar(false);
    };

    return (
        <button type="button" className="btn btn-danger" onClick={eliminarProductoPregunta}>
            <i className="fas fa-trash" />
        </button>
    );
};

export default EliminarProducto;