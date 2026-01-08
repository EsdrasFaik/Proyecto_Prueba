import React from 'react';

const CardProductoCarrito = ({
  producto,
  incrementarCantidad,
  decrementarCantidad,
  actualizarCantidad,
  eliminarDelCarrito,
  abrirModalNota,
}) => {
  return (
    // Se mantiene la tarjeta principal, pero su contenido interno ya no será una fila
    <div className="card mb-3 shadow-sm rounded-lg" style={{ border: '1px solid #e0e0e0' }}>
      
      {/* --- SECCIÓN DE LA IMAGEN (AHORA EN LA PARTE SUPERIOR) --- */}
      {/* La imagen ahora ocupa todo el ancho superior de la tarjeta.
          Se usa 'cover' para que la imagen llene el espacio de forma atractiva. */}
      <img
        src={producto.imagen}
        className="card-img-top" // Clase estándar de Bootstrap para imagen superior
        alt={producto.nombre}
        style={{
          width: '100%',
          aspectRatio: '16 / 9', // Proporción panorámica, ideal para imágenes superiores
          objectFit: 'cover'     // 'cover' llena el área, se ve mejor en este layout
        }}
      />

      {/* --- SECCIÓN DE DETALLES Y CONTROLES (TODO DENTRO DE CARD-BODY) --- */}
      <div className="card-body py-2 px-3">
        
        {/* Título y botón de eliminar */}
        <div className="d-flex justify-content-between align-items-start mb-2">
          <h6 className="card-title fw-bold mb-0 text-truncate" style={{ maxWidth: 'calc(100% - 30px)' }}>
            {producto.nombre}
          </h6>
          {!producto.esDelivery && (
            <button
              className="btn btn-sm btn-link text-danger p-0"
              onClick={() => eliminarDelCarrito(producto.id)}
              aria-label="Eliminar producto"
            >
              <i className="fas fa-trash fa-sm"></i>
            </button>
          )}
        </div>

        {/* Precio y badge de oferta */}
        <p className="card-text mb-3">
          <span className="fw-bold fs-5">L{parseFloat(producto.precio).toFixed(2)}</span>
          {producto.esPromocion && (
            <span className="badge bg-warning text-dark mx-2">Oferta</span>
          )}
        </p>

        {/* --- SECCIÓN CONDICIONAL PARA CONTROLES --- */}
        {!producto.esDelivery && (
          <>
            {/* Controles de Cantidad y Botón de Notas */}
            <div className="d-flex align-items-center justify-content-between mb-2">
              <div className="d-flex align-items-center flex-grow-1 me-3">
                <button
                  className="btn btn-outline-primary btn-sm rounded-circle d-flex align-items-center justify-content-center"
                  onClick={() => decrementarCantidad(producto.id)}
                  style={{ width: '38px', height: '38px' }}
                >
                  <i className="fas fa-minus"></i>
                </button>
                <input
                  type="number"
                  className="form-control text-center fw-bold mx-2"
                  value={producto.cantidad}
                  onChange={(e) => actualizarCantidad(producto.id, e.target.value)}
                  style={{ width: '70px', height: '38px' }}
                />
                <button
                  className="btn btn-primary btn-sm rounded-circle d-flex align-items-center justify-content-center"
                  onClick={() => incrementarCantidad(producto.id)}
                  style={{ width: '38px', height: '38px' }}
                >
                  <i className="fas fa-plus"></i>
                </button>
              </div>
              <button
                className="btn btn-info btn-sm rounded-circle position-relative d-flex align-items-center justify-content-center"
                onClick={() => abrirModalNota(producto.id, producto.notas)}
                title={producto.notas ? "Ver/editar notas" : "Agregar notas"}
                style={{ width: '38px', height: '38px', flexShrink: 0 }}
              >
                <i className="fas fa-sticky-note text-white"></i>
                {producto.notas && (
                  <span className="position-absolute top-0 start-100 translate-middle p-1 bg-danger border border-light rounded-circle">
                    <span className="visually-hidden">Hay notas</span>
                  </span>
                )}
              </button>
            </div>

            {/* Muestra las notas si existen */}
            {producto.notas && (
              <p className="card-text text-muted small mt-2 mb-0 text-truncate">
                <i className="fas fa-info-circle me-1"></i>
                {producto.notas}
              </p>
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default CardProductoCarrito;