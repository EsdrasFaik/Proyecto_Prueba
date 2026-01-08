import moment from "moment";
import React, { useEffect, useState } from "react";
import { Calendar, momentLocalizer } from "react-big-calendar";
import "react-big-calendar/lib/css/react-big-calendar.css";
import { AxiosPublico } from "../../componentes/axios/Axios";
import {
    CitasListarClienteId,
    CitasListarEmpleadoId,
    PedidosListar,
    PedidosListarClienteId,
} from "../../configuracion/apiUrls";
import { useContextUsuario } from "../../contexto/usuario/UsuarioContext";

moment.locale("es");
const localizer = momentLocalizer(moment);

const Agenda = () => {
    const { usuario } = useContextUsuario();
    const [citas, setCitas] = useState([]);
    const [pedidos, setPedidos] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [filtroEstado, setFiltroEstado] = useState("Todos");

    useEffect(() => {
      const fetchData = async () => {
          if (!usuario?.datoPersonales?.id || !usuario?.tipo) {
              return;
          }

        setLoading(true);
        setError(null);

        try {
          let citasUrl =
              usuario.tipo === "Cliente"
                  ? `${CitasListarClienteId}?clienteId=${usuario.datoPersonales.id}`
                  : `${CitasListarEmpleadoId}?empleadoId=${usuario.datoPersonales.id}`;

          let pedidosUrl =
              usuario.tipo === "Cliente"
                  ? `${PedidosListarClienteId}?clienteId=${usuario.datoPersonales.id}`
                  : `${PedidosListar}?empleadoId=${usuario.datoPersonales.id}`;

          const [citasResponse, pedidosResponse] = await Promise.all([
              AxiosPublico.get(citasUrl),
              AxiosPublico.get(pedidosUrl),
          ]);

          setCitas(citasResponse.data || []);
          setPedidos(pedidosResponse.data || []);
      } catch (error) {
            setError("No se pudieron cargar las citas y pedidos.");
        } finally {
            setLoading(false);
        }
    };

      fetchData();
  }, [usuario?.datoPersonales?.id, usuario?.tipo]);

    const filtrarEventos = (eventos) =>
        filtroEstado === "Todos" ? eventos : eventos.filter((evento) => evento.estado === filtroEstado);

    // Función para devolver propiedades de estilo para cada evento en el calendario
    const eventStyleGetter = (event) => {
        return {
            style: event.style,
        };
    };

    return (
        <div className="p-3 bg-light" style={{ borderRadius: "8px" }}>
          {/* El filtro se muestra solo si el usuario es empleado */}
          {usuario.tipo === "Empleado" && (
              <div className="mb-3">
                  <label className="me-2">Filtrar por estado:</label>
                  <select
                      className="form-select"
                      value={filtroEstado}
                      onChange={(e) => setFiltroEstado(e.target.value)}
                  >
                      <option value="Todos">Todos</option>
                      <option value="Pendiente">Pendiente</option>
                      <option value="Programada">Programada</option>
                      <option value="Completada">Completada</option>
                      <option value="Cancelada">Cancelada</option>
                  </select>
              </div>
          )}
          {loading ? (
              <p className="text-center">Cargando citas y pedidos...</p>
          ) : error ? (
              <p className="text-center text-danger">{error}</p>
              ) : (
                  <div className="table-responsive">
                      {usuario.tipo === "Cliente" && (
                          <>
                              <Calendar
                                  localizer={localizer}
                                      events={citas.map((cita) => {
                                          // Asignación de color según el estado de la cita
                                          let color;
                                          switch (cita.estado) {
                                              case "Pendiente":
                                                  color = "#FFD700"; // Amarillo
                                                  break;
                                              case "Programada":
                                                  color = "#32CD32"; // Verde
                                                  break;
                                              case "Completada":
                                                  color = "#1E90FF"; // Azul
                                                  break;
                                              case "Cancelada":
                                                  color = "#FF4500"; // Rojo
                                                  break;
                                              default:
                                                  color = "#D3D3D3"; // Gris por defecto
                                          }
                                          return {
                                              id: cita.id,
                                              title: cita.citaDetalles?.[0]?.servicio?.nombre ?? "Cita sin título",
                                              start: moment(cita.fecha).toDate(),
                                              end: moment(cita.fecha).add(40, "minutes").toDate(),
                                              // Agregamos la propiedad "style" para el color del evento
                                              style: { backgroundColor: color, borderRadius: "8px", padding: "4px" },
                                              estado: cita.estado,
                                          };
                                      })}
                                      startAccessor="start"
                                      endAccessor="end"
                                      views={["month", "week", "day", "agenda"]}
                                      defaultView="month"
                                      eventPropGetter={eventStyleGetter}
                                      messages={{
                                          today: "Hoy",
                                          previous: "Anterior",
                                          next: "Siguiente",
                                          month: "Mes",
                                          week: "Semana",
                                          day: "Día",
                                          agenda: "Agenda",
                                          date: "Fecha",
                                          time: "Hora",
                                          event: "Evento",
                                          noEventsInRange: "No hay citas programadas.",
                                          showMore: (total) => `+ Ver ${total} más`,
                                      }}
                                      style={{ height: "500px", fontSize: "1rem", border: "1px solid #ddd", borderRadius: "8px" }}
                                  />
                                  {/* Leyenda con la descripción de los estados */}
                                  <div className="mt-3">
                                      <h5>Leyenda de estados:</h5>
                                      <div className="d-flex align-items-center mb-2">
                                          <div style={{ backgroundColor: "#FFD700", width: "20px", height: "20px", marginRight: "8px" }}></div>
                                          <span>Pendiente: La cita está en espera de confirmación.</span>
                                      </div>
                                      <div className="d-flex align-items-center mb-2">
                                          <div style={{ backgroundColor: "#32CD32", width: "20px", height: "20px", marginRight: "8px" }}></div>
                                          <span>Programada: La cita ha sido confirmada y programada.</span>
                                      </div>
                                      <div className="d-flex align-items-center mb-2">
                                          <div style={{ backgroundColor: "#1E90FF", width: "20px", height: "20px", marginRight: "8px" }}></div>
                                          <span>Completada: La cita se llevó a cabo satisfactoriamente.</span>
                                      </div>
                                      <div className="d-flex align-items-center mb-2">
                                          <div style={{ backgroundColor: "#FF4500", width: "20px", height: "20px", marginRight: "8px" }}></div>
                                          <span>Cancelada: La cita fue cancelada.</span>
                                      </div>
                                  </div>
                                  <h4 className="mt-4">Pedidos</h4>
                                  <table className="table table-hover">
                                      <thead>
                                          <tr>
                                              <th>ID</th>
                                              <th>Fecha</th>
                                              <th>Descripción</th>
                                              <th>Estado</th>
                                              <th>Notas</th>
                                          </tr>
                                      </thead>
                                      <tbody>
                                          {pedidos.length > 0 ? (
                                              pedidos.map((pedido) => (
                                                  <tr key={pedido.id}>
                                                      <td>{pedido.id}</td>
                                                      <td>{moment(pedido.fecha).format("DD/MM/YYYY HH:mm")}</td>
                                                      <td>{pedido.pedidoDetalles?.[0]?.producto?.nombre ?? "Sin descripción"}</td>
                                                      <td>{pedido.estado}</td>
                                                      <td>{pedido.notas ?? "Sin notas"}</td>
                                                  </tr>
                                              ))
                                          ) : (
                                              <tr>
                                                  <td colSpan="5" className="text-center text-muted">
                                                      No hay pedidos disponibles.
                                                  </td>
                                              </tr>
                                          )}
                                      </tbody>
                                  </table>
                              </>
                          )}
                          {usuario.tipo === "Empleado" && (
                              <div className="table-responsive">
                                  <h4>Pedidos</h4>
                                  <table className="table table-hover">
                                      <thead>
                                          <tr>
                                              <th>ID</th>
                                              <th>Fecha</th>
                                              <th>Descripción</th>
                                              <th>Estado</th>
                                              <th>Notas</th>
                                          </tr>
                                      </thead>
                                      <tbody>
                                          {filtrarEventos(pedidos).length > 0 ? (
                                              filtrarEventos(pedidos).map((pedido) => (
                                                  <tr key={pedido.id}>
                                                      <td>{pedido.id}</td>
                                                      <td>{moment(pedido.fecha).format("DD/MM/YYYY HH:mm")}</td>
                                                      <td>{pedido.pedidoDetalles?.[0]?.producto?.nombre ?? "Sin descripción"}</td>
                                                      <td>{pedido.estado}</td>
                                                      <td>{pedido.notas ?? "Sin notas"}</td>
                                                  </tr>
                                              ))
                                          ) : (
                                              <tr>
                                                  <td colSpan="5" className="text-center text-muted">
                                                      No hay pedidos disponibles.
                                                  </td>
                                              </tr>
                                          )}
                                      </tbody>
                                  </table>
                                  <h4>Citas</h4>
                                  <table className="table table-hover">
                                      <thead>
                                          <tr>
                                              <th>ID</th>
                                              <th>Fecha</th>
                                              <th>Servicio</th>
                                              <th>Estado</th>
                                              <th>Notas</th>
                                          </tr>
                                      </thead>
                                      <tbody>
                                          {filtrarEventos(citas).length > 0 ? (
                                              filtrarEventos(citas).map((cita) => (
                                                  <tr key={cita.id}>
                                                      <td>{cita.id}</td>
                                                      <td>{moment(cita.fecha).format("DD/MM/YYYY HH:mm")}</td>
                                                      <td>{cita.citaDetalles?.[0]?.servicio?.nombre ?? "Sin servicio"}</td>
                                                      <td>{cita.estado}</td>
                                                      <td>{cita.notas ?? "Sin notas"}</td>
                                                  </tr>
                                              ))
                                          ) : (
                                              <tr>
                                                  <td colSpan="5" className="text-center text-muted">
                                                      No hay citas disponibles.
                                                  </td>
                                              </tr>
                                          )}
                                      </tbody>
                                  </table>
                              </div>
                          )}
        </div>
          )}
      </div>
  );
};

export default Agenda;