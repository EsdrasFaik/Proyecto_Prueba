import { useEffect, useState } from "react";
import { AxiosPrivado } from "../../../../componentes/axios/Axios";
import { mostraAlertaError, mostraAlertaOk, mostraAlertaPregunta } from "../../../../componentes/alerts/sweetAlert";
import { PromocionesEliminar, PromocionesListar } from "../../../../configuracion/apiUrls"; // Importa las URLs de promociones

/**
 * @function EliminarPromocion
 * @description Componente funcional que proporciona un botón para eliminar una promoción.
 * Al hacer clic, muestra una alerta de confirmación antes de enviar la petición de eliminación a la API.
 * Una vez eliminada, actualiza la lista global de promociones.
 * @param {Object} props - Las props pasadas al componente.
 * @param {Object} props.datos - Objeto con la información de la promoción a eliminar (debe contener al menos 'id' y 'nombre').
 * @param {string} props.token - El token de autenticación del usuario.
 * @param {Function} props.setListaPromociones - Función setter del estado global de la lista de promociones.
 * @param {Function} props.ActualizarLista - Función para forzar la recarga de la lista global desde el contexto.
 */
const EliminarPromocion = ({ datos, token, setListaPromociones, ActualizarLista }) => {
    // Estado booleano que actúa como un disparador. Se establece en true si el usuario confirma la eliminación.
    const [eliminar, setEliminar] = useState(false);

    /**
     * @useEffect
     * @description Este efecto se activa cada vez que el estado 'eliminar' cambia.
     * Si 'eliminar' se vuelve true (indicando que el usuario confirmó la eliminación),
     * entonces llama a la función 'eliminarPromocion()' para ejecutar la lógica de la API.
     * Una vez que la lógica se completa, 'eliminar' se restablece a false para evitar
     * ejecuciones repetidas.
     */
    useEffect(() => {
        if (eliminar) {
            eliminarPromocion();
        }
    }, [eliminar]); // Dependencia: el efecto se re-ejecuta si 'eliminar' cambia.

    /**
     * @function eliminarPromocionPregunta
     * @description Muestra una alerta de confirmación (SweetAlert) al usuario preguntando
     * si realmente desea eliminar la promoción. Si el usuario confirma, establece el estado
     * 'eliminar' a true, lo que a su vez dispara el 'useEffect' para iniciar la eliminación real.
     * @param {Object} f - (Parámetro no utilizado en esta versión, puede ser un evento si se pasa directamente).
     */
    const eliminarPromocionPregunta = async (f) => {
        mostraAlertaPregunta(setEliminar, "¿Deseas eliminar la promoción " + datos.nombre + " de forma permanente?", "warning");
    }

    /**
     * @function eliminarPromocion
     * @description Función asíncrona que realiza la petición HTTP DELETE a la API
     * para eliminar la promoción.
     * 1. Valida que se haya proporcionado un ID de promoción.
     * 2. Configura el token de autorización en los headers de Axios.
     * 3. Envía la petición DELETE.
     * 4. Si es exitosa, actualiza la lista global de promociones y muestra una alerta de éxito.
     * 5. Si falla, captura el error y muestra una alerta de error detallada al usuario.
     * Finalmente, restablece el estado 'eliminar' a false.
     */
    const eliminarPromocion = async () => {
        if (!datos.id) {
            mostraAlertaError("Seleccione una promoción para eliminar.");
            setEliminar(false); // Resetear el estado para que el botón pueda ser clicado de nuevo
            return;
        } else {
            try {
                // Configura el header de autorización con el token.
                AxiosPrivado.defaults.headers.common['Authorization'] = `Bearer ${token}`;
                // Envía la petición DELETE al endpoint de eliminación.
                const respuesta = await AxiosPrivado.delete(PromocionesEliminar + datos.id);
                
                // Si la petición es exitosa (código 2xx), se ejecuta este bloque.
                // Actualiza la lista global de promociones en el contexto.
                ActualizarLista(PromocionesListar, setListaPromociones);
                mostraAlertaOk("Promoción eliminada correctamente"); // Muestra mensaje de éxito.

            } catch (er) {
                // Si la petición falla, se captura el error aquí.
                console.error("Error al eliminar promoción:", er); // Log completo del error para depuración.
                let msjError = "Ocurrió un error desconocido al eliminar la promoción.";

                // Manejo de errores específicos según el estado de la respuesta HTTP.
                if (er.response) {
                    switch (er.response.status) {
                        case 400: // Bad Request (puede contener errores de validación)
                            if (er.response.data && Array.isArray(er.response.data.errors)) {
                                msjError = er.response.data.errors.map(f => f.msg).join('. ');
                            } else if (er.response.data.error) {
                                msjError = er.response.data.error;
                            }
                            break;
                        case 404: // Not Found (si la promoción no existe)
                            msjError = er.response.data.error || "Promoción no encontrada.";
                            break;
                        case 500: // Internal Server Error
                            msjError = er.response.data.error || "Error interno del servidor al eliminar la promoción.";
                            break;
                        default: // Otros errores
                            msjError = "Ocurrió un error inesperado: " + er.response.statusText;
                            break;
                    }
                } else if (er.request) {
                    // La petición fue hecha pero no se recibió respuesta (ej. red caída)
                    msjError = "No se recibió respuesta del servidor. Verifique su conexión.";
                } else {
                    // Algo sucedió al configurar la petición
                    msjError = "Error al configurar la petición: " + er.message;
                }
                mostraAlertaError(msjError, "Error"); // Muestra alerta de error al usuario.
            }
        }
        setEliminar(false); // Importante: Restablece 'eliminar' a false para permitir futuras eliminaciones.
    };
    
    // --- Renderizado del Componente (JSX) ---
    return (
        // Botón que, al hacer clic, dispara la alerta de confirmación para eliminar.
        <button type="button" className="btn btn-danger" onClick={eliminarPromocionPregunta}>
            <i className="fas fa-trash" /> {/* Icono de bote de basura */}
        </button>
    );
}

export default EliminarPromocion;
