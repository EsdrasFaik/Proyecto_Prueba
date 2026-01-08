import moment from "moment";
import "moment/locale/es";
import React, { useEffect, useRef } from 'react'; // Importa React y hooks necesarios
import { createRoot } from 'react-dom/client'; // Para renderizar componentes React en celdas de DataTables
import $ from 'jquery'; // Importa jQuery
import 'datatables.net-bs4'; // Estilos de Bootstrap para DataTables
import 'datatables.net-responsive-bs4'; // Responsive para DataTables
import { useContextUsuario } from "../../../../contexto/usuario/UsuarioContext"; // Contexto de usuario para el token
import { useContextEmpleado } from "../../../../contexto/empleado/EmpleadoContext"; // Contexto de empleado para actualizar listas
import EliminarPromocion from './EliminarPromocion'; // El componente que creamos para eliminar promociones
// Eliminamos la importación de ModalPromocion ya que ahora navegaremos
// import ModalPromocion from './ModalPromociones'; 
import { useNavigate } from 'react-router-dom'; // <--- Importamos useNavigate para la redirección

moment.locale("es");

/**
 * @function TablaPromociones
 * @description Componente que renderiza una tabla DataTables para mostrar una lista de promociones.
 * Permite visualizar los detalles de cada promoción y realizar acciones de edición y eliminación.
 * @param {Object} props - Las props pasadas al componente.
 * @param {Array} props.datos - El array de objetos de promociones a mostrar en la tabla.
 */
const TablaPromociones = ({ datos }) => {
    const { token } = useContextUsuario(); // Obtiene el token del usuario desde el contexto.
    const { setListaPromociones, ActualizarLista } = useContextEmpleado(); // Obtiene las funciones para actualizar la lista global.
    const tableRef = useRef(); // Crea una referencia al elemento <table> del DOM.
    const navigate = useNavigate(); // <--- Inicializamos useNavigate

    /**
     * @useEffect
     * @description Este efecto se encarga de inicializar o redibujar la tabla DataTables.
     * Se ejecuta cada vez que la prop 'datos' (la lista de promociones) cambia.
     */
    useEffect(() => {
        // Verifica si ya existe una instancia de DataTables en el elemento.
        // Si existe, la destruye para poder inicializarla de nuevo con los nuevos datos.
        if ($.fn.DataTable.isDataTable(tableRef.current)) {
            $(tableRef.current).DataTable().destroy();
        }

        // Inicializa la tabla DataTables con los datos y configuraciones.
        const dataTable = $(tableRef.current).DataTable({
            data: datos, // Los datos a mostrar en la tabla.
            columns: [
                { // Columna de Acciones (Editar, Eliminar)
                    targets: 0,
                    title: "Opciones",
                    data: null,
                    className: 'dt-center', // Centra el contenido de la celda.
                    searchable: false, // No permite buscar en esta columna.
                    orderable: false,  // No permite ordenar por esta columna.
                    createdCell: (td, cellData, rowData) => {
                        // Limpia el contenido previo de la celda si existe
                        if (td._reactRoot) {
                            td._reactRoot.unmount();
                        }
                        const root = createRoot(td);
                        td._reactRoot = root; // Almacena la raíz para poder desmontarla después

                        root.render(
                            <div style={{ display: "flex", justifyContent: "center", alignItems: "center", gap: "1em" }}>
                                {/* Botón para Editar Promoción (ahora redirige a la página de edición) */}
                                <button
                                    className="btn btn-warning btn-sm"
                                    onClick={() => navigate(`/app/admin/productos/promocioneditar/${rowData.id}`)} 
                                >
                                    <i className="fas fa-edit" />
                                </button>
                                {/* Botón para Eliminar Promoción */}
                                <EliminarPromocion
                                    datos={rowData} // Pasa los datos de la fila completa para eliminación.
                                    token={token}
                                    setListaPromociones={setListaPromociones}
                                    ActualizarLista={ActualizarLista}
                                />
                            </div>
                        );
                    },
                },
                { targets: 1, title: "ID", data: "id" }, // Columna para el ID de la promoción
                { targets: 2, title: "Nombre", data: "nombre" }, // Columna para el nombre
                { targets: 3, title: "Tipo", data: "tipo" }, // Columna para el tipo de promoción
                { // Columna para las fechas de inicio y fin
                    targets: 4,
                    title: "Período de aplicación",
                    data: null,
                    render: (data, type, row) => {
                        const inicio = row.fecha_inicio ? moment(row.fecha_inicio).format("YYYY-MM-DD") : 'N/A';
                        const fin = row.fecha_fin ? moment(row.fecha_fin).format("YYYY-MM-DD") : 'N/A';
                        return `${inicio} al ${fin}`;
                    }
                },
                { // Columna para el estado de la promoción (con badges de color)
                    targets: 5,
                    title: "Estado",
                    data: "estado",
                    render: (data, type, row, meta) => {
                        let badgeClass = "badge-secondary"; // Color por defecto
                        if (data === "Activa") badgeClass = "badge-success";
                        else if (data === "Inactiva") badgeClass = "badge-warning text-dark";
                        else if (data === "Agotada") badgeClass = "badge-danger";
                        return `<span class="badge ${badgeClass}">${data}</span>`;
                    }
                },
            ],
            // Opciones de configuración de DataTables
            paging: true,
            lengthChange: true,
            searching: true,
            ordering: true,
            info: true,
            autoWidth: false,
            responsive: true,
            language: {
                decimal: "",
                emptyTable: "No hay información",
                info: "Mostrando _START_ a _END_ de _TOTAL_ Entradas",
                infoEmpty: "Mostrando 0 to 0 of 0 Entradas",
                infoFiltered: "(Filtrado de _MAX_ total entradas)",
                infoPostFix: "",
                thousands: ",",
                lengthMenu: "Mostrar _MENU_ Entradas",
                loadingRecords: "Cargando...",
                processing: "Procesando...",
                search: "Buscar:",
                zeroRecords: "Sin resultados encontrados",
                paginate: {
                    first: "|<<",
                    last: ">>|",
                    next: ">>",
                    previous: "<<"
                }
            },
            destroy: true, // Importante: Destruye la instancia anterior de la tabla antes de crear una nueva.
        });

        // Cleanup function para desmontar los componentes React cuando el componente se desmonte o la tabla se destruya
        return () => {
            if ($.fn.DataTable.isDataTable(tableRef.current)) {
                // Iterar sobre las celdas de la columna de opciones y desmontar los componentes React
                dataTable.rows().every(function() {
                    const row = this.node();
                    const cell = $(row).find('td').eq(0)[0]; // Asume que la columna de opciones es la primera (index 0)
                    if (cell && cell._reactRoot) {
                        cell._reactRoot.unmount();
                    }
                });
                $(tableRef.current).DataTable().destroy();
            }
        };
    }, [datos]); // Añadir 'navigate' como dependencia

    // --- Renderizado del Componente ---
    return (
        <table ref={tableRef} id='tablaPromociones' className="table table-bordered table-hover">
        </table>
    );
};

export default TablaPromociones;