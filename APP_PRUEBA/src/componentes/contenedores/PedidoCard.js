import React, { useState, useEffect } from "react";
import moment from "moment";
import { useContextCocina } from "../../contexto/cocina/CocinaContext";
import { prepararProducto } from "../funciones/ConvertirUnidades";
import ModalButtonLess from "../modal/ModalButtonLess";
import { GoogleMapsApiKey } from "../../configuracion/Empresa";

const PedidoCard = ({ pedido, cambiarEstado }) => {
  const [tiempoTranscurrido, setTiempoTranscurrido] = useState("");
  const [detalles, setDetalles] = useState(pedido.DetallePedidos);
  const [advertenciasInsumos, setAdvertenciasInsumos] = useState({});
  const [estadoComponentesCombo, setEstadoComponentesCombo] = useState({});
  const [tiempoMaximoPreparacion, setTiempoMaximoPreparacion] = useState(0);
  const [mapaModalOpen, setMapaModalOpen] = useState(false);

  const direccionInfo = pedido.DireccionPedidos?.[0];
  const mapUrl = direccionInfo
    ? `https://www.google.com/maps/embed/v1/place?key=${GoogleMapsApiKey}&q=${direccionInfo.latitud},${direccionInfo.longitud}`
    : "";

  


  const { listaConversiones, listaUnidades, ActualizarLista, setListaArticulos } = useContextCocina();

    // Hook para obtener el ancho de la ventana en tiempo real
const useWindowSize = () => {
  const [windowWidth, setWindowWidth] = React.useState(window.innerWidth);

  useEffect(() => {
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
// Función para calcular el tiempo máximo de preparación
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
    
    setAdvertenciasInsumos({});
  }, [pedido.DetallePedidos]);


  useEffect(() => {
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
    

    setAdvertenciasInsumos({});
  }, [pedido.DetallePedidos]);



  useEffect(() => {
    const actualizarTiempo = () => {
      setTiempoTranscurrido(moment(pedido.fechahora).fromNow());
    };
    actualizarTiempo();
    const interval = setInterval(actualizarTiempo, 60000);
    return () => clearInterval(interval);
  }, [pedido.fechahora]);

  useEffect(() => {
    if (Object.keys(estadoComponentesCombo).length > 0) {
      localStorage.setItem(`estadoComponentesCombo_${pedido.id}`, JSON.stringify(estadoComponentesCombo));
    }
  }, [estadoComponentesCombo, pedido.id]);

  useEffect(() => {
    const estadoGuardado = localStorage.getItem(`estadoComponentesCombo_${pedido.id}`);
    if (estadoGuardado) {
      try {
        setEstadoComponentesCombo(JSON.parse(estadoGuardado));
      } catch (e) {
        console.warn("Error al parsear estadoComponentesCombo desde localStorage", e);
      }
    }
  }, [pedido.id]);

  useEffect(() => {
    if (pedido.estado === "listo") {
      localStorage.removeItem(`estadoComponentesCombo_${pedido.id}`);
    }
  }, [pedido.estado, pedido.id]);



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

  const actualizarEstadoComponente = (detalleId, componenteId, tipoEstado) => {
    setEstadoComponentesCombo(prev => {
      const estadoPrevio = prev[detalleId] || {};
      const componenteEstado = estadoPrevio[componenteId] || {};

      if (tipoEstado === "preparacion" && componenteEstado.estado === "preparacion") return prev;
      if (tipoEstado === "listo" && componenteEstado.estado === "listo") return prev;

      return {
        ...prev,
        [detalleId]: {
          ...estadoPrevio,
          [componenteId]: {
            ...componenteEstado,
            estado: tipoEstado
          }
        }
      };
    });
  };

  const todosComponentesListos = (detalleId, componentes) => {
    const estados = estadoComponentesCombo[detalleId] || {};
    return componentes.every(c => estados[c.id]?.estado === "listo");
  };


  // Helper to check if any product (or combo component) in the order details is 'Elaborado' and has a recipe
  const contieneElaboradosConReceta = () => detalles.some(d =>
    (d.Producto.tipo === 'Elaborado' && d.Producto.Recetum) ||
    (d.Producto.tipo === 'Combo' && d.Producto.Combos?.some(c => c.ProductoComponente.tipo === 'Elaborado' && c.ProductoComponente.Recetum))
  );

  const todosLosProductosListos = () => {
    // --- INICIO DE LA CORRECCIÓN ---
    
    // 1. Filtramos primero para quedarnos solo con los items que SÍ necesitan ser marcados
    // (ignorando los de tipo 'Servicio').
    const productosAValidar = detalles.filter(d => d.Producto.tipo !== 'Servicio');

    // 2. Si no hay ningún producto que validar (ej. un pedido solo con delivery), se considera listo.
    if (productosAValidar.length === 0) {
        return true;
    }

    // 3. Verificamos que TODOS los productos restantes estén en estado 'listo'.
    return productosAValidar.every(d => d.estado === 'listo');
    
    // --- FIN DE LA CORRECCIÓN ---
};


  // Handler when "Fuego" or "Check" button is clicked for a detail item
  const handleEstadoDetalle = async (nuevoEstado, detalleId) => {
    const detalleActual = detalles.find(d => d.id === detalleId);
    if (!detalleActual) return;

    // Logic for "preparacion" state (Fuego button) - This is where consumption happens
    if (nuevoEstado === 'preparacion') {
      // Only proceed if the item is not already in 'preparacion' or 'listo'
      if (detalleActual.estado !== 'preparacion' && detalleActual.estado !== 'listo') {
        // Only attempt to consume if it's an Elaborated product or a Combo containing elaborated items
        if ((detalleActual.Producto.tipo === 'Elaborado' && detalleActual.Producto.Recetum) ||
          (detalleActual.Producto.tipo === 'Combo' && detalleActual.Producto.Combos?.some(c => c.ProductoComponente.tipo === 'Elaborado' && c.ProductoComponente.Recetum))) {

          const { success, ingredientesInsuficientes } = await prepararProducto(
            detalleActual.Producto, // Pass the Product object, not the full detail
            detalleActual.cantidad, // Pass the quantity from the detail
            listaUnidades,
            listaConversiones,
            () => ActualizarLista('/api/articulos/listar', setListaArticulos) // Callback to refresh articles
          );

          if (!success) {
            // If preparation failed (e.g., user cancelled, critical error), do not change state
            // If there were insufficient ingredients but user proceeded (success=true, ingredientesInsuficientes present)
            if (ingredientesInsuficientes && ingredientesInsuficientes.length > 0) {
              setAdvertenciasInsumos(prev => ({
                ...prev,
                [detalleId]: ingredientesInsuficientes
              }));
            }
            return; // Stop the state change if consumption was not successful
          }
          // If consumption was successful, clear any previous warnings for this item
          setAdvertenciasInsumos(prev => {
            const newState = { ...prev };
            delete newState[detalleId];
            return newState;
          });
        } else {

          console.warn(`Attempted to "prepare" a non-elaborated product or one without a recipe: ${detalleActual.Producto.nombre}`);
        }
      } else {

        console.log(`Product ${detalleActual.Producto.nombre} is already in state: ${detalleActual.estado}. Cannot re-prepare.`);
        return; // Prevent further action
      }
    }

    if (nuevoEstado === 'listo' && detalleActual.Producto.tipo === 'Combo') {
      setEstadoComponentesCombo(prev => {
        const newStateForCombo = { ...(prev[detalleId] || {}) }; // Asegúrate de inicializar si es necesario
        detalleActual.Producto.Combos.forEach(componente => {
          newStateForCombo[componente.id] = { estado: 'listo' }; // Marca todos los componentes como 'listo'
        });
        return {
          ...prev,
          [detalleId]: newStateForCombo
        };
      });
    }
    // Now, update the backend and local state
    await cambiarEstado(pedido.id, nuevoEstado, true, detalleId);

    setDetalles(currentDetalles =>
      currentDetalles.map(d => {
        if (d.id === detalleId) {
          return { ...d, estado: nuevoEstado };
        }
        return d;
      })
    );
  };


  const getEstadoColor = (estado) => {
    switch (estado) {
      case "pedido": return "danger";
      case "preparacion": return "warning";
      case "listo": return "success";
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

  const modalityInfo = getModalidadIcono(pedido.modalidad);

  return (
    <div className={`card shadow-sm mb-3 border-${getEstadoColor(pedido.estado)}`}>
      <div className={`card-header bg-${getEstadoColor(pedido.estado)} text-white`}>
  <div className="d-flex justify-content-between align-items-center">
    <h5 className="mb-0">Pedido #{pedido.id  % 1000 }</h5>
    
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
            <i className={modalityInfo.icon} style={{ marginRight: '8px' }}></i>
            <small>{modalityInfo.text}</small>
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
        {detalles
        .filter(detalle => detalle.Producto?.tipo !== 'Servicio')
        .map((detalle) => (
            <React.Fragment key={detalle.id}>
              {/* === INICIO DE LA LÓGICA DE VISUALIZACIÓN === */}
              {detalle.Producto.tipo === 'Combo' && detalle.Producto.Combos ? (
                // SI ES UN COMBO, RENDERIZA EL TÍTULO Y SUS COMPONENTES
                <>
                  <li className="list-group-item d-flex justify-content-between align-items-center px-2 py-2 bg-light">
                    <div className="d-flex align-items-center">
                      <strong style={{ minWidth: '30px', marginRight: '15px' }}>{detalle.cantidad}x</strong>
                      <span style={{ minWidth: '150px', marginRight: '15px' }}>
                        <strong>{detalle.Producto.nombre}</strong>
                        {advertenciasInsumos[detalle.id] && ( // Show warning for the main combo if its components had issues
                          <i
                            className="fas fa-exclamation-triangle text-warning ms-2"
                            title={`Insumos insuficientes: ${advertenciasInsumos[detalle.id].join(', ')}`}
                          ></i>
                        )}
                      </span>
                    </div>
                    <div className="btn-group">
                      {/* FUEGO BUTTON for the main combo (consumes insumos for its elaborated components) */}
                      {(pedido.estado === 'preparacion') && (
                        <button
                          title="Marcar combo como 'Listo'"
                          className={`btn btn-sm ${detalle.estado === 'listo' ? 'btn-success active' : 'btn-outline-secondary'}`}
                          onClick={() => handleEstadoDetalle('listo', detalle.id)}
                          disabled={!todosComponentesListos(detalle.id, detalle.Producto.Combos)}
                        >
                          <i className="fas fa-check"></i>
                        </button>
                      )}

                      {/* CHECK BUTTON for the main combo (enabled after preparation started) */}
                      {(pedido.estado === 'preparacion' && detalle.estado === 'preparacion') && ( // Can mark as ready if general order is in prep, and this item is in prep
                        <button
                          title="Marcar como 'Listo'"
                          className={`btn btn-sm ${detalle.estado === 'listo' ? 'btn-success active' : 'btn-outline-secondary'}`}
                          onClick={() => handleEstadoDetalle('listo', detalle.id)}
                          disabled={detalle.estado !== 'preparacion'} // Only enable if currently in 'preparacion'
                        >
                          <i className="fas fa-check"></i>
                        </button>
                      )}
                    </div>
                  </li>
                  <div style={{ paddingLeft: '20px', borderLeft: '3px solid #eee' }}>
                    {detalle.Producto.Combos.map(componente => {
                      const estadoVisual = estadoComponentesCombo[detalle.id]?.[componente.id]?.estado;
                      const comboPrincipalListo = detalle.estado === 'listo';
                      return (
                        <li key={componente.id} className="list-group-item d-flex justify-content-between align-items-center px-2 py-2">
                          <div className="d-flex align-items-center">
                            <strong style={{ minWidth: '30px', marginRight: '15px' }}>{componente.cantidad * detalle.cantidad}x</strong>
                            <span style={{ minWidth: '150px', marginRight: '15px' }}>
                              {componente.ProductoComponente.nombre}
                              {componente.ProductoComponente.tipo === 'Elaborado' && (
                                <small className="text-muted mx-1"> {/* Removed d-flex and me-1 */}
                                  <i className="fas fa-stopwatch mx-1"></i>{componente.ProductoComponente.tiempoPreparacion || 0} min
                                </small>
                              )}
                            </span>
                          </div>
                          {pedido.estado === 'preparacion' && (
                            <div className="btn-group">
                              {componente.ProductoComponente.tipo === 'Elaborado' && (
                                <>
                                  <button
                                    className={`btn btn-sm ${estadoVisual === 'preparacion' ? 'btn-danger active' : 'btn-outline-secondary'}`}
                                    title="Preparar componente"
                                    disabled={estadoVisual === 'preparacion' || estadoVisual === 'listo' || comboPrincipalListo}
                                    onClick={async () => {
                                      const { success, ingredientesInsuficientes } = await prepararProducto(
                                        componente.ProductoComponente,
                                        componente.cantidad * detalle.cantidad,
                                        listaUnidades,
                                        listaConversiones,
                                        () => ActualizarLista('/api/articulos/listar', setListaArticulos)
                                      );

                                      if (!success) return;

                                      actualizarEstadoComponente(detalle.id, componente.id, 'preparacion');
                                    }}
                                  >
                                    <i className="fas fa-fire-alt"></i>
                                  </button>
                                  <button
                                    className={`btn btn-sm ${estadoVisual === 'listo' ? 'btn-success active' : 'btn-outline-secondary'}`}
                                    title="Marcar como listo"
                                    disabled={estadoVisual !== 'preparacion' || comboPrincipalListo}
                                    onClick={() => actualizarEstadoComponente(detalle.id, componente.id, 'listo')}
                                  >
                                    <i className="fas fa-check"></i>
                                  </button>
                                </>
                              )}
                              {componente.ProductoComponente.tipo !== 'Elaborado' && (
                                <button
                                  className={`btn btn-sm ${estadoVisual === 'listo' ? 'btn-success active' : 'btn-outline-secondary'}`}
                                  title="Marcar como listo"
                                  onClick={() => actualizarEstadoComponente(detalle.id, componente.id, 'listo')}
                                >
                                  <i className="fas fa-check"></i>
                                </button>
                              )}
                            </div>
                          )}

                        </li>
                      );
                    })}

                  </div>
                </>
              ) : (
                // SI NO ES COMBO, RENDERIZA EL PRODUCTO NORMALMENTE
                <li className="list-group-item d-flex justify-content-between align-items-center px-2 py-2">
                  <div className="d-flex align-items-center">
                    <strong style={{ minWidth: '30px', marginRight: '15px' }}>{detalle.cantidad}x</strong>
                    <span style={{ minWidth: '150px', marginRight: '15px' }}>
                      {detalle.Producto.nombre}
                      {detalle.Producto.tipo === 'Elaborado' && (
                        <small className="text-muted ms-2"> {/* Removed d-flex */}
                          <i className="fas fa-stopwatch mx-1"></i>
                          <span>{detalle.Producto.tiempoPreparacion || 0} min</span>
                        </small>
                      )}
                      {advertenciasInsumos[detalle.id] && ( // Show warning for this specific product
                        <i
                          className="fas fa-exclamation-triangle text-warning ms-2"
                          title={`Insumos insuficientes: ${advertenciasInsumos[detalle.id].join(', ')}`}
                        ></i>
                      )}
                    </span>
                  </div>
                  <div className="btn-group">
                    {/* FUEGO BUTTON for non-combo elaborated products */}
                    {detalle.Producto.tipo === 'Elaborado' && pedido.estado === 'preparacion' && (
                      <button
                        title="Marcar como 'En Preparación' y consumir insumos"
                        className={`btn btn-sm ${detalle.estado === 'preparacion' ? 'btn-danger active' : 'btn-outline-secondary'}`}
                        onClick={() => handleEstadoDetalle('preparacion', detalle.id)}
                        disabled={detalle.estado === 'preparacion' || detalle.estado === 'listo'} // Disable if already in 'preparacion' or 'listo'
                      >
                        <i className="fas fa-fire-alt"></i>
                      </button>
                    )}
                    {/* CHECK BUTTON for non-combo elaborated products (enabled after preparation started) */}
                    {detalle.Producto.tipo === 'Elaborado' && pedido.estado === 'preparacion' && (
                      <button
                        title="Marcar como 'Listo'"
                        className={`btn btn-sm ${detalle.estado === 'listo' ? 'btn-success active' : 'btn-outline-secondary'}`}
                        onClick={() => handleEstadoDetalle('listo', detalle.id)}
                        disabled={detalle.estado !== 'preparacion'} // Only enable if currently in 'preparacion'
                      >
                        <i className="fas fa-check"></i>
                      </button>
                    )}
                    {/* CHECK BUTTON for non-elaborated products */}
                    {(detalle.Producto.tipo !== 'Elaborado' && (pedido.estado === 'preparacion' || pedido.estado === 'pedido')) && (
                      <button
                        title="Marcar como 'Listo'"
                        className={`btn btn-sm ${detalle.estado === 'listo' ? 'btn-success active' : 'btn-outline-secondary'}`}
                        onClick={() => handleEstadoDetalle('listo', detalle.id)}
                        disabled={detalle.estado === 'listo'} // Disable if already ready
                      >
                        <i className="fas fa-check"></i>
                      </button>
                    )}
                  </div>
                </li>
              )}
              {/* === FIN DE LA LÓGICA DE VISUALIZACIÓN === */}
            </React.Fragment>
          ))}
        </ul>
      </div>

      {/* El footer del card no cambia */}
      <div className="card-footer d-flex justify-content-end gap-2">
      {pedido.estado === "pedido" && (
        <>
            {/* Si tiene productos que se elaboran, muestra 'Mover a preparación' */}
            {contieneElaboradosConReceta() ? (
                <button
                    className="btn btn-warning"
                    onClick={() => cambiarEstado(pedido.id, "preparacion")}
                >
                    <i className="fas fa-fire-alt me-1"></i> Mover a preparación
                </button>
            ) : (
                /* Si NO tiene productos que se elaboran, muestra 'Marcar como Listo' */
                <button
                    className="btn btn-success"
                    onClick={() => cambiarEstado(pedido.id, "listo")}
                    
                    // 👇 LÍNEAS AÑADIDAS 👇
                    disabled={!todosLosProductosListos()}
                    title={!todosLosProductosListos() ? "Marque todos los productos como listos" : "Marcar pedido como listo"}
                >
                    <i className="fas fa-check-circle me-1"></i> Marcar como Listo
                </button>
            )}
        </>
    )}

    {/* Caso 2: El pedido ya está 'en preparación' (esta parte no cambia) */}
    {pedido.estado === "preparacion" && (
        <button
            className="btn btn-success"
            onClick={() => cambiarEstado(pedido.id, "listo")}
            disabled={!todosLosProductosListos()}
            title={!todosLosProductosListos() ? "Marque todos los productos como listos" : "Marcar pedido como listo"}
        >
            <i className="fas fa-check-circle me-1"></i> Marcar como Listo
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

export default PedidoCard;