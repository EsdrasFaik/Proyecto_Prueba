import { useEffect, useState } from "react";
import { mostraAlertaError } from "../../../componentes/alerts/sweetAlert";
import { AxiosPublico } from "../../../componentes/axios/Axios";
import Card from "../../../componentes/contenedores/Card";
import SmallBox from "../../../componentes/contenedores/SmallBox";
import Agenda from "../../../componentes/plantilla/Agenda";
import Page from "../../../componentes/plantilla/Page";
import { ClienteListar, EmpleadosListar, ProductosListar, ReservacionesListar } from "../../../configuracion/apiUrls";

const InicioEmpleados = () => {
    const [empleadosCount, setEmpleadosCount] = useState(0);
    const [productosCount, setProductosCount] = useState(0);
    const [clientesCount, setClientesCount] = useState(0);
    const [reservacionesCount, setReservacionesCount] = useState(0);

    // Función para obtener los empleados
    const fetchEmpleados = async () => {
        try {
            const response = await AxiosPublico.get(EmpleadosListar);
            setEmpleadosCount(response.data.length);
        } catch (error) {
            console.error("Error al obtener los empleados:", error);
            mostraAlertaError("No se pudieron cargar los empleados.", "Error");
        }
    };

    // Función para obtener los productos
    const fetchProductos = async () => {
        try {
            const response = await AxiosPublico.get(ProductosListar);
            setProductosCount(response.data.length);
        } catch (error) {
            console.error("Error al obtener los productos:", error);
            mostraAlertaError("No se pudieron cargar los productos.", "Error");
        }
    };

    // Función para obtener los clientes
    const fetchClientes = async () => {
        try {
            const response = await AxiosPublico.get(ClienteListar);
            setClientesCount(response.data.length);
        } catch (error) {
            console.error("Error al obtener los clientes:", error);
            mostraAlertaError("No se pudieron cargar los clientes.", "Error");
        }
    };

    // Función para obtener las reservaciones
    const fetchReservaciones = async () => {
        try {
            const response = await AxiosPublico.get(ReservacionesListar);
            setReservacionesCount(response.data.length);
        } catch (error) {
            console.error("Error al obtener las reservaciones:", error);
            mostraAlertaError("No se pudieron cargar las reservaciones.", "Error");
        }
    };

    // Llamar a las funciones de obtención de datos cuando el componente se monte
    useEffect(() => {
        fetchEmpleados();
        fetchProductos();
        fetchClientes();
        fetchReservaciones();
    }, []);
    
    const datos = {
        titulo: {
            titulo: "Página principal",
            url: "/app/admin/empleados/",
            tituloUrl: "Menu Principal",
            nombreUrl: "Inicio",
        },
    };

    return (
        <Page datos={datos}>
            <Card>
                <div className="row">
                    {/* Usando el componente SmallBox para mostrar la cantidad de empleados */}
                    <SmallBox
                        color="info"
                        value={empleadosCount}
                        label="Empleados"
                        icon="ion-bag"
                        link="/app/admin/empleados/buscar"
                    />

                    {/* Usando el componente SmallBox para mostrar la cantidad de productos */}
                    <SmallBox
                        color="success"
                        value={productosCount}
                        label="Productos"
                        icon="ion-stats-bars"
                        link="/app/admin/productos/buscar"
                    />

                    {/* Usando el componente SmallBox para mostrar la cantidad de clientes */}
                    <SmallBox
                        color="danger"
                        value={clientesCount}
                        label="Clientes"
                        icon="ion-pie-graph"
                        link="/app/admin/clientes/buscar"
                    />

                    {/* Usando el componente SmallBox para mostrar la cantidad de reservaciones */}
                    <SmallBox
                        color="warning"
                        value={reservacionesCount}
                        label="Reservaciones"
                        icon="ion-calendar"
                        link="/app/admin/reservaciones/buscar"
                    />
                </div>
            </Card>
            <Card titulo="Datos de reservaciones y pedidos">
                <Agenda />
            </Card>
        </Page>
    );
}

export default InicioEmpleados;