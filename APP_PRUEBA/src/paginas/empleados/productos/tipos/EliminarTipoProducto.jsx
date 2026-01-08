import { mostraAlertaError, mostraAlertaOk, mostraAlertaPregunta } from "../../../../componentes/alerts/sweetAlert";
import { useEffect, useState } from "react";
import { AxiosPrivado } from "../../../../componentes/axios/Axios";
import { ProductosTiposEliminar, ProductosTiposListar } from "../../../../configuracion/apiUrls";

const EliminarTipoProducto = ({ datos, token, setListaTiposProductos, ActualizarLista }) => {
    const [eliminar, setEliminar] = useState(false);

    useEffect(() => {
        if (eliminar) {
            eliminarTipoProducto();
        }
        // Agregamos una función de limpieza para el useEffect
        return () => setEliminar(false);
    }, [eliminar]);

    const eliminarTipoPregunta = () => {

        if (datos.conteoProductos > 0) {
            mostraAlertaError(`La categoría "${datos.Categoria}" no se puede eliminar porque tiene productos asociados.`);
            return;
        }


        mostraAlertaPregunta(
            setEliminar,
            `¿Deseas eliminar la categoría ${datos.Categoria} de forma permanente?`,
            "warning"
        );
    };

    const eliminarTipoProducto = async () => {
        if (!datos.id) {
            return mostraAlertaError("Seleccione una categoría");
        }
        
        try {
            const config = {
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            };
            await AxiosPrivado.delete(ProductosTiposEliminar + datos.id, config);
            
            // Si la eliminación fue exitosa:
            mostraAlertaOk("Registro eliminado correctamente");
            ActualizarLista(ProductosTiposListar, setListaTiposProductos);

        } catch (error) {
            // Manejo de errores simplificado
            console.error(error);
            const msjError = error.response?.data?.error || "Ocurrió un error desconocido al eliminar.";
            mostraAlertaError(msjError);
        } finally {
            setEliminar(false);
        }
    };

    return (
        <button type="button" className="btn btn-danger" onClick={eliminarTipoPregunta}>
            <i className="fas fa-trash" />
        </button>
    );
};

export default EliminarTipoProducto;