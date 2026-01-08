import React from 'react';
import { ImagenProducto } from '../../configuracion/apiUrls';
// Asegúrate que el nombre y la ruta sean los correctos
import ModalReceta from '../../paginas/empleados/recetas/ModalRecetas'; 

const CardReceta = ({ producto, onUpdate }) => {
    const imagenUrl = producto.ImagenProductos && producto.ImagenProductos.length > 0
        ? ImagenProducto + producto.ImagenProductos[0].imagen
        : 'https://via.placeholder.com/300x200?text=Sin+Imagen';

    // Se elimina la lógica duplicada de aquí.

    return (
        <div className="col-md-6 col-lg-4 col-xl-3 mb-4">
            <div className="card h-100 shadow-sm">
                <img
                    src={imagenUrl}
                    className="card-img-top"
                    alt={producto.nombre}
                    style={{ height: '200px', objectFit: 'cover' }}
                />
                <div className="card-body d-flex flex-column">
                    <h5 className="card-title">{producto.nombre}</h5>
                    <p className="card-text text-muted small">
                        {producto.CategoriaProducto?.Categoria || 'Sin categoría'}
                    </p>
                    <div className="mt-auto">
                         <ul className="list-group list-group-flush">
                            <li className="list-group-item d-flex justify-content-between align-items-center p-1">
                                Costo:
                                <span>L {parseFloat(producto.costo).toFixed(2)}</span>
                            </li>
                            <li className="list-group-item d-flex justify-content-between align-items-center p-1">
                                Precio:
                                <span>L {parseFloat(producto.precio).toFixed(2)}</span>
                            </li>
                            <li className="list-group-item d-flex justify-content-between align-items-center p-1">
                                Preparación:
                                <span><i className="far fa-clock"></i> {producto.tiempoPreparacion || 0} min</span>
                            </li>
                        </ul>
                    </div>
                </div>
                <div className="card-footer text-center bg-light p-2">
                    {producto.tipo === 'Elaborado' ? (
                        <ModalReceta
                            tipoReceta="FINAL"
                            tipoEntidad="producto"
                            entidadId={producto.id}
                            entidadActual={producto}
                            // OJO: En tu JSON la propiedad es 'Recetum', no 'Receta'.
                            recetaActual={producto.Recetum} 
                            // Pasamos la función de refresco a ambas acciones del modal.
                            onRecetaSeleccionada={onUpdate}
                            onQuitarReceta={onUpdate}
                        />
                    ) : (
                        <span className="text-muted small">No aplica receta</span>
                    )}
                </div>
            </div>
        </div>
    );
};

export default CardReceta;