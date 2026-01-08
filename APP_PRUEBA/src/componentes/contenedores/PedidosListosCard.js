import React, { useState, useEffect, useMemo } from 'react';
import moment from "moment";
import {
  mostraAlertaError,
  mostraAlertaOk,
  mostraAlertaWarning,
} from "../alerts/sweetAlert";
import ModalButtonLess from "../modal/ModalButtonLess";
import { GoogleMapsApiKey } from "../../configuracion/Empresa";

const PedidoListoCard = ({ pedido, cambiarEstado }) => {
  const [tiempoTranscurrido, setTiempoTranscurrido] = useState("");
  const [detalles, setDetalles] = useState(pedido.DetallePedidos);
  const [tiempoMaximoPreparacion, setTiempoMaximoPreparacion] = useState(0);
  const [mapaModalOpen, setMapaModalOpen] = useState(false);

  const direccionInfo = pedido.DireccionPedidos?.[0];
  const mapUrl = direccionInfo
    ? `https://www.google.com/maps/embed/v1/place?key=${GoogleMapsApiKey}&q=${direccionInfo.latitud},${direccionInfo.longitud}`
    : "";

  // Hook para obtener el ancho de la ventana en tiempo real
  const useWindowSize = () => {
    const [windowWidth, setWindowWidth] = React.useState(window.innerWidth);
    const calcularTiempoMaximoPreparacion = (detallesPedido) => {
      let maxTiempo = 0;
      
      detallesPedido.forEach(detalle => {
        // Para productos individuales
        if (detalle.Producto.tipo === 'Elaborado' && detalle.Producto.tiempoPreparacion) {
          maxTiempo = Math.max(maxTiempo, detalle.Producto.tiempoPreparacion);
        }
        
        // Para combos, verificar cada componente
        if (detalle.Producto.tipo === 'Combo' && detalle.Producto.Combos) {
          detalle.Producto.Combos.forEach(componente => {
            if (componente.ProductoComponente.tipo === 'Elaborado' && 
                componente.ProductoComponente.tiempoPreparacion) {
              maxTiempo = Math.max(maxTiempo, componente.ProductoComponente.tiempoPreparacion);
            }
          });
        }
      });
      
      return maxTiempo;
    };
  
    useEffect(() => {
      // Calcular el tiempo máximo cuando cambien los detalles
      const tiempoMax = calcularTiempoMaximoPreparacion(pedido.DetallePedidos);
      setTiempoMaximoPreparacion(tiempoMax);
      
      setDetalles((prev) => {
        return pedido.DetallePedidos.map((nuevo) => {
          const previo = prev.find((p) => p.id === nuevo.id);
          return {
            ...nuevo,
            estado: previo?.estado || nuevo.estado,
            notas: previo?.notas || nuevo.notas || "",
          };
        });
      });
      
    }, [pedido.DetallePedidos]);
    React.useEffect(() => {
      const handleResize = () => {
        setWindowWidth(window.innerWidth);
      };

      window.addEventListener('resize', handleResize);
      return () => window.removeEventListener('resize', handleResize);
    }, []);

    return windowWidth;
  };

  const windowWidth = useWindowSize();
  const isMobile = windowWidth < 768; // True si la pantalla es menor a 768px

  // 2. Define los objetos de estilo que cambiarán dinámicamente
  const badgesContainerStyle = {
    display: 'flex',
    alignItems: isMobile ? 'flex-end' : 'center',
    flexDirection: isMobile ? 'column' : 'row'
  };

  const firstBadgeStyle = {
    // En móvil no hay margen derecho, pero sí inferior para separar
    marginRight: isMobile ? '0px' : '15px',
    marginBottom: isMobile ? '8px' : '0px'
  };


  useEffect(() => {
    const detallesConNotas = pedido.DetallePedidos.map(d => ({
      ...d,
      notas: d.notas || ""
    }));
    setDetalles(detallesConNotas);
  }, [pedido.DetallePedidos]);

  useEffect(() => {
    const actualizarTiempo = () => {
      setTiempoTranscurrido(moment(pedido.fechahora).fromNow());
    };
    actualizarTiempo();
    const interval = setInterval(actualizarTiempo, 60000);
    return () => clearInterval(interval);
  }, [pedido.fechahora]);

  const renderNotas = () => {
    // 1. Extraer notas existentes
    const notaPedido = pedido.notas || pedido.Nota;
    const tieneNotaPedido = notaPedido && notaPedido.trim() !== "";

    const notasProductos = detalles
      .filter(detalle => detalle.notas && detalle.notas.trim() !== "")
      .map(detalle => ({
        nombre: detalle.Producto?.nombre || 'Producto sin nombre',
        nota: detalle.notas
      }));

    // 2. Extraer la nueva nota según la modalidad del pedido
    let notaModalidad = null;
    let labelModalidad = "";

    // Si es para Mesa (ME) y el dato existe
    if (pedido.modalidad === "ME" && pedido.PedidoXMesas?.length > 0 && pedido.PedidoXMesas[0].Mesa?.nombre_mostrar) {
      notaModalidad = pedido.PedidoXMesas[0].Mesa.nombre_mostrar;
      labelModalidad = "Para la mesa:";
      // Si es a Domicilio (DO) y el dato existe
    } else if (pedido.modalidad === "DO" && pedido.DireccionPedidos?.length > 0 && pedido.DireccionPedidos[0]?.direccion) {
      notaModalidad = pedido.DireccionPedidos[0].direccion;
      labelModalidad = "Dirección:";
    }

    // 3. Si no hay ninguna nota de ningún tipo, no renderizar el contenedor
    if (!tieneNotaPedido && notasProductos.length === 0 && !notaModalidad) {
      return null;
    }

    // 4. Renderizar el contenedor de notas con toda la información
    return (
      <div className="alert alert-info py-2 mb-2">
        {/* Nota de Modalidad (Mesa o Dirección) */}
        {notaModalidad && (
          <div>
            <strong>{labelModalidad}</strong> {notaModalidad}
          </div>
        )}

        {/* Nota General del Pedido */}
        {tieneNotaPedido && (
          <div className={notaModalidad ? "mt-2" : ""}>
            <strong>Nota general:</strong> {notaPedido}
          </div>
        )}

        {/* Notas específicas por Producto */}
        {notasProductos.length > 0 && (
          <div className={tieneNotaPedido || notaModalidad ? "mt-2" : ""}>
            <strong>Notas por producto:</strong>
            <ul className="mb-0 ps-4">
              {notasProductos.map((item, index) => (
                <li key={index}>
                  <strong>{item.nombre}:</strong> {item.nota}
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    );
  };

  const getEstadoColor = (estado) => {
    switch (estado) {
      case "pedido": return "danger";
      case "preparacion": return "warning";
      case "listo": return "success";
      case "entregado": return "secondary";
      default: return "secondary";
    }
  };

  const getModalidadIcono = (modalidad) => {
    switch (modalidad) {
      case "LL": return { icon: "fas fa-shopping-bag", text: "Para Llevar" };
      case "ME": return { icon: "fas fa-utensils", text: "Para Servir en Mesa" };
      case "DO": return { icon: "fas fa-motorcycle", text: "A Domicilio" };
      default: return { icon: "fas fa-question-circle", text: "No especificado" };
    }
  };

  const modalidadInfo = getModalidadIcono(pedido.modalidad);

  return (
    <div className={`card shadow-sm mb-3 border-${getEstadoColor(pedido.estado)}`}>
      <div className={`card-header bg-${getEstadoColor(pedido.estado)} text-white`}>
        <div className="d-flex justify-content-between align-items-center">
          <h5 className="mb-0">Pedido #{pedido.id % 1000}</h5>

          {/* Contenedor con estilos dinámicos */}
          <div className="d-flex flex-wrap flex-grow-1 justify-content-end align-items-center gap-2 mt-2 mt-sm-0">
                    <span className="badge bg-light text-dark mx-1">
                        <i className="fa fa-clock me-1 mx-1"></i>
                        <strong>Entrega:</strong>
                        <span style={{ marginLeft: '5px' }}>{tiempoMaximoPreparacion || 0} min</span>
                    </span>
                    <span className="badge bg-light text-dark my-2 mx-1">
                        <i className="fa fa-hourglass-start me-1 mx-1"></i>
                        <strong>Espera:</strong>
                        <span className="ms-1 mx-1">{tiempoTranscurrido}</span>
                    </span>
                </div>
        </div>
        <div className="d-flex justify-content-between align-items-center mt-2">
          <small>{pedido.Cliente.nombreCompleto}</small>
          <div className="d-flex align-items-center">
            <i className={modalidadInfo.icon + " mx-2"}></i>
            <small>{modalidadInfo.text}</small>
            {pedido.modalidad === 'DO' && pedido.DireccionPedidos?.[0] && (
              <button
                className="btn btn-sm btn-light ms-2 p-1 lh-1 mx-1"
                onClick={() => setMapaModalOpen(true)}
                title="Ver ubicación en mapa"
              >
                <i className="fas fa-map-marker-alt"></i>
              </button>
            )}
          </div>
        </div>
      </div>

      <div className="card-body">
        {renderNotas()}
        <ul className="list-group list-group-flush">
          {detalles.map((detalle) => (
            <React.Fragment key={detalle.id}>
              {detalle.Producto.tipo === 'Combo' && detalle.Producto.Combos ? (
                <>
                  <li className="list-group-item d-flex justify-content-between align-items-center px-2 py-2 bg-light">
                    <div className="d-flex align-items-center">
                      <strong className="mx-2">{detalle.cantidad}x</strong>
                      <strong className="mx-3">{detalle.Producto.nombre}</strong>
                    </div>
                  </li>
                  <div style={{ paddingLeft: '20px', borderLeft: '3px solid #eee' }}>
                    {detalle.Producto.Combos.map(componente => {
                      const detalleComponente = {
                        id: componente.id,
                        cantidad: componente.cantidad * detalle.cantidad,
                        estado: detalle.estado,
                        Producto: componente.ProductoComponente
                      };
                      return (
                        <li key={`${detalle.id}-${componente.ProductoComponente.id}`} className="list-group-item d-flex justify-content-between align-items-center px-2 py-2">
                          <div className="d-flex align-items-center">
                            <strong className="mx-2">{detalleComponente.cantidad}x</strong>
                            <span className="mx-3">{detalleComponente.Producto.nombre}</span>
                            {detalleComponente.Producto.tipo === 'Elaborado' && (
                              <small className="text-muted d-flex align-items-center">
                                <i className="fas fa-stopwatch mx-1"></i>
                                <span>{detalleComponente.Producto.tiempoPreparacion || 0} min</span>
                              </small>
                            )}
                          </div>
                        </li>
                      );
                    })}
                  </div>
                </>
              ) : (
                <li className="list-group-item d-flex justify-content-between align-items-center px-2 py-2">
                  <div className="d-flex align-items-center">
                    <strong className="mx-2">{detalle.cantidad}x</strong>
                    <span className="mx-2">{detalle.Producto.nombre}</span>
                    {detalle.Producto.tipo === 'Elaborado' && (
                      <small className="text-muted d-flex align-items-center">
                        <i className="fas fa-stopwatch mx-1"></i>
                        <span>{detalle.Producto.tiempoPreparacion || 0} min</span>
                      </small>
                    )}
                  </div>
                </li>
              )}
            </React.Fragment>
          ))}
        </ul>
      </div>

      <div className="card-footer d-flex justify-content-end gap-2">
        {pedido.estado === "listo" && (
          <button
            className="btn btn-primary"
            onClick={() => {
              cambiarEstado(pedido.id, "entregado");
              mostraAlertaOk("Pedido Entregado");
            }}

          >
            <i className="fas fa-handshake me-1"></i> Marcar como entregado
          </button>
        )}
      </div>
      {mapaModalOpen && direccionInfo && (
        <ModalButtonLess
          titulo="Ubicación de Entrega"
          modalIsOpen={mapaModalOpen}
          setModalIsOpen={setMapaModalOpen}

        >
          <p className="alert alert-info">{direccionInfo.direccion}</p>
          <div className="map-container" style={{ height: '400px', width: '100%' }}>
            <iframe
              src={mapUrl}
              width="100%"
              height="100%"
              style={{ border: 0 }}
              allowFullScreen=""
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              title="Ubicación del Pedido"
            ></iframe>
          </div>
        </ModalButtonLess>
      )}
    </div>
  );
};

export default PedidoListoCard;
