import { useEffect, useState, useCallback } from "react";
import "react-big-calendar/lib/css/react-big-calendar.css";
import { AxiosPublico } from "../../componentes/axios/Axios";
import {
  ReservacionesListarEstadoCliente,
  ReservacionesListarEstado,
  PedidosListarEstadoClienteId,
  PedidosListarEstado,
} from "../../configuracion/apiUrls";
import { useContextUsuario } from "../../contexto/usuario/UsuarioContext";
import Barras from "../graficos/Barras";
import Circular from "../graficos/Circular";

const Agenda = () => {
  const { usuario } = useContextUsuario();
  const [reservaciones, setReservaciones] = useState({ pendiente: 0, confirmada: 0, cancelada: 0, finalizada: 0 });
  const [pedidos, setPedidos] = useState({ pedido: 0, preparacion: 0, listo: 0, entregado: 0, cancelado: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [filtroEstado, setFiltroEstado] = useState("Todos");
  const [verBarras, setVerBarras] = useState(true);
  const [dimensions, setDimensions] = useState({ width: 0, height: 0 });

  // Usar useCallback para memorizar las funciones y evitar recrearlas en cada render
  const formatLabels = useCallback((obj) => {
    return Object.keys(obj).map(key => key.toUpperCase());
  }, []);

  const vBarras = useCallback(() => setVerBarras(true), []);
  const vPastel = useCallback(() => setVerBarras(false), []);

  // Establecer dimensiones fijas después del montaje inicial
  useEffect(() => {
    const updateDimensions = () => {
      const container = document.getElementById('agenda-container');
      if (container) {
        setDimensions({
          width: container.offsetWidth,
          height: 400 // Altura fija para consistencia
        });
      }
    };

    updateDimensions();
    
    // Solo volver a calcular dimensiones en redimensionamiento de ventana
    const handleResize = () => {
      updateDimensions();
    };
    
    window.addEventListener('resize', handleResize);
    
    return () => {
      window.removeEventListener('resize', handleResize);
    };
  }, []);

  const datosReservaciones = {
    labels: formatLabels(reservaciones),
    data: Object.values(reservaciones),
    colors: ["#FFD700", "#32CD32", "#1E90FF", "#FF4500"],
    titulo: "Reservaciones por estado",
    width: dimensions.width * 0.9, // Usar 90% del ancho disponible
    height: 350
  };

  const datosPedidos = {
    labels: formatLabels(pedidos),
    data: Object.values(pedidos),
    colors: ["#FFD700", "#32CD32", "#1E90FF", "#FF4500", "#8A2BE2"],
    titulo: "Pedidos por estado",
    width: dimensions.width * 0.9,
    height: 350
  };

  useEffect(() => {
    const fetchData = async () => {
      if (!usuario?.datoPersonales?.id || !usuario?.tipo) {
        setLoading(false);
        return;
      }
      
      setLoading(true);
      setError(null);
      try {
        let reservacionesUrl =
          usuario.tipo === "Cliente"
            ? `${ReservacionesListarEstadoCliente}?clienteId=${usuario.datoPersonales.id}`
            : ReservacionesListarEstado;
            
        let pedidosUrl =
          usuario.tipo === "Cliente"
            ? `${PedidosListarEstadoClienteId}?clienteId=${usuario.datoPersonales.id}`
            : PedidosListarEstado;

        const [reservacionesResponse, pedidosResponse] = await Promise.all([
          AxiosPublico.get(reservacionesUrl),
          AxiosPublico.get(pedidosUrl),
        ]);

        setReservaciones(reservacionesResponse.data || { pendiente: 0, confirmada: 0, cancelada: 0, finalizada: 0 });
        setPedidos(pedidosResponse.data || { pedido: 0, preparacion: 0, listo: 0, entregado: 0, cancelado: 0 });
      } catch (error) {
        console.error("Error fetching data:", error);
        setError("No se pudieron cargar las reservaciones y pedidos.");
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [usuario?.datoPersonales?.id, usuario?.tipo]);

  // Renderizar contenido basado en el tipo de usuario
  const renderContent = () => {
    if (usuario.tipo === "Cliente") {
      return (
        <div className="row g-4 justify-content-center">
          {/* Gráfica de Reservaciones */}
          {datosReservaciones && (
            <div className="col-12 col-md-6 col-lg-5">
              <div className="grafica-container" style={{ minHeight: '400px' }}>
                <Circular datos={datosReservaciones} />
              </div>
            </div>
          )}
          {/* Gráfica de Pedidos */}
          {datosPedidos && (
            <div className="col-12 col-md-6 col-lg-5">
              <div className="grafica-container" style={{ minHeight: '400px' }}>
                <Circular datos={datosPedidos} />
              </div>
            </div>
          )}
        </div>
      );
    } else {
      // Para Empleado, Mesero, Cocina
      return (
        <div className="row g-4">
          <div className="col-12 col-md-6">
            <div className="grafica-container" style={{ minHeight: '400px' }}>
              {verBarras ? (
                <Barras datos={datosReservaciones} />
              ) : (
                <Circular datos={datosReservaciones} />
              )}
              <div className="text-center mt-2">
                <button 
                  className={`btn btn-sm ${verBarras ? 'btn-primary' : 'btn-outline-primary'} me-2`}
                  onClick={vBarras}
                >
                  Vista Barras
                </button>
                <button 
                  className={`btn btn-sm ${!verBarras ? 'btn-primary' : 'btn-outline-primary'}`}
                  onClick={vPastel}
                >
                  Vista Pastel
                </button>
              </div>
            </div>
          </div>
          <div className="col-12 col-md-6">
            <div className="grafica-container" style={{ minHeight: '400px' }}>
              {verBarras ? (
                <Barras datos={datosPedidos} />
              ) : (
                <Circular datos={datosPedidos} />
              )}
              <div className="text-center mt-2">
                <button 
                  className={`btn btn-sm ${verBarras ? 'btn-primary' : 'btn-outline-primary'} me-2`}
                  onClick={vBarras}
                >
                  Vista Barras
                </button>
                <button 
                  className={`btn btn-sm ${!verBarras ? 'btn-primary' : 'btn-outline-primary'}`}
                  onClick={vPastel}
                >
                  Vista Pastel
                </button>
              </div>
            </div>
          </div>
        </div>
      );
    }
  };

  return (
    <div id="agenda-container" style={{ minHeight: '450px' }}>
      {loading ? (
        <div className="d-flex justify-content-center align-items-center" style={{ height: '400px' }}>
          <div className="text-center">
            <div className="spinner-border text-primary" role="status">
              <span className="visually-hidden">Cargando...</span>
            </div>
            <p className="mt-2">Cargando reservaciones y pedidos...</p>
          </div>
        </div>
      ) : error ? (
        <div className="d-flex justify-content-center align-items-center" style={{ height: '400px' }}>
          <p className="text-center text-danger">{error}</p>
        </div>
      ) : (
        renderContent()
      )}
    </div>
  );
};

export default Agenda;