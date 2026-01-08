import React from 'react';
import { useNavigate } from 'react-router-dom'; // Importa useNavigate
import Card from '../../../../componentes/contenedores/Card';
import Page from '../../../../componentes/plantilla/Page';
import { useContextUsuario } from "../../../../contexto/usuario/UsuarioContext";
import { useContextEmpleado } from "../../../../contexto/empleado/EmpleadoContext";
// Ya no necesitamos importar ModalPromocion, ya que vamos a redirigir a una página.
// import ModalPromocion from './ModalPromociones'; 
import TablaPromociones from './TablaPromocion'; // Importa la tabla de promociones

/**
 * @function HomePromociones
 * @description Componente principal para la gestión de promociones.
 * Muestra una tarjeta informativa, un botón para crear nuevas promociones
 * (redirigiendo a una página de creación) y una tabla con la lista de todas las promociones.
 */
const HomePromociones = () => {
    // Obtiene el token del usuario desde el contexto.
    const { token } = useContextUsuario();
    // Obtiene la lista de promociones, y las funciones para actualizarla desde el contexto de empleado.
    const { listaPromociones, setListaPromociones, ActualizarLista } = useContextEmpleado();

    // Hook para la navegación
    const navigate = useNavigate();

    // Función para manejar la redirección a la página de creación
    const handleCrearNuevaPromocion = () => {
        navigate('/app/admin/productos/nueva'); // Redirige a la ruta de la nueva página de creación
    };

    // Datos de la página para el componente 'Page'.
    const datos = {
        titulo: {
            titulo: "Gestión de promociones",
            url: "/app/admin/productos",
            tituloUrl: "productos",
            nombreUrl: "promociones"
        }
    };

    return (
        <Page datos={datos}>
            {/* Tarjeta de información general y botón para crear nueva promoción */}
            <Card
                titulo="Módulo de gestión de promociones"
                pie={
                    <button 
                        className="btn btn-info" // Estilo del botón
                        onClick={handleCrearNuevaPromocion} // Llama a la función de redirección
                    >
                        <i className="fas fa-plus mr-2"></i> Nueva promoción
                    </button>
                }
            >
                <div>
                    <p className="card-text">
                        Este módulo le permite administrar y organizar todas las promociones del establecimiento.
                        Puede crear nuevas promociones, editarlas y eliminarlas según sea necesario.
                    </p>
                </div>
            </Card>

            {/* Tarjeta que contiene la tabla de promociones */}
            <Card titulo="Lista de promociones">
                {/* Pasa la lista de promociones obtenida del contexto a la tabla */}
                <TablaPromociones datos={listaPromociones} />
            </Card>
        </Page>
    );
}

export default HomePromociones;