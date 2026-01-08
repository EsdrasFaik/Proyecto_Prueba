import moment from "moment";
import { useState, useEffect } from "react";

const PedidoCard = ({ pedido, cambiarEstado }) => {
  const [tiempoTranscurrido, setTiempoTranscurrido] = useState("");
  const [detalles, setDetalles] = useState(pedido.DetallePedidos);

  useEffect(() => {
    if (pedido.DetallePedidos.length > 0 && detalles.length === 0) {
      setDetalles(pedido.DetallePedidos);
    }
  }, [pedido.DetallePedidos]);

  useEffect(() => {
    const actualizarTiempo = () => {
      setTiempoTranscurrido(moment(pedido.fechahora).fromNow());
    };
    actualizarTiempo();
    const interval = setInterval(actualizarTiempo, 60000);
    return () => clearInterval(interval);
  }, [pedido.fechahora]);

  const contieneElaborados = () => detalles.some(d => d.Producto.tipo === 'Elaborado');
  const todosLosProductosListos = () => detalles.every(d => d.estado === 'listo');

  const esElaborado = contieneElaborados();
  const puedeMoverseAListo = todosLosProductosListos();

  const handleEstadoDetalle = (nuevoEstado, detalleId) => {
    setDetalles(currentDetalles =>
      currentDetalles.map(d => {
        if (d.id !== detalleId) return d;
        const nuevo = d.estado === nuevoEstado ? '' : nuevoEstado;
        cambiarEstado(pedido.id, nuevo, true, detalleId);
        return { ...d, estado: nuevo };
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

  const modalidadInfo = getModalidadIcono(pedido.modalidad);

  return (
    <div className={`card shadow-sm mb-3 border-${getEstadoColor(pedido.estado)}`}>
      <div className={`card-header bg-${getEstadoColor(pedido.estado)} text-white`}>
        <div className="d-flex justify-content-between align-items-center">
          <h5 className="mb-0">Pedido #{pedido.id}</h5>
          <div className="d-flex gap-2">
            <span className="badge bg-light text-dark">
              <i className="far fa-clock me-1"></i>
              <strong>Entrega:</strong> <span className="ms-1">{pedido.tiempoEntrega || 0} min</span>
            </span>
            <span className="badge bg-light text-dark">
              <i className="fas fa-hourglass-start me-1"></i>
              <strong>Espera:</strong> <span className="ms-1">{tiempoTranscurrido}</span>
            </span>
          </div>
        </div>
        <div className="d-flex justify-content-between align-items-center mt-1">
          <small>{pedido.Cliente.nombreCompleto}</small>
          <small className="d-flex align-items-center">
            <i className={`${modalidadInfo.icon} me-2`}></i>
            <span>{modalidadInfo.text}</span>
          </small>
        </div>
      </div>

      <div className="card-body">
        {pedido.Nota && (
          <div className="alert alert-info py-2">
            <strong>Nota:</strong> {pedido.Nota}
          </div>
        )}
        <ul className="list-group list-group-flush">
          {detalles.map((detalle) => (
            <li key={detalle.id} className="list-group-item d-flex justify-content-between align-items-center px-1">
              <div className="d-flex align-items-center">
                <strong>{detalle.cantidad}x</strong>
                <span className="ms-2">{detalle.Producto.nombre}</span>
                {detalle.Producto.tipo === 'Elaborado' && (
                  <small className="text-muted ms-3 d-flex align-items-center">
                    <i className="fas fa-stopwatch me-1"></i>{detalle.Producto.tiempoPreparacion || 0} min
                  </small>
                )}
              </div>
              <div className="btn-group">
                {pedido.estado === 'preparacion' && detalle.Producto.tipo === 'Elaborado' && (
                  <>
                    <button
                      title="Marcar como 'En Preparación'"
                      className={`btn btn-sm ${detalle.estado === 'preparacion' ? 'btn-danger active' : 'btn-outline-secondary'}`}
                      onClick={() => handleEstadoDetalle('preparacion', detalle.id)}
                    >
                      <i className="fas fa-fire-alt"></i>
                    </button>
                    <button
                      title="Marcar como 'Listo'"
                      className={`btn btn-sm ${detalle.estado === 'listo' ? 'btn-success active' : 'btn-outline-secondary'}`}
                      onClick={() => handleEstadoDetalle('listo', detalle.id)}
                    >
                      <i className="fas fa-check"></i>
                    </button>
                  </>
                )}
                {pedido.estado === 'preparacion' && detalle.Producto.tipo !== 'Elaborado' && (
                  <button
                    title="Marcar como 'Listo'"
                    className={`btn btn-sm ${detalle.estado === 'listo' ? 'btn-success active' : 'btn-outline-secondary'}`}
                    onClick={() => handleEstadoDetalle('listo', detalle.id)}
                  >
                    <i className="fas fa-check"></i>
                  </button>
                )}
                {pedido.estado === 'pedido' && !esElaborado && (
                  <button
                    title="Marcar como 'Listo'"
                    className={`btn btn-sm ${detalle.estado === 'listo' ? 'btn-success active' : 'btn-outline-secondary'}`}
                    onClick={() => handleEstadoDetalle('listo', detalle.id)}
                  >
                    <i className="fas fa-check"></i>
                  </button>
                )}
              </div>
            </li>
          ))}
        </ul>
      </div>

      <div className="card-footer d-flex justify-content-end gap-2">
        {pedido.estado === "pedido" && (
          esElaborado ? (
            <button
              className="btn btn-warning"
              onClick={() => cambiarEstado(pedido.id, "preparacion")}
            >
              <i className="fas fa-fire-alt me-1"></i> Mover a Preparación
            </button>
          ) : (
            <button
              className="btn btn-success"
              onClick={() => cambiarEstado(pedido.id, "listo")}
              disabled={!puedeMoverseAListo}
              title={!puedeMoverseAListo ? "Marque todos los productos como listos" : "Marcar pedido como listo"}
            >
              <i className="fas fa-check-circle me-1"></i> Marcar como Listo
            </button>
          )
        )}
        {pedido.estado === "preparacion" && (
          <button
            className="btn btn-success"
            onClick={() => cambiarEstado(pedido.id, "listo")}
            disabled={!puedeMoverseAListo}
            title={!puedeMoverseAListo ? "Marque todos los productos como listos" : "Marcar pedido como listo"}
          >
            <i className="fas fa-check-circle me-1"></i> Marcar como Listo
          </button>
        )}
      </div>
    </div>
  );
};

export default PedidoCard;
