import { useEffect, useState, useMemo } from "react";
import Barcode from "react-barcode";

import {
    mostraAlertaError,
    mostraAlertaOk,
    mostraAlertaWarning,
} from "../../../componentes/alerts/sweetAlert";
import { AxiosImagen, AxiosPrivado } from "../../../componentes/axios/Axios";
import Dropzone from "../../../componentes/imagenes/Dropzone";
import ModalBootstrap from "../../../componentes/modal/ModalBootstrap";
import ModalButtonLess from "../../../componentes/modal/ModalButtonLess";

import {
    ImagenProducto,
    ProductosEditar,
    ProductosGuardar,
    ProductosListar,
    ProductosTiposListar,
} from "../../../configuracion/apiUrls";
import {
    regexCODE,
    regexDecimal,
    regexDescripcion,
    regexEntero,
    regexNombre,
} from "../../../configuracion/validaciones";

const ModalProducto = ({
    datos,
    token,
    setListaProductos,
    ActualizarLista,
}) => {
    const [modalIsOpen, setModalIsOpen] = useState(false);

    const [modalSeleccionarProductoOpen, setModalSeleccionarProductoOpen] = useState(false);
    const [modalPurpose, setModalPurpose] = useState(null);

    const [esNuevaPresentacion, setEsNuevaPresentacion] = useState(false);

    const [formularioProducto, setFormularioProducto] = useState({
        id: null,
        nombre: "",
        codigo: "000000000000",
        descripcion: "",
        precio: "",
        costo: "",
        existencia: "",
        puntoReorden: 1,
        impuesto: "Exento",
        productoTipoId: null,
        tipo: "General",
        tipoUnidad: "Unidad",
        promocion: "Inactivo",
        estado: "Activo",
        idprincipal: null,
        nombreProductoPrincipal: "",
        cantidadprincipal: null,
        comboComponentes: [],
    });

    const [nuevasImagenes, setNuevasImagenes] = useState([]);
    const [imagenesEliminadas, setImagenesEliminadas] = useState([]);
    const [imagenesPrevias, setImagenesPrevias] = useState([]);

    const [errorNombre, setErrorNombre] = useState(false);
    const [errorCodigo, setErrorCodigo] = useState(false);
    const [errorDescripcion, setErrorDescripcion] = useState(false);
    const [errorPrecio, setErrorPrecio] = useState(false);
    const [errorCosto, setErrorCosto] = useState(false);
    const [errorExistencia, setErrorExistencia] = useState(false);
    const [errorReorden, setErrorReorden] = useState(false);
    const [errorProductoTipoId, setErrorProductoTipoId] = useState(false);
    const [errorTipo, setErrorTipo] = useState(false);
    const [errorTipoUnidad, setErrorTipoUnidad] = useState(false);
    const [errorIdPrincipal, setErrorIdPrincipal] = useState(false);
    const [errorCantidadPrincipal, setErrorCantidadPrincipal] = useState(false);
    const [errorComboComponentes, setErrorComboComponentes] = useState(false);

    const [tiposCategoria, setTiposCategoria] = useState([]);
    const [productosParaSeleccion, setProductosParaSeleccion] = useState([]);
    const [loadingProductosParaSeleccion, setLoadingProductosParaSeleccion] = useState(false);
    const [errorProductosParaSeleccion, setErrorProductosParaSeleccion] = useState(null);
    const [productoSearchTerm, setProductoSearchTerm] = useState("");

    const impuestosOptions = useMemo(() => [
        { value: "Exento", label: "Exento" },
        { value: "15%", label: "15%" },
        { value: "18%", label: "18%" },
    ], []);

    const tiposProductoGeneralOptions = useMemo(() => [
        { value: "General", label: "General" },
        { value: "Elaborado", label: "Elaborado" },
        { value: "Combo", label: "Combo" },
        { value: "Servicio", label: "Servicio" },
    ], []);

    const tiposUnidadOptions = useMemo(() => [
        { value: "Unidad", label: "Unidad" },
        { value: "Litro", label: "Litro" },
        { value: "Kilogramo", label: "Kilogramo" },
        { value: "Galón", label: "Galón" },
    ], []);

    useEffect(() => {
        const fetchTiposProducto = async () => {
            try {
                AxiosPrivado.defaults.headers.common["Authorization"] = `Bearer ${token}`;
                const response = await AxiosPrivado.get(ProductosTiposListar);
                setTiposCategoria(response.data.map(item => ({
                    id: item.id,
                    nombre: item.Categoria
                })));
            } catch (error) {
                console.error("Error fetching tipos de producto:", error);
                mostraAlertaError("Error al cargar las categorías de productos.");
            }
        };
        if (token) {
            fetchTiposProducto();
        }
    }, [token]);


    useEffect(() => {
        if (modalIsOpen) {
            if (datos) {
                setFormularioProducto({
                    id: datos.id,
                    nombre: datos.nombre,
                    codigo: datos.codigo,
                    descripcion: datos.descripcion,
                    precio: datos.precio,
                    costo: datos.costo,
                    existencia: datos.existencia,
                    puntoReorden: datos.puntoReorden,
                    impuesto: datos.impuesto,
                    productoTipoId: datos.CategoriaId,
                    tipo: datos.tipo || "General",
                    tipoUnidad: datos.tipoUnidad || "Unidad",
                    promocion: datos.promocion,
                    estado: datos.estado,
                    idprincipal: datos.idprincipal || null,
                    nombreProductoPrincipal: datos.nombreProductoPrincipal || (datos.idprincipal ? `Producto ID: ${datos.idprincipal}` : ""),
                    comboComponentes: datos.Combos ? datos.Combos.map(c => ({
                        componenteProductoId: c.productoId2,
                        nombre: c.ProductoComponente?.nombre || `Producto Componente ${c.productoId2}`,
                        codigo: c.ProductoComponente?.codigo || `Cód: ${c.productoId2}`,
                        cantidad: c.cantidad
                    })) : [],
                });
                setImagenesPrevias(
                    datos.ImagenProductos ? datos.ImagenProductos.map(img => ({
                        id: img.id,
                        url: `${ImagenProducto}${img.imagen}`
                    })) : []
                );
                setEsNuevaPresentacion(datos.idprincipal !== null);
            } else {
                setFormularioProducto({
                    id: null,
                    nombre: "",
                    codigo: "000000000000",
                    descripcion: "",
                    precio: "",
                    costo: "",
                    existencia: "",
                    puntoReorden: 1,
                    impuesto: "Exento",
                    productoTipoId: null,
                    tipo: "General",
                    tipoUnidad: "Unidad",
                    promocion: "Inactivo",
                    estado: "Activo",
                    idprincipal: null,
                    nombreProductoPrincipal: "",
                    cantidadprincipal: null,
                    comboComponentes: [],
                });
                setImagenesPrevias([]);
                setEsNuevaPresentacion(false);
            }
            setNuevasImagenes([]);
            setImagenesEliminadas([]);
            setErrorNombre(false);
            setErrorCodigo(false);
            setErrorDescripcion(false);
            setErrorPrecio(false);
            setErrorCosto(false);
            setErrorExistencia(false);
            setErrorReorden(false);
            setErrorProductoTipoId(false);
            setErrorTipo(false);
            setErrorTipoUnidad(false);
            setErrorIdPrincipal(false);
            setErrorCantidadPrincipal(false);
            setErrorComboComponentes(false);
        }
    }, [modalIsOpen, datos]);

    useEffect(() => {
        const fetchProductosParaSeleccion = async () => {
            if (!((modalSeleccionarProductoOpen || esNuevaPresentacion) && token)) {
                setProductosParaSeleccion([]);
                return;
            }
            setLoadingProductosParaSeleccion(true);
            setErrorProductosParaSeleccion(null);
            try {
                AxiosPrivado.defaults.headers.common["Authorization"] = `Bearer ${token}`;
                const response = await AxiosPrivado.get(ProductosListar);

                const filteredProducts = response.data.filter(p => p.id !== formularioProducto.id);

                setProductosParaSeleccion(filteredProducts.map(p => ({
                    value: p.id,
                    label: `${p.nombre} (Cód: ${p.codigo}, Precio: L${parseFloat(p.precio).toFixed(2)})`,
                    original: p
                })));
            } catch (err) {
                console.error("Error loading products for selector:", err.response || err);
                setErrorProductosParaSeleccion(err);
                setProductosParaSeleccion([]);
            } finally {
                setLoadingProductosParaSeleccion(false);
            }
        };

        if ((modalSeleccionarProductoOpen || esNuevaPresentacion) && token) {
            fetchProductosParaSeleccion();
        }
    }, [modalSeleccionarProductoOpen, esNuevaPresentacion, token, formularioProducto.id]);


    useEffect(() => {
        setErrorNombre(!regexNombre.test(formularioProducto.nombre));
    }, [formularioProducto.nombre]);

    useEffect(() => {
        setErrorCodigo(!regexCODE.test(formularioProducto.codigo));
    }, [formularioProducto.codigo]);

    useEffect(() => {
        setErrorDescripcion(!regexDescripcion.test(formularioProducto.descripcion));
    }, [formularioProducto.descripcion]);

    useEffect(() => {
        setErrorPrecio(!regexDecimal.test(formularioProducto.precio) || parseFloat(formularioProducto.precio) <= 0);
    }, [formularioProducto.precio]);

    useEffect(() => {
        setErrorCosto(!regexDecimal.test(formularioProducto.costo) || parseFloat(formularioProducto.costo) < 0);
    }, [formularioProducto.costo]);

    useEffect(() => {
        setErrorExistencia(!regexEntero.test(formularioProducto.existencia) || parseInt(formularioProducto.existencia) < 0);
    }, [formularioProducto.existencia]);

    useEffect(() => {
        setErrorReorden(!regexEntero.test(formularioProducto.puntoReorden) || parseInt(formularioProducto.puntoReorden) < 0);
    }, [formularioProducto.puntoReorden]);

    useEffect(() => {
        setErrorProductoTipoId(!formularioProducto.productoTipoId);
    }, [formularioProducto.productoTipoId]);

    useEffect(() => {
        setErrorTipo(!formularioProducto.tipo);
    }, [formularioProducto.tipo]);

    useEffect(() => {
        setErrorTipoUnidad(!formularioProducto.tipoUnidad);
    }, [formularioProducto.tipoUnidad]);

    useEffect(() => {
        if (esNuevaPresentacion) {
            setErrorIdPrincipal(!formularioProducto.idprincipal);
            setErrorCantidadPrincipal(!regexEntero.test(formularioProducto.cantidadprincipal) || parseInt(formularioProducto.cantidadprincipal) <= 0);
        } else {
            setErrorIdPrincipal(false);
            setErrorCantidadPrincipal(false);
        }
    }, [esNuevaPresentacion, formularioProducto.idprincipal, formularioProducto.cantidadprincipal]);

    useEffect(() => {
        if (formularioProducto.tipo === "Combo") {
            setErrorComboComponentes(formularioProducto.comboComponentes.length === 0);
        } else {
            setErrorComboComponentes(false);
        }
    }, [formularioProducto.tipo, formularioProducto.comboComponentes]);


    const manejadorProducto = (event) => {
        const { name, value, type, checked } = event.target;
        setFormularioProducto(prev => {
            let newValue = value;
            if (type === 'checkbox') {
                newValue = checked ? "Activo" : "Inactivo";
            }

            if (name === "tipo" && newValue !== "Combo") {
                return {
                    ...prev,
                    [name]: newValue,
                    comboComponentes: []
                };
            }

            return {
                ...prev,
                [name]: newValue,
            };
        });
    };

    const handleNuevaPresentacionChange = (event) => {
        const checked = event.target.checked;
        setEsNuevaPresentacion(checked);
        if (!checked) {
            setFormularioProducto(prev => ({
                ...prev,
                idprincipal: null,
                cantidadprincipal: null,
                nombreProductoPrincipal: "",
            }));
        }
    };

    const handleProductoSeleccionadoFromModal = (producto) => {
        if (modalPurpose === 'mainProduct') {
            setFormularioProducto(prev => ({
                ...prev,
                idprincipal: producto.value,
                nombreProductoPrincipal: producto.label,
                cantidadprincipal: 1,
            }));
        } else if (modalPurpose === 'comboComponent') {
            handleAddComboComponent(producto);
        }
        setProductoSearchTerm("");
        setModalPurpose(null);
        setModalSeleccionarProductoOpen(false);
    };

    const handleAddComboComponent = (productoSeleccionado) => {
        if (formularioProducto.comboComponentes.some(c => c.componenteProductoId === productoSeleccionado.value)) {
            mostraAlertaWarning("Este producto ya ha sido añadido como componente de combo.");
            return;
        }

        const newComponent = {
            componenteProductoId: productoSeleccionado.value,
            nombre: productoSeleccionado.original.nombre,
            codigo: productoSeleccionado.original.codigo,
            cantidad: 1,
        };

        setFormularioProducto(prev => ({
            ...prev,
            comboComponentes: [...prev.comboComponentes, newComponent],
        }));
    };

    const handleUpdateComboComponentQuantity = (index, newQuantity) => {
        setFormularioProducto(prev => {
            const updatedComponents = [...prev.comboComponentes];
            updatedComponents[index] = { ...updatedComponents[index], cantidad: parseInt(newQuantity) || 1 };
            return { ...prev, comboComponentes: updatedComponents };
        });
    };

    const handleDeleteComboComponent = (index) => {
        setFormularioProducto(prev => ({
            ...prev,
            comboComponentes: prev.comboComponentes.filter((_, i) => i !== index),
        }));
    };

    const handleEliminarImagen = (idImg) => {
        setImagenesEliminadas(prev => [...prev, idImg]);
        setImagenesPrevias(prev => prev.filter(img => img.id !== idImg));
    };


    const validarFormularioCompleto = () => {
        if (errorNombre || errorDescripcion || errorPrecio || errorCosto ||
            errorExistencia || errorReorden || errorCodigo) {
            mostraAlertaError("Existen errores en los datos principales del producto. Por favor, corrígelos.");
            return false;
        }
        if (!formularioProducto.impuesto) { mostraAlertaWarning("Debe seleccionar un impuesto."); return false; }
        if (!formularioProducto.productoTipoId) { mostraAlertaWarning("Debe seleccionar una categoría."); return false; }
        if (!formularioProducto.tipo) { mostraAlertaWarning("Debe seleccionar un tipo de producto general (General, Combo, etc.)."); return false; }
        if (!formularioProducto.tipoUnidad) { mostraAlertaWarning("Debe seleccionar un tipo de unidad."); return false; }

        if (esNuevaPresentacion) {
            if (!formularioProducto.idprincipal) { mostraAlertaWarning("Debe seleccionar un producto principal para la nueva presentación."); return false; }
            if (!regexEntero.test(formularioProducto.cantidadprincipal) || parseInt(formularioProducto.cantidadprincipal) <= 0) { mostraAlertaWarning("La cantidad de la nueva presentación debe ser un número entero positivo."); return false; }
        }

        if (formularioProducto.tipo === "Combo") {
            if (formularioProducto.comboComponentes.length === 0) { mostraAlertaWarning("Los combos deben tener al menos un componente."); return false; }
            if (formularioProducto.comboComponentes.some(c => c.cantidad <= 0)) {
                mostraAlertaWarning("Todos los componentes del combo deben tener una cantidad mayor a cero.");
                return false;
            }
        }

        if (datos) {
            if (imagenesPrevias.length === 0 && nuevasImagenes.length === 0) {
                mostraAlertaWarning("El producto debe tener al menos una imagen. Agregue una nueva o restaure una eliminada.");
                return false;
            }
        } else {
            if (nuevasImagenes.length === 0) {
                mostraAlertaWarning("Debe adjuntar al menos una imagen para el nuevo producto.");
                return false;
            }
        }

        return true;
    };

    const prepararFormData = () => {
        const formData = new FormData();

        nuevasImagenes.forEach((file) => {
            formData.append("imagenes", file);
        });

        formData.append("imagenesEliminadas", JSON.stringify(imagenesEliminadas));

        formData.append("nombre", formularioProducto.nombre);
        formData.append("descripcion", formularioProducto.descripcion);
        formData.append("codigo", formularioProducto.codigo);
        formData.append("precio", formularioProducto.precio);
        formData.append("costo", formularioProducto.costo);
        formData.append("existencia", formularioProducto.existencia);
        formData.append("puntoReorden", formularioProducto.puntoReorden);
        formData.append("impuesto", formularioProducto.impuesto);
        formData.append("CategoriaId", formularioProducto.productoTipoId);
        formData.append("estado", formularioProducto.estado);
        formData.append("tipoUnidad", formularioProducto.tipoUnidad);
        formData.append("promocion", formularioProducto.promocion);
        formData.append("tipo", formularioProducto.tipo);

        if (esNuevaPresentacion && formularioProducto.idprincipal) {
            formData.append("idprincipal", formularioProducto.idprincipal);
            formData.append("cantidadprincipal", formularioProducto.cantidadprincipal || '0');
        }

        if (formularioProducto.tipo === "Combo" && formularioProducto.comboComponentes.length > 0) {
            const simplifiedComponents = formularioProducto.comboComponentes.map(c => ({
                componenteProductoId: c.componenteProductoId,
                cantidad: c.cantidad
            }));
            formData.append("comboComponentes", JSON.stringify(simplifiedComponents));
        } else {
            formData.append("comboComponentes", JSON.stringify([]));
        }

        return formData;
    };

    const guardarProducto = async () => {
        if (!validarFormularioCompleto()) return;

        try {
            const formData = prepararFormData();
            AxiosImagen.defaults.headers.common["Authorization"] = `Bearer ${token}`;
            const respuesta = await AxiosImagen.post(ProductosGuardar, formData);
            console.log("Response Save Product:", respuesta);
            mostraAlertaOk("Producto guardado correctamente");
            ActualizarLista(ProductosListar, setListaProductos);
            setModalIsOpen(false);
        } catch (er) {
            const msjError = er.response?.data?.errors?.map(e => e.msg).join(' - ')
                || er.response?.data?.error
                || er.response?.data?.msj
                || "Ocurrió un error desconocido al guardar.";
            mostraAlertaError(msjError, "Error");
            console.error("Error saving product:", er.response || er);
        }
    };

    const editarProducto = async () => {
        if (!validarFormularioCompleto()) return;

        try {
            const formData = prepararFormData();
            AxiosImagen.defaults.headers.common["Authorization"] = `Bearer ${token}`;
            const respuesta = await AxiosImagen.put(
                `${ProductosEditar}${formularioProducto.id}`,
                formData
            );
            console.log("Response Update Product:", respuesta);
            mostraAlertaOk("Producto actualizado correctamente");
            ActualizarLista(ProductosListar, setListaProductos);
            setModalIsOpen(false);
        } catch (er) {
            const msjError = er.response?.data?.errors?.map(e => e.msg).join(' - ')
                || er.response?.data?.error
                || er.response?.data?.msj
                || "Ocurrió un error desconocido al actualizar.";
            mostraAlertaError(msjError, "Error");
            console.error("Error updating product:", er.response || er);
        }
    };

    const renderModalFooterButtons = () => {
        if (datos) {
            return (
                <button
                    type="button"
                    className="btn btn-warning"
                    onClick={editarProducto}
                >
                    Editar <i className="fas fa-edit ml-3" />
                </button>
            );
        } else {
            return (
                <button
                    type="button"
                    className="btn btn-success"
                    onClick={guardarProducto}
                >
                    Guardar
                </button>
            );
        }
    };

    return (
        <ModalBootstrap
            titulo={datos ? "Editar Producto" : "Nuevo Producto"}
            nombreBoton={datos ? "" : "Nuevo Producto"}
            estiloBoton={datos ? "btn btn-warning" : "btn btn-info"}
            iconBoton={datos ? "fas fa-edit" : "fas fa-plus"}
            pie={renderModalFooterButtons()}
            modalIsOpen={modalIsOpen}
            setModalIsOpen={setModalIsOpen}
            size={"lg"}
        >
            <form onSubmit={(e) => e.preventDefault()}>
                <div className="row">
                    <div className="col-md-6 col-sm-12">
                        <label htmlFor="codigo">Código</label>
                        <div className="form-group">
                            <input
                                type="text"
                                className={`form-control ${errorCodigo ? "is-invalid" : ""}`}
                                id="codigo"
                                placeholder="Ingrese el código de barra"
                                name="codigo"
                                value={formularioProducto.codigo}
                                onChange={manejadorProducto}
                            />
                            {errorCodigo && (
                                <div className="invalid-feedback">
                                    El código puede usar números y letras.
                                </div>
                            )}
                        </div>
                    </div>
                    <div className="col-md-6 col-sm-12 d-flex align-items-center justify-content-center">
                        <div className="form-group mb-0">
                            {!errorCodigo && formularioProducto.codigo && (
                                <Barcode
                                    value={formularioProducto.codigo}
                                    format="CODE128"
                                    height={50}
                                    displayValue={true}
                                />
                            )}
                            {errorCodigo && formularioProducto.codigo && (
                                <p className="text-danger mt-2">Ingrese un código válido</p>
                            )}
                        </div>
                    </div>
                </div>

                <div className="row">
                    <div className="col-12">
                        <div className="form-group">
                            <label htmlFor="nombre">Nombre</label>
                            <input
                                type="text"
                                className={`form-control ${errorNombre ? "is-invalid" : ""}`}
                                id="nombre"
                                placeholder="Ingrese el nombre"
                                name="nombre"
                                value={formularioProducto.nombre}
                                onChange={manejadorProducto}
                            />
                            {errorNombre && (
                                <div className="invalid-feedback">
                                    El nombre de producto debe tener al menos 3 caracteres.
                                </div>
                            )}
                        </div>
                    </div>
                </div>

                <div className="row">
                    <div className="col-12">
                        <label htmlFor="descripcion">Descripción</label>
                        <div className="form-group">
                            <textarea
                                className={`form-control ${errorDescripcion ? "is-invalid" : ""}`}
                                id="descripcion"
                                placeholder="Descripción"
                                name="descripcion"
                                rows="3"
                                value={formularioProducto.descripcion}
                                onChange={manejadorProducto}
                            />
                            {errorDescripcion && (
                                <div className="invalid-feedback">
                                    La descripción debe tener al menos 3 caracteres.
                                </div>
                            )}
                        </div>
                    </div>
                </div>

                <div className="row">
                    <div className="col-md-6 col-sm-12">
                        <div className="form-group">
                            <label htmlFor="precio">Precio</label>
                            <input
                                type="number"
                                step="0.01"
                                className={`form-control ${errorPrecio ? "is-invalid" : ""}`}
                                id="precio"
                                placeholder="Precio"
                                name="precio"
                                value={formularioProducto.precio}
                                onChange={manejadorProducto}
                            />
                            {errorPrecio && (
                                <div className="invalid-feedback">
                                    Debe ser un número positivo.
                                </div>
                            )}
                        </div>
                    </div>
                    <div className="col-md-6 col-sm-12">
                        <div className="form-group">
                            <label htmlFor="costo">Costo</label>
                            <input
                                type="number"
                                step="0.01"
                                className={`form-control ${errorCosto ? "is-invalid" : ""}`}
                                id="costo"
                                placeholder="Costo"
                                name="costo"
                                value={formularioProducto.costo}
                                onChange={manejadorProducto}
                            />
                            {errorCosto && (
                                <div className="invalid-feedback">
                                    Debe ser un número no negativo.
                                </div>
                            )}
                        </div>
                    </div>
                </div>

                <div className="row">
                    <div className="col-md-6 col-sm-12">
                        <div className="form-group">
                            <label htmlFor="existencia">Existencia</label>
                            <input
                                type="number"
                                step="1"
                                className={`form-control ${errorExistencia ? "is-invalid" : ""}`}
                                id="existencia"
                                placeholder="Existencia"
                                name="existencia"
                                value={formularioProducto.existencia}
                                onChange={manejadorProducto}
                            />
                            {errorExistencia && (
                                <div className="invalid-feedback">
                                    Debe ser un número entero no negativo.
                                </div>
                            )}
                        </div>
                    </div>
                    <div className="col-md-6 col-sm-12">
                        <div className="form-group">
                            <label htmlFor="puntoReorden">Punto de Reorden</label>
                            <input
                                type="number"
                                step="1"
                                className={`form-control ${errorReorden ? "is-invalid" : ""}`}
                                id="puntoReorden"
                                placeholder="Punto Reorden"
                                name="puntoReorden"
                                value={formularioProducto.puntoReorden}
                                onChange={manejadorProducto}
                            />
                            {errorReorden && (
                                <div className="invalid-feedback">
                                    Debe ser un número entero no negativo.
                                </div>
                            )}
                        </div>
                    </div>
                </div>

                <div className="row">
                    <div className="col-md-6 col-sm-12">
                        <div className="form-group">
                            <label htmlFor="impuesto">Impuesto</label>
                            <select
                                className="form-control"
                                id="impuesto"
                                name="impuesto"
                                value={formularioProducto.impuesto}
                                onChange={manejadorProducto}
                            >
                                <option value="">Seleccione el impuesto</option>
                                {impuestosOptions.map((imp) => (
                                    <option key={imp.value} value={imp.value}>
                                        {imp.label}
                                    </option>
                                ))}
                            </select>
                        </div>
                    </div>
                    <div className="col-md-6 col-sm-12">
                        <div className="form-group">
                            <label htmlFor="productoTipoId">Categoría</label>
                            <select
                                className={`form-control ${errorProductoTipoId ? "is-invalid" : ""}`}
                                id="productoTipoId"
                                name="productoTipoId"
                                value={formularioProducto.productoTipoId || ""}
                                onChange={manejadorProducto}
                            >
                                <option value="">Seleccione una Categoría</option>
                                {tiposCategoria.map((tipo) => (
                                    <option key={tipo.id} value={tipo.id}>
                                        {tipo.nombre}
                                    </option>
                                ))}
                            </select>
                            {errorProductoTipoId && (
                                <div className="invalid-feedback">
                                    Debe seleccionar una categoría.
                                </div>
                            )}
                        </div>
                    </div>
                </div>

                <div className="row">
                    <div className="col-md-6 col-sm-12">
                        <div className="form-group">
                            <label htmlFor="tipo">Tipo de Producto</label>
                            <select
                                className={`form-control ${errorTipo ? "is-invalid" : ""}`}
                                id="tipo"
                                name="tipo"
                                value={formularioProducto.tipo}
                                onChange={manejadorProducto}
                            >
                                <option value="">Seleccione el tipo general</option>
                                {tiposProductoGeneralOptions.map((t) => (
                                    <option key={t.value} value={t.value}>
                                        {t.label}
                                    </option>
                                ))}
                            </select>
                            {errorTipo && (
                                <div className="invalid-feedback">
                                    Debe seleccionar un tipo de producto general.
                                </div>
                            )}
                        </div>
                    </div>
                    <div className="col-md-6 col-sm-12">
                        <div className="form-group">
                            <label htmlFor="tipoUnidad">Tipo de Unidad</label>
                            <select
                                className={`form-control ${errorTipoUnidad ? "is-invalid" : ""}`}
                                id="tipoUnidad"
                                name="tipoUnidad"
                                value={formularioProducto.tipoUnidad}
                                onChange={manejadorProducto}
                            >
                                <option value="">Seleccione el tipo de unidad</option>
                                {tiposUnidadOptions.map((tu) => (
                                    <option key={tu.value} value={tu.value}>
                                        {tu.label}
                                    </option>
                                ))}
                            </select>
                            {errorTipoUnidad && (
                                <div className="invalid-feedback">
                                    Debe seleccionar un tipo de unidad.
                                </div>
                            )}
                        </div>
                    </div>
                </div>

                {formularioProducto.tipo === "Combo" && (
                    <>
                        <h5 className="mt-4 mb-3">Componentes del Combo</h5>
                        <hr />
                        <div className="d-flex justify-content-end mb-3">
                            <button
                                type="button"
                                className="btn btn-info"
                                onClick={() => { setModalPurpose('comboComponent'); setModalSeleccionarProductoOpen(true); }}
                            >
                                <i className="fas fa-plus me-2"></i> Añadir Componente
                            </button>
                        </div>
                        {errorComboComponentes && (
                            <div className="text-danger mb-3">Un combo debe tener al menos un componente.</div>
                        )}
                        <div className="table-responsive">
                            <table className="table table-bordered table-striped table-hover shadow-sm">
                                <thead className="bg-dark text-white">
                                    <tr>
                                        <th>Nombre</th>
                                        <th>Código</th>
                                        <th>Cantidad</th>
                                        <th>Acción</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {formularioProducto.comboComponentes.length > 0 ? (
                                        formularioProducto.comboComponentes.map((componente, index) => (
                                            <tr key={componente.componenteProductoId || `new-combo-item-${index}`}>
                                                <td>{componente.nombre}</td>
                                                <td>{componente.codigo}</td>
                                                <td>
                                                    <input
                                                        type="number"
                                                        className="form-control form-control-sm text-center"
                                                        value={componente.cantidad}
                                                        min="1"
                                                        onChange={(e) => handleUpdateComboComponentQuantity(index, e.target.value)}
                                                        style={{ width: '70px' }}
                                                    />
                                                </td>
                                                <td>
                                                    <button
                                                        type="button"
                                                        className="btn btn-danger btn-sm"
                                                        onClick={() => handleDeleteComboComponent(index)}
                                                    >
                                                        <i className="fas fa-trash" />
                                                    </button>
                                                </td>
                                            </tr>
                                        ))
                                    ) : (
                                        <tr>
                                            <td colSpan="4" className="text-center text-muted">No hay componentes en este combo.</td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </>
                )}

                {datos && imagenesPrevias.length > 0 && (
                    <div className="form-group mt-3">
                        <label>Imágenes Actuales</label>
                        <div className="d-flex flex-wrap gap-2">
                            {imagenesPrevias.map((img) => (
                                <div
                                    key={img.id}
                                    className="position-relative"
                                    style={{ width: "100px" }}
                                >
                                    <img
                                        src={img.url}
                                        alt="Imagen previa"
                                        className="img-thumbnail"
                                        style={{
                                            cursor: "pointer",
                                            border: "2px solid transparent",
                                            transition: "all 0.3s ease-in-out",
                                        }}
                                    />
                                    <button
                                        type="button"
                                        className="btn btn-danger btn-sm position-absolute"
                                        style={{
                                            top: "5px",
                                            right: "5px",
                                            borderRadius: "50%",
                                            width: "24px",
                                            height: "24px",
                                            display: "flex",
                                            alignItems: "center",
                                            justifyContent: "center",
                                        }}
                                        onClick={() => handleEliminarImagen(img.id)}
                                    >
                                        ✖
                                    </button>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                <div className="col-12">
                    <div className="form-group">
                        <label htmlFor="nuevasImagenes">Añadir Imágenes</label>
                        <Dropzone
                            max={5}
                            files={nuevasImagenes}
                            setFiles={setNuevasImagenes}
                        />
                    </div>
                </div>

                <div className="row mt-3">
                    <div className="col-sm-12">
                        <div className="form-group">
                            <label>Nueva Presentación</label>
                            <div className="custom-control custom-switch custom-switch-off-danger custom-switch-on-success">
                                <input
                                    type="checkbox"
                                    className="custom-control-input"
                                    id="nuevaPresentacionSwitch"
                                    name="esNuevaPresentacion"
                                    checked={esNuevaPresentacion}
                                    onChange={handleNuevaPresentacionChange}
                                />
                                <label className="custom-control-label" htmlFor="nuevaPresentacionSwitch">
                                    {esNuevaPresentacion ? "Activo" : "Inactivo"}
                                </label>
                            </div>
                        </div>
                    </div>
                </div>

                {esNuevaPresentacion && (
                    <>
                        <h5 className="mt-4 mb-3">Detalles de Nueva Presentación</h5>
                        <hr />
                        <div className="row">
                            <div className="col-md-6 col-sm-12">
                                <div className="form-group">
                                    <label>Producto Principal</label>
                                    <div className="input-group">
                                        <input
                                            type="text"
                                            className={`form-control ${errorIdPrincipal ? "is-invalid" : ""}`}
                                            value={formularioProducto.nombreProductoPrincipal || ''}
                                            placeholder="Ningún producto principal seleccionado"
                                            readOnly
                                        />
                                        <div className="input-group-append">
                                            <button
                                                className="btn btn-outline-secondary"
                                                type="button"
                                                onClick={() => { setModalPurpose('mainProduct'); setModalSeleccionarProductoOpen(true); }}
                                            >
                                                <i className="fas fa-search"></i>
                                            </button>
                                        </div>
                                        {errorIdPrincipal && (
                                            <div className="invalid-feedback" style={{ display: 'block' }}>
                                                Debe seleccionar un producto principal.
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </div>
                            <div className="col-md-6 col-sm-12">
                                <div className="form-group">
                                    <label>Cantidad en Producto Principal</label>
                                    <input
                                        type="number"
                                        step="1"
                                        className={`form-control ${errorCantidadPrincipal ? "is-invalid" : ""}`}
                                        placeholder="Cantidad"
                                        name="cantidadprincipal"
                                        value={formularioProducto.cantidadprincipal || ''}
                                        onChange={manejadorProducto}
                                    />
                                    {errorCantidadPrincipal && (
                                        <div className="invalid-feedback">
                                            Debe ser un número entero positivo.
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>
                    </>
                )}

                <div className="row">
                    <div className="col-md-6 col-sm-12">
                        <div className="form-group">
                            <label>Estado</label>
                            <div className="custom-control custom-switch custom-switch-off-danger custom-switch-on-success">
                                <input
                                    type="checkbox"
                                    className="custom-control-input"
                                    id="estadoSwitch"
                                    name="estado"
                                    checked={formularioProducto.estado === "Activo"}
                                    onChange={manejadorProducto}
                                />
                                <label className="custom-control-label" htmlFor="estadoSwitch">
                                    {formularioProducto.estado}
                                </label>
                            </div>
                        </div>
                    </div>
                    <div className="col-md-6 col-sm-12">
                        <div className="form-group">
                            <label>En Promoción</label>
                            <div className="custom-control custom-switch custom-switch-off-danger custom-switch-on-success">
                                <input
                                    type="checkbox"
                                    className="custom-control-input"
                                    id="promocionSwitch"
                                    name="promocion"
                                    checked={formularioProducto.promocion === "Activo"}
                                    onChange={manejadorProducto}
                                />
                                <label className="custom-control-label" htmlFor="promocionSwitch">
                                    {formularioProducto.promocion}
                                </label>
                            </div>
                        </div>
                    </div>
                </div>
            </form>

            {modalSeleccionarProductoOpen && (
                <ModalButtonLess
                    titulo={modalPurpose === 'mainProduct' ? "Seleccionar Producto Principal" : "Seleccionar Componente de Combo"}
                    modalIsOpen={modalSeleccionarProductoOpen}
                    setModalIsOpen={setModalSeleccionarProductoOpen}
                    size={'lg'}
                >
                    <div className="mb-3">
                        <input
                            type="text"
                            className="form-control"
                            placeholder="Buscar producto por nombre o código..."
                            value={productoSearchTerm}
                            onChange={(e) => setProductoSearchTerm(e.target.value)}
                        />
                    </div>
                    {loadingProductosParaSeleccion ? (
                        <div className="text-center my-3">Cargando productos...</div>
                    ) : errorProductosParaSeleccion ? (
                        <div className="text-danger text-center my-3">Error al cargar productos: {errorProductosParaSeleccion.message || "Desconocido"}</div>
                    ) : (
                        <div className="table-responsive" style={{ maxHeight: "400px", overflowY: "auto" }}>
                            <table className="table table-bordered table-striped table-hover shadow-sm">
                                <thead className="bg-dark text-white sticky-top">
                                    <tr>
                                        <th>Nombre</th>
                                        <th>Código</th>
                                        <th>Precio (L)</th>
                                        <th>Acción</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {productosParaSeleccion.filter(p =>
                                        p.label.toLowerCase().includes(productoSearchTerm.toLowerCase()) ||
                                        p.original.codigo.toLowerCase().includes(productoSearchTerm.toLowerCase())
                                    ).length > 0 ? (
                                        productosParaSeleccion.filter(p =>
                                            p.label.toLowerCase().includes(productoSearchTerm.toLowerCase()) ||
                                            p.original.codigo.toLowerCase().includes(productoSearchTerm.toLowerCase())
                                        ).map((producto) => (
                                            <tr key={producto.value}>
                                                <td>{producto.label}</td>
                                                <td>{producto.original.codigo}</td>
                                                <td>L{parseFloat(producto.original.precio).toFixed(2)}</td>
                                                <td className="text-center align-middle">
                                                    <button
                                                        type="button"
                                                        className="btn btn-success btn-sm"
                                                        onClick={() => handleProductoSeleccionadoFromModal(producto)}
                                                    >
                                                        <i className="fas fa-plus" />
                                                    </button>
                                                </td>
                                            </tr>
                                        ))
                                    ) : (
                                        <tr>
                                            <td colSpan="4" className="text-center text-muted">No se encontraron productos disponibles.</td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    )}
                </ModalButtonLess>
            )}
        </ModalBootstrap>
    );
};

export default ModalProducto;
