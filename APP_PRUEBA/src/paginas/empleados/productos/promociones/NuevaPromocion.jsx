import moment from "moment";
import "moment/locale/es";
import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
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
    PromocionesGuardar,
    PromocionesListar,
    ProductosListarNoPromocion,
    ImagenProducto,

} from "../../../../configuracion/apiUrls";

import { useContextUsuario } from "../../../../contexto/usuario/UsuarioContext";
import { useContextEmpleado } from "../../../../contexto/empleado/EmpleadoContext";

moment.locale("es");

const NuevaPromocion = () => {
    const navigate = useNavigate();
    const { token } = useContextUsuario();
    const { ActualizarLista, setListaPromociones } = useContextEmpleado();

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

    const [diasSeleccionados, setDiasSeleccionados] = useState({
        Lunes: true, Martes: true, Miercoles: true, Jueves: true,
        Viernes: true, Sabado: true, Domingo: true,
    });

    const [descuentoGlobal, setDescuentoGlobal] = useState("");

    const [errorNombre, setErrorNombre] = useState(false);
    const [errorDescripcion, setErrorDescripcion] = useState(false);
    const [errorFechaFin, setErrorFechaFin] = useState(false);
    const [errorHoraFin, setErrorHoraFin] = useState(false);

    const [modalSeleccionarProductoOpen, setModalSeleccionarProductoOpen] = useState(false);
    const [productosDisponibles, setProductosDisponibles] = useState([]);
    const [loadingProductos, setLoadingProductos] = useState(false);
    const [productoSearchTerm, setProductoSearchTerm] = useState("");

    const pageDatos = {
        titulo: {
            titulo: "Nueva promoción",
            url: "/app/admin/promociones",
            tituloUrl: "Promociones",
            nombreUrl: "nueva",
        },
    };

    useEffect(() => {
        const fetchProducts = async () => {
            if (!token) return;
            setLoadingProductos(true);
            try {
                const response = await AxiosPrivado.get(ProductosListarNoPromocion, {
                    headers: { Authorization: `Bearer ${token}` },
                });
                setProductosDisponibles(response.data);
            } catch (error) {
                console.error("Error al cargar productos:", error);
                mostraAlertaError("No se pudieron cargar los productos para la selección.");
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
        const nuevosProductos = formulario.productosPromocion.filter((_, i) => i !== index);
        setFormulario(prev => ({
            ...prev,
            productosPromocion: nuevosProductos,
        }));
        if (nuevosProductos.length > 0) {
            setDescuentoGlobal(nuevosProductos[0].porcentajeDescuento || "");
        } else {
            setDescuentoGlobal("");
        }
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
            imagen: producto.ImagenProductos?.[0]?.imagen ?
                ImagenProducto + producto.ImagenProductos[0].imagen : "/productos.jpg",
            porcentajeDescuento: null,
            precioPromocional: null,
        };

        const valorDescuentoGlobal = parseFloat(descuentoGlobal);
        if (formulario.tipo === 'Descuento' && !isNaN(valorDescuentoGlobal) && valorDescuentoGlobal > 0) {
            nuevoProducto.porcentajeDescuento = valorDescuentoGlobal;
            nuevoProducto.precioPromocional = parseFloat(
                (nuevoProducto.precio * (1 - (valorDescuentoGlobal / 100))).toFixed(2)
            );
        }

        setFormulario(prev => ({
            ...prev,
            productosPromocion: [...prev.productosPromocion, nuevoProducto]
        }));

        if (formulario.productosPromocion.length === 0) {
            setDescuentoGlobal(nuevoProducto.porcentajeDescuento || "");
        }
    };

    const guardarPromocion = async () => {
        if (!formulario.nombre.trim()) {
            mostraAlertaWarning("El nombre de la promoción es obligatorio.");
            setErrorNombre(true);
            return;
        }
        setErrorNombre(false);
    
        
    
        const diasActivos = Object.keys(diasSeleccionados).filter(dia => diasSeleccionados[dia]);
        const diasParaGuardar = diasActivos.join(',');
        
        // Preparar payload con información adicional para el backend
        const payload = {
            ...formulario,
            dias: diasParaGuardar,
            fecha_inicio: formulario.fecha_inicio ? 
                moment(formulario.fecha_inicio).format('YYYY-MM-DD') : null,
            fecha_fin: formulario.fecha_fin ? 
                moment(formulario.fecha_fin).format('YYYY-MM-DD') : null,
            productosPromocion: formulario.productosPromocion.map(p => ({
                productoId: p.productoId,
                cantidad: p.cantidad,
                porcentajeDescuento: p.porcentajeDescuento,
                precioPromocional: p.precioPromocional
            })),
            // Indicar al backend que debe actualizar los estados de los productos
            actualizarEstadosProductos: true
        };
        
        try {
            await AxiosPrivado.post(PromocionesGuardar, payload, {
                headers: { Authorization: `Bearer ${token}` }
            });
            
            mostraAlertaOk("Promoción creada exitosamente.");
            
            // Actualizar lista de promociones en el contexto
            if (typeof setListaPromociones === 'function') {
                const response = await AxiosPrivado.get(PromocionesListar, {
                    headers: { Authorization: `Bearer ${token}` }
                });
                setListaPromociones(response.data);
            }
            
            navigate("/app/admin/productos/promociones");
        } catch (error) {
            console.error("Error al guardar la promoción:", error.response);
            const mensajeError = error.response?.data?.error || 
                "Ocurrió un error inesperado al crear la promoción.";
            mostraAlertaError(mensajeError);
        }
    };

    const BotonGuardar = () => (
        <>
            <button type="button" className="btn btn-success mr-3" onClick={guardarPromocion}>
                Guardar
            </button>
            <button type="button" className="btn btn-secondary" onClick={() => navigate("/app/admin/productos/promociones")}>
                Cancelar
            </button>
        </>
    );

    return (
        <Page datos={pageDatos}>
            <Card titulo="Detalles de la Promoción" pie={<BotonGuardar />}>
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
                        <label htmlFor="descripcion">Descripción</label>
                        <textarea
                            className={`form-control ${errorDescripcion ? "is-invalid" : ""}`}
                            id="descripcion"
                            name="descripcion"
                            rows="2"
                            value={formulario.descripcion}
                            onChange={manejadorFormulario}
                        ></textarea>
                    </div>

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

                    <div className="row">
                        <div className="col-md-3 form-group">
                            <label htmlFor="fecha_inicio">Fecha de inicio</label>
                            <DatePicker
                                id="fecha_inicio"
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
                            <label htmlFor="fecha_fin">Fecha de fin</label>
                            <DatePicker
                                id="fecha_fin"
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
                            <label htmlFor="hora_inicio">Hora de inicio</label>
                            <input id="hora_inicio" type="time" name="hora_inicio" className="form-control" value={formulario.hora_inicio} onChange={manejadorFormulario} />
                        </div>
                        <div className="col-md-3 form-group">
                            <label htmlFor="hora_fin">Hora de fin</label>
                            <input id="hora_fin" type="time" name="hora_fin" className={`form-control ${errorHoraFin ? "is-invalid" : ""}`} value={formulario.hora_fin} onChange={manejadorFormulario} />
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
                            <select id="estado" className="form-control" name="estado" value={formulario.estado} onChange={manejadorFormulario}>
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

export default NuevaPromocion;