import React from "react";
import CarouselV2 from "../../componentes/carousel/CarouselV2";

const CardCatalogo = ({
    id,
    imagenes = [],
    nombre,
    descripcion,
    precio,
    precioOriginal,    
    porcentajeDescuento, 
    esPromocion,       
    tiempo, 
    onClick,
    textoBoton = "Agregar",
    ocultarBoton = false,
}) => {
    return (
        <div className="col-lg-3 col-md-4 col-sm-6 mb-4">
            <div className="card h-100">
                {/* Contenedor principal de la imagen con posición relativa para el badge de descuento */}
                <div 
                    className="card-img-container d-flex justify-content-center align-items-center overflow-hidden"
                    style={{ height: "320px", position: "relative" }} // Se añade 'position: relative' aquí
                >
                    {imagenes.length > 0 ? (
                        <CarouselV2
                            id={`carouselProducto${id}`}
                            datos={imagenes.map((img) => ({
                                url: img,
                                nombre: nombre,
                            }))}
                        />
                    ) : (
                        <img
                            src="/productos.jpg" // Revertido al placeholder original
                            className="card-img-top img-fluid"
                            alt={nombre}
                            style={{
                                objectFit: "cover",
                                width: "calc(100% - 20px)",
                                height: "calc(100% - 20px)",
                                margin: "0 10px",
                            }}
                        />
                    )}

                    {/* Badge de porcentaje de descuento (se muestra solo si es promoción y hay descuento) */}
                    {esPromocion && porcentajeDescuento !== null && (
                        <div 
                            className="position-absolute top-0 end-0 bg-danger text-white font-weight-bold px-2 py-1 rounded-bl"
                            style={{
                                zIndex: 10, // Asegura que el badge esté por encima de la imagen
                                fontSize: "0.85rem",
                                fontWeight: 'bold',
                                borderBottomLeftRadius: '0.25rem', // rounded-bl de Bootstrap
                                padding: '0.25rem 0.5rem', 
                                boxShadow: '0 2px 4px rgba(0,0,0,0.1)', 
                                top: '0',
                                right: '0',
                            }}
                        >
                            -{porcentajeDescuento}%
                        </div>
                    )}
                </div>
                
                <div className="card-body">
                    <h5 className="card-title">{nombre}</h5>
                    <p className="card-text">{descripcion ? descripcion : "Sin descripción"}</p>
                    
                    {precio !== undefined && (
                        <p className="card-text">
                            {esPromocion && precioOriginal !== null ? (
                                <>
                                    {/* Precio original en una línea separada, más discreto pero visible */}
                                    <span className="text-muted text-decoration-line-through d-block mb-1">
                                        Precio anterior: L {precioOriginal}
                                    </span>
                                    {/* Nuevo precio, destacado y en rojo */}
                                    <strong>Precio: L <span style={{ color: '#dc3545' }}>{precio}</span></strong> {/* Color rojo para el nuevo precio en oferta */}
                                </>
                            ) : (
                                <strong>Precio: L {precio}</strong>
                            )}
                        </p>
                    )}
                    
                    {tiempo && ( 
                        <p className="card-text">
                            <strong>Duración: {tiempo} min</strong>
                        </p>
                    )}
                    
                    {!ocultarBoton && (
                        <button
                            onClick={() => onClick({ 
                                id, 
                                nombre, 
                                descripcion, 
                                precio, 
                                imagenes, 
                                esPromocion, 
                                precioOriginal, 
                                porcentajeDescuento, 
                                ...(tiempo && { tiempo }) 
                            })}
                            className="btn btn-success"
                        >
                            {textoBoton}
                        </button>
                    )}
                </div>
            </div>
        </div>
    );
};
export default CardCatalogo;
