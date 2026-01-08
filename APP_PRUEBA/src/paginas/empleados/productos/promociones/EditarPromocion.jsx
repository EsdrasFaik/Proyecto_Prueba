import moment from "moment";
import "moment/locale/es";
import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";

import {
    mostraAlertaError,
    mostraAlertaOk,
    mostraAlertaWarning,
} from "../../../../componentes/alerts/sweetAlert";
import { AxiosPrivado } from "../../../../componentes/axios/Axios";
import Card from "../../../../componentes/contenedores/Card";
import Page from "../../../../componentes/plantilla/Page";
import ModalButtonLess from "../../../../componentes/modal/ModalButtonLess";

import {
    PromocionesEditar,
    PromocionesObtener,
    PromocionesListar,
    ProductosListarNoPromocion,
    ImagenProducto,
    ProductosEditar,
    ProductosObtener
} from "../../../../configuracion/apiUrls";

import { useContextUsuario } from "../../../../contexto/usuario/UsuarioContext";
import { useContextEmpleado } from "../../../../contexto/empleado/EmpleadoContext";

moment.locale("es");

const EditarPromocion = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const { token } = useContextUsuario();
    const { ActualizarLista, setListaPromociones } = useContextEmpleado();

    const [loading, setLoading] = useState(true);
    const [formulario, setFormulario] = useState({
        nombre: "",
        descripcion: "",
        tipo: "Descuento",
        fecha_inicio: null,
        fecha_fin: null,
        hora_inicio: "",
        hora_fin: "",
        max_usos: "",
        max_usos_por_cliente: "",
        estado: "Activa",
        productosPromocion: [],
    });

    const [diasSeleccionados, setDiasSeleccionados] = useState({});
    const [descuentoGlobal, setDescuentoGlobal] = useState("");

    const [errorNombre, setErrorNombre] = useState(false);
    const [errorDescripcion, setErrorDescripcion] = useState(false);
    const [errorFechaFin, setErrorFechaFin] = useState(false);
    const [errorHoraFin, setErrorHoraFin] = useState(false);
    const [errorMaxUsos, setErrorMaxUsos] = useState(false);
    const [errorMaxUsosCliente, setErrorMaxUsosCliente] = useState(false);
    const [modalSeleccionarProductoOpen, setModalSeleccionarProductoOpen] = useState(false);
    const [productosDisponibles, setProductosDisponibles] = useState([]);
    const [loadingProductos, setLoadingProductos] = useState(false);
    const [productoSearchTerm, setProductoSearchTerm] = useState("");

    const pageDatos = {
        titulo: {
            titulo: "Editar promoción",
            url: "/app/admin/promociones",
            tituloUrl: "Promociones",
            nombreUrl: "promocioneditar",
        },
    };

    useEffect(() => {
        const fetchPromocion = async () => {
            try {
                const response = await AxiosPrivado.get(`${PromocionesObtener}${id}`, {
                    headers: { Authorization: `Bearer ${token}` },
                });
                const promo = response.data;

                const productosPromo = promo.ProductoPromocions?.map(pp => ({
                    productoId: pp.productoId,
                    nombre: pp.Producto?.nombre || 'Producto no encontrado',
                    precio: parseFloat(pp.Producto?.precio) || 0,
                    cantidad: pp.cantidad,
                    imagen: pp.Producto?.ImagenProductos?.[0]?.imagen
                        ? ImagenProducto + pp.Producto.ImagenProductos[0].imagen
                        : "/productos.jpg",
                    porcentajeDescuento: pp.porcentajeDescuento,
                    precioPromocional: pp.precioPromocional,
                })) || [];

                setFormulario({
                    nombre: promo.nombre || "",
                    descripcion: promo.descripcion || "",
                    tipo: promo.tipo || "Descuento",
                    fecha_inicio: promo.fecha_inicio ? new Date(promo.fecha_inicio) : null,
                    fecha_fin: promo.fecha_fin ? new Date(promo.fecha_fin) : null,
                    hora_inicio: promo.hora_inicio ? moment(promo.hora_inicio, 'HH:mm:ss').format('HH:mm') : "",
                    hora_fin: promo.hora_fin ? moment(promo.hora_fin, 'HH:mm:ss').format('HH:mm') : "",
                    max_usos: promo.max_usos || "",
                    max_usos_por_cliente: promo.max_usos_por_cliente || "",
                    estado: promo.estado || "Activa",
                    productosPromocion: productosPromo,
                });

                if (productosPromo.length > 0) {
                    setDescuentoGlobal(productosPromo[0].porcentajeDescuento || "");
                }

                const diasApi = (promo.dias || "").split(',');
                const diasState = { Lunes: false, Martes: false, Miercoles: false, Jueves: false, Viernes: false, Sabado: false, Domingo: false };
                diasApi.forEach(dia => {
                    if (diasState.hasOwnProperty(dia)) {
                        diasState[dia] = true;
                    }
                });
                setDiasSeleccionados(diasState);

            } catch (error) {
                console.error("Error al cargar la promoción:", error);
                mostraAlertaError("No se pudo cargar la promoción para editar.");
                navigate("/app/admin/productos/promociones");
            } finally {
                setLoading(false);
            }
        };

        fetchPromocion();
    }, [id, token, navigate]);

    useEffect(() => {
        const fetchProducts = async () => {
            if (!token) return;
            setLoadingProductos(true);
            try {
                const response = await AxiosPrivado.get(ProductosListarNoPromocion, { headers: { Authorization: `Bearer ${token}` } });
                setProductosDisponibles(response.data);
            } catch (error) {
                console.error("Error al cargar productos:", error);
            } finally {
                setLoadingProductos(false);
            }
        };

        if (modalSeleccionarProductoOpen) {
            fetchProducts();
        }
    }, [modalSeleccionarProductoOpen, token]);

    const manejadorFormulario = (e) => {
        const { name, value } = e.target;
        setFormulario(prev => ({ ...prev, [name]: value }));
    };

    const handleDateChange = (date, name) => {
        setFormulario(prev => ({ ...prev, [name]: date }));
    };

    const handleDiasChange = (e) => {
        const { name, checked } = e.target;
        setDiasSeleccionados(prev => ({ ...prev, [name]: checked }));
    };

    const aplicarDescuentoGlobal = (descuento) => {
        const valorDescuento = parseFloat(descuento);
        if (isNaN(valorDescuento) || valorDescuento < 0 || valorDescuento > 100) return;

        setFormulario(prev => ({
            ...prev,
            productosPromocion: prev.productosPromocion.map(p => ({
                ...p,
                porcentajeDescuento: valorDescuento,
                precioPromocional: parseFloat((p.precio * (1 - (valorDescuento / 100))).toFixed(2)),
            })),
        }));
    };

    const handleDescuentoGlobalChange = (e) => {
        setDescuentoGlobal(e.target.value);
        aplicarDescuentoGlobal(e.target.value);
    };

    const handlePrecioPromocionalChange = (index, nuevoPrecio) => {
        setFormulario(prev => {
            const productos = [...prev.productosPromocion];
            const productoOriginal = productos[index];
            const valorPrecio = parseFloat(nuevoPrecio);

            if (isNaN(valorPrecio) || valorPrecio < 0 || valorPrecio > productoOriginal.precio) {
                productos[index].precioPromocional = null;
                productos[index].porcentajeDescuento = null;
            } else {   
            productos[index].precioPromocional = valorPrecio;
                
            }
            
            return { ...prev, productosPromocion: productos };
        });
    };

    const handleEliminarProducto = (index) => {
        // Solo actualizamos el estado local, el backend manejará el cambio de estado
        setFormulario(prev => {
            const nuevosProductos = prev.productosPromocion.filter((_, i) => i !== index);
            return {
                ...prev,
                productosPromocion: nuevosProductos
            };
        });
    
        // Actualizar descuento global si quedan productos
        setDescuentoGlobal(prev => 
            formulario.productosPromocion.length > 1 
                ? formulario.productosPromocion[0]?.porcentajeDescuento || "" 
                : ""
        );
    };
    
    

    const seleccionarProducto = (producto) => {
        if (formulario.productosPromocion.some(p => p.productoId === producto.id)) {
            mostraAlertaWarning("El producto ya ha sido añadido.");
            return;
        }
    
        const nuevoProducto = {
            productoId: producto.id,
            nombre: producto.nombre,
            precio: parseFloat(producto.precio) || 0,
            cantidad: 1,
            imagen: producto.ImagenProductos?.[0]?.imagen 
                ? ImagenProducto + producto.ImagenProductos[0].imagen 
                : "/productos.jpg",
            porcentajeDescuento: formulario.tipo === 'Descuento' && descuentoGlobal
                ? parseFloat(descuentoGlobal)
                : null,
            precioPromocional: formulario.tipo === 'Descuento' && descuentoGlobal
                ? parseFloat((producto.precio * (1 - (parseFloat(descuentoGlobal) / 100))).toFixed(2))
                : null
        };
    
        setFormulario(prev => ({
            ...prev,
            productosPromocion: [...prev.productosPromocion, nuevoProducto]
        }));
    
        // Actualizar descuento global si es el primer producto
        if (formulario.productosPromocion.length === 0) {
            setDescuentoGlobal(nuevoProducto.porcentajeDescuento || "");
        }
    };

    const editarPromocion = async () => {
        if (!formulario.nombre.trim()) {
            mostraAlertaWarning("El nombre de la promoción es obligatorio.");
            setErrorNombre(true);
            return;
        }
        setErrorNombre(false);
    
        // Validar fechas
        if (formulario.fecha_inicio && formulario.fecha_fin && 
            moment(formulario.fecha_inicio).isAfter(formulario.fecha_fin)) {
            mostraAlertaError("La fecha de inicio no puede ser posterior a la fecha de fin.");
            return;
        }
    
        // Validar horas
        if (formulario.hora_inicio && formulario.hora_fin && 
            moment(formulario.hora_inicio, 'HH:mm').isAfter(moment(formulario.hora_fin, 'HH:mm'))) {
            mostraAlertaError("La hora de inicio no puede ser posterior a la hora de fin.");
            return;
        }
    
      
    
        const diasActivos = Object.keys(diasSeleccionados).filter(dia => diasSeleccionados[dia]);
        const diasParaGuardar = diasActivos.join(',');
    
        const productosPromocionPayload = formulario.productosPromocion.map(p => ({
            productoId: p.productoId,
            cantidad: p.cantidad,
            porcentajeDescuento: formulario.tipo === 'Descuento' ? p.porcentajeDescuento : null,
            precioPromocional: formulario.tipo === 'Descuento' ? p.precioPromocional : null
        }));
    
        try {
            const response = await AxiosPrivado.put(`${PromocionesEditar}${id}`, {
                ...formulario,
                dias: diasParaGuardar,
                fecha_inicio: formulario.fecha_inicio ? moment(formulario.fecha_inicio).format('YYYY-MM-DD') : null,
                fecha_fin: formulario.fecha_fin ? moment(formulario.fecha_fin).format('YYYY-MM-DD') : null,
                productosPromocion: productosPromocionPayload,
            }, {
                headers: { Authorization: `Bearer ${token}` }
            });
    
            mostraAlertaOk("Promoción actualizada exitosamente.");
            
            // Actualizar lista de promociones en el contexto
            if (typeof setListaPromociones === 'function') {
                const promocionesActualizadas = await AxiosPrivado.get(PromocionesListar, {
                    headers: { Authorization: `Bearer ${token}` }
                });
                setListaPromociones(promocionesActualizadas.data);
            }
            
            navigate("/app/admin/productos/promociones");
        } catch (error) {
            console.error("Error al actualizar la promoción:", error.response);
            const mensajeError = error.response?.data?.error || "Ocurrió un error inesperado al actualizar la promoción.";
            mostraAlertaError(mensajeError);
        }
    };

    const BotonGuardar = () => (
        <>
            <button type="button" className="btn btn-success mr-3" onClick={editarPromocion}>
                Guardar Cambios
            </button>
            <button type="button" className="btn btn-secondary" onClick={() => navigate("/app/admin/productos/promociones")}>
                Cancelar
            </button>
        </>
    );

    if (loading) {
        return (
            <Page datos={pageDatos}>
                <div className="text-center">
                    <h4>Cargando datos de la promoción...</h4>
                </div>
            </Page>
        );
    }

    return (
        <Page datos={pageDatos}>
            <Card titulo="Editar detalles de la promoción" pie={<BotonGuardar />}>
                <form onSubmit={(e) => e.preventDefault()}>
                    <div className="row">
                        <div className="col-md-4 form-group">
                            <label htmlFor="nombre">Nombre</label>
                            <input
                                type="text"
                                className={`form-control ${errorNombre ? "is-invalid" : ""}`}
                                id="nombre"
                                name="nombre"
                                value={formulario.nombre}
                                onChange={manejadorFormulario}
                            />
                            {errorNombre && <div className="invalid-feedback">El nombre es obligatorio.</div>}
                        </div>
                        <div className="col-md-4 form-group">
                            <label htmlFor="tipo">Tipo de promoción</label>
                            <select
                                className="form-control"
                                id="tipo"
                                name="tipo"
                                value={formulario.tipo}
                                onChange={manejadorFormulario}
                            >
                                <option value="Descuento">Descuento</option>
                                <option value="Combo">Combo</option>
                            </select>
                        </div>
                        {formulario.tipo === 'Descuento' && (
                            <div className="col-md-4 form-group">
                                <label htmlFor="descuentoGlobal">Descuento global (%)</label>
                                <input
                                    type="number"
                                    className="form-control"
                                    id="descuentoGlobal"
                                    name="descuentoGlobal"
                                    value={descuentoGlobal}
                                    onChange={handleDescuentoGlobalChange}
                                    placeholder="Ej: 15"
                                    min="0"
                                    max="100"
                                    step="1"
                                />
                            </div>
                        )}
                    </div>
                    <div className="form-group">
                        <label htmlFor="descripcion">Descripción </label>
                        <textarea
                            className={`form-control ${errorDescripcion ? "is-invalid" : ""}`}
                            id="descripcion"
                            name="descripcion"
                            rows="2"
                            value={formulario.descripcion}
                            onChange={manejadorFormulario}
                        ></textarea>
                    </div>

                    {/* Días de la semana */}
                    <div className="form-group mt-3">
                        <label>Días de aplicación</label>
                        <div className="d-flex flex-wrap justify-content-between p-2" style={{ border: '1px solid #ced4da', borderRadius: '.25rem', }}>
                            {Object.keys(diasSeleccionados).map(dia => (
                                <div className="custom-control custom-checkbox" key={dia}>
                                    <input
                                        type="checkbox"
                                        className="custom-control-input"
                                        id={`dia-${dia}`}
                                        name={dia}
                                        checked={diasSeleccionados[dia]}
                                        onChange={handleDiasChange}
                                    />
                                    <label className="custom-control-label" htmlFor={`dia-${dia}`}>{dia}</label>
                                </div>
                            ))}
                        </div>
                    </div>
                    
                    {/* Fechas y Horas */}
                    <div className="row">
                        <div className="col-md-3 form-group">
                            <label>Fecha de inicio</label>
                            <DatePicker
                                selected={formulario.fecha_inicio}
                                onChange={(date) => handleDateChange(date, "fecha_inicio")}
                                className="form-control mx-1"
                                dateFormat="yyyy-MM-dd"
                                placeholderText="Seleccionar Fecha"
                                isClearable
                                popperClassName="zindex-tooltip"
                                popperModifiers={{
                                    preventOverflow: {
                                        enabled: true,
                                        escapeWithReference: false,
                                        boundariesElement: 'viewport',
                                    },
                                }}
                            />
                        </div>
                        <div className="col-md-3 form-group">
                            <label>Fecha de fin</label>
                            <DatePicker
                                selected={formulario.fecha_fin}
                                onChange={(date) => handleDateChange(date, "fecha_fin")}
                                className={`form-control mx-1 ${errorFechaFin ? "is-invalid" : ""}`}
                                dateFormat="yyyy-MM-dd"
                                placeholderText="Seleccionar Fecha"
                                isClearable
                                popperClassName="zindex-tooltip"
                                popperModifiers={{
                                    preventOverflow: {
                                        enabled: true,
                                        escapeWithReference: false,
                                        boundariesElement: 'viewport',
                                    },
                                }}
                            />
                        </div>
                        <div className="col-md-3 form-group">
                            <label>Hora de inicio</label>
                            <input type="time" name="hora_inicio" className="form-control" value={formulario.hora_inicio} onChange={manejadorFormulario} />
                        </div>
                        <div className="col-md-3 form-group">
                            <label>Hora de fin</label>
                            <input type="time" name="hora_fin" className={`form-control ${errorHoraFin ? "is-invalid" : ""}`} value={formulario.hora_fin} onChange={manejadorFormulario} />
                        </div>
                    </div>

                    <div className="row mt-3">
                        <div className="col-md-4 form-group">
                            <label htmlFor="max_usos">Máx. usos totales</label>
                            <input
                                type="number"
                                className="form-control"
                                id="max_usos"
                                name="max_usos"
                                value={formulario.max_usos}
                                onChange={manejadorFormulario}
                                placeholder="Opcional (Sin límite)"
                                min="1"
                            />
                        </div>
                        <div className="col-md-4 form-group">
                            <label htmlFor="max_usos_por_cliente">Máx. usos por cliente</label>
                            <input
                                type="number"
                                className="form-control"
                                id="max_usos_por_cliente"
                                name="max_usos_por_cliente"
                                value={formulario.max_usos_por_cliente}
                                onChange={manejadorFormulario}
                                placeholder="Opcional (Sin límite)"
                                min="1"
                            />
                        </div>
                        <div className="col-md-4 form-group">
                            <label htmlFor="estado">Estado</label>
                            <select className="form-control" name="estado" value={formulario.estado} onChange={manejadorFormulario}>
                                <option value="Activa">Activa</option>
                                <option value="Inactiva">Inactiva</option>
                            </select>
                        </div>
                    </div>
                </form>

                <hr />
                <div className="d-flex justify-content-between align-items-center mb-3">
                    <h5>Productos en la promoción</h5>
                    <button className="btn btn-info" onClick={() => setModalSeleccionarProductoOpen(true)}>
                        <i className="fas fa-plus mr-2"></i> Añadir producto
                    </button>
                </div>

                <div className="table-responsive">
                    <table className="table table-bordered table-striped table-hover shadow-sm">
                        <thead className="bg-dark text-white text-center">
                            <tr>
                                <th>Imagen</th>
                                <th>Nombre</th>
                                <th>Precio original</th>
                                {formulario.tipo === 'Descuento' && <th>Descuento (%)</th>}
                                {formulario.tipo === 'Descuento' && <th>Precio promocional</th>}
                                <th>Acción</th>
                            </tr>
                        </thead>
                        <tbody>
                            {formulario.productosPromocion.length === 0 ? (
                                <tr>
                                    <td colSpan={formulario.tipo === 'Descuento' ? 6 : 4} className="text-center text-muted">Añada productos a la promoción.</td>
                                </tr>
                            ) : (
                                formulario.productosPromocion.map((p, index) => (
                                    <tr key={p.productoId} style={{ verticalAlign: 'middle' }}>
                                        <td className="text-center"><img src={p.imagen} alt={p.nombre} style={{ width: "50px", height: "50px", objectFit: "cover" }} /></td>
                                        <td className="text-center">{p.nombre}</td>
                                        <td className="text-center">L. {p.precio.toFixed(2)}</td>
                                        {formulario.tipo === 'Descuento' && (
                                            <td className="text-center">
                                                <input type="number" className="form-control form-control-sm mx-auto" value={p.porcentajeDescuento || ""} style={{ width: '80px' }} readOnly />
                                            </td>
                                        )}
                                        {formulario.tipo === 'Descuento' && (
                                            <td className="text-center">
                                                <input type="number" className="form-control form-control-sm mx-auto" value={p.precioPromocional !== null ? p.precioPromocional : ""} onChange={(e) => handlePrecioPromocionalChange(index, e.target.value)} style={{ width: '100px' }} step="1" />
                                            </td>
                                        )}
                                        <td className="text-center"><button className="btn btn-danger btn-sm" onClick={() => handleEliminarProducto(index)}><i className="fas fa-trash"></i></button></td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </Card>

            <ModalButtonLess
    titulo="Seleccionar productos"
    modalIsOpen={modalSeleccionarProductoOpen}
    setModalIsOpen={setModalSeleccionarProductoOpen}
    size="lg"
>
    <input 
        type="text" 
        className="form-control mb-3" 
        placeholder="Buscar por nombre o código..." 
        value={productoSearchTerm} 
        onChange={(e) => setProductoSearchTerm(e.target.value)} 
    />
    <div className="table-responsive" style={{ maxHeight: "400px", overflowY: "auto" }}>
        <table className="table table-hover">
            <thead className="bg-dark text-white sticky-top">
                <tr>
                    <th className="text-center">Imagen</th>
                    <th className="text-center">Producto</th>
                    <th className="text-center">Código</th>
                    <th className="text-center">Precio</th>
                    <th className="text-center">Acción</th>
                </tr>
            </thead>
            <tbody>
                {loadingProductos ? (
                    <tr>
                        <td colSpan="5" className="text-center align-middle">Cargando...</td>
                    </tr>
                ) : (
                    productosDisponibles
                        .filter(p => !formulario.productosPromocion.some(fp => fp.productoId === p.id))
                        .filter(p => p.nombre.toLowerCase().includes(productoSearchTerm.toLowerCase()) || 
                            (p.codigo && p.codigo.toLowerCase().includes(productoSearchTerm.toLowerCase())))
                        .map(p => (
                            <tr 
                                key={p.id} 
                                onClick={() => seleccionarProducto(p)}
                                style={{ cursor: 'pointer', verticalAlign: 'middle' }}
                                className="hover-row"
                            >
                                <td className="text-center align-middle">
                                    <img 
                                        src={p.ImagenProductos?.[0]?.imagen ? ImagenProducto + p.ImagenProductos[0].imagen : "/productos.jpg"} 
                                        alt={p.nombre} 
                                        style={{ width: "40px", height: "40px", objectFit: "cover" }} 
                                    />
                                </td>
                                <td className="align-middle">{p.nombre}</td>
                                <td className="align-middle">{p.codigo}</td>
                                <td className="text-right align-middle">L. {parseFloat(p.precio).toFixed(2)}</td>
                                <td className="text-center align-middle">
                                    <button 
                                        className="btn btn-success btn-sm" 
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            seleccionarProducto(p);
                                        }}
                                    >
                                        <i className="fas fa-plus"></i>
                                    </button>
                                </td>
                            </tr>
                        ))
                )}
            </tbody>
        </table>
    </div>
</ModalButtonLess>
        </Page>
    );
};

export default EditarPromocion;
