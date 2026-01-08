import React, { useEffect, useState, useMemo, useRef } from "react";
import { useParams, useNavigate } from "react-router-dom";
import Barcode from "react-barcode";
import moment from "moment";
import "moment/locale/es";

// Importaciones de componentes y utilidades
import { mostraAlertaError, mostraAlertaOk, mostraAlertaWarning } from "../../../../componentes/alerts/sweetAlert";
import { AxiosImagen, AxiosPrivado } from "../../../../componentes/axios/Axios";
import Card from "../../../../componentes/contenedores/Card";
import Dropzone from "../../../../componentes/imagenes/Dropzone";
import Page from "../../../../componentes/plantilla/Page";
import ModalButtonLess from "../../../../componentes/modal/ModalButtonLess";

// Importaciones de API y validaciones
import { ProductosEditar, ProductosListar, ProductosObtener, PromocionesListar, PromocionesEditar, ImagenProducto } from "../../../../configuracion/apiUrls";
import { regexCODE, regexDecimal, regexDescripcion, regexEntero, regexNombre } from "../../../../configuracion/validaciones";

// Importaciones de contextos
import { useContextUsuario } from "../../../../contexto/usuario/UsuarioContext";
import { useContextEmpleado } from "../../../../contexto/empleado/EmpleadoContext";

moment.locale("es");

const EditarProducto = () => {
    const { id: productoId } = useParams();
    const navigate = useNavigate();
    const { token } = useContextUsuario();
    const { listaTiposProductos = [], ActualizarLista, setListaProductos, setListaPromociones, listaProductos } = useContextEmpleado();

    // Estado para almacenar el producto original al cargar, para comparaciones al guardar
    const originalProductRef = useRef(null);

    // Estados del componente
    const [nuevasImagenes, setNuevasImagenes] = useState([]);
    const [imagenesExistentes, setImagenesExistentes] = useState([]);
    const [imagenesAExcluirIds, setImagenesAExcluirIds] = useState([]);
    const [esNuevaPresentacion, setEsNuevaPresentacion] = useState(false);
    const [modalPurpose, setModalPurpose] = useState(null);
    const [isPercentageLocked, setIsPercentageLocked] = useState(false);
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
        tipo: "General",
        promocion: "Inactivo",
        estado: "Activo",
        visible: "Activo",
        comboComponentes: [],
        tiempoPreparacion: 0, // Nuevo campo
    });


    // Estados para la integración de promociones
    const [promocionesDisponibles, setPromocionesDisponibles] = useState([]);
    const [selectedPromocion, setSelectedPromocion] = useState(null);
    const [productoPromocionData, setProductoPromocionData] = useState({
        porcentajeDescuento: null,
        precioPromocional: null,
    });
    const [modalSeleccionarPromocionOpen, setModalSeleccionarPromocionOpen] = useState(false);
    const [promocionSearchTerm, setPromocionSearchTerm] = useState("");

    const [promotionsAreLoaded, setPromotionsAreLoaded] = useState(false);

    const [modalSeleccionarCategoriaOpen, setModalSeleccionarCategoriaOpen] = useState(false);
    const [categoriaSearchTerm, setCategoriaSearchTerm] = useState('');
    const [nombreCategoriaSeleccionada, setNombreCategoriaSeleccionada] = useState('');

    // Opciones memoizadas para optimización
    const tiposCategoriaOptions = useMemo(() =>
        listaTiposProductos ? listaTiposProductos.map((f) => ({
            value: f.id,
            label: f.Categoria,
        })) : [], [listaTiposProductos]);

    const impuestosOptions = [
        { value: "Exento", label: "Exento" },
        { value: "15%", label: "15%" },
        { value: "18%", label: "18%" },
    ];

    const tiposProductoGeneralOptions = [
        { value: "General", label: "General" },
        { value: "Elaborado", label: "Elaborado" },
        { value: "Combo", label: "Combo" },
        { value: "Servicio", label: "Servicio" },
    ];

    const pageDatos = {
        titulo: {
            titulo: "Editar Producto",
            url: "/app/admin/productos",
            tituloUrl: "productos",
            nombreUrl: "productoeditar",
        },
    };

    // Estados de error para la validación
    const [errorNombre, setErrorNombre] = useState(false);
    const [errorCodigo, setErrorCodigo] = useState(false);
    const [errorDescripcion, setErrorDescripcion] = useState(false);
    const [errorPrecio, setErrorPrecio] = useState(false);
    const [errorCosto, setErrorCosto] = useState(false);
    const [errorExistencia, setErrorExistencia] = useState(false);
    const [errorReorden, setErrorReorden] = useState(false);
    const [errorProductoTipoId, setErrorProductoTipoId] = useState(false);
    const [errorTipo, setErrorTipo] = useState(false);
    const [errorComboComponentes, setErrorComboComponentes] = useState(false);
    const [errorPromocionSeleccion, setErrorPromocionSeleccion] = useState(false);
    const [errorPorcentajeDescuento, setErrorPorcentajeDescuento] = useState(false);
    const [errorPrecioPromocional, setErrorPrecioPromocional] = useState(false);
    const [errorTiempoPreparacion, setErrorTiempoPreparacion] = useState(false); // Nuevo estado de error

    const [dropzoneKey, setDropzoneKey] = useState(Date.now());

    // Estados para el modal de selección de productos
    const [modalSeleccionarProductoOpen, setModalSeleccionarProductoOpen] = useState(false);
    const [productoSearchTerm, setProductoSearchTerm] = useState("");
    const [productosParaSeleccion, setProductosParaSeleccion] = useState([]);
    const [loadingProductosParaSeleccion, setLoadingProductosParaSeleccion] = useState(false);
    const [errorProductosParaSeleccion, setErrorProductosParaSeleccion] = useState(null);

    // Efecto para recalcular el precio promocional cuando cambia el precio base
    useEffect(() => {
        if (isPercentageLocked && productoPromocionData.porcentajeDescuento !== null) {
            const currentPrice = parseFloat(formularioProducto.precio);
            const porcentaje = productoPromocionData.porcentajeDescuento;

            if (!isNaN(currentPrice) && currentPrice > 0) {
                const precioCalculado = currentPrice * (1 - (porcentaje / 100));
                setProductoPromocionData(prev => ({
                    ...prev,
                    precioPromocional: parseFloat(precioCalculado.toFixed(2))
                }));
            }
        }
    }, [formularioProducto.precio, isPercentageLocked, productoPromocionData.porcentajeDescuento]);
    // EFECTO 1: CARGAR PROMOCIONES DISPONIBLES
    useEffect(() => {
        const fetchPromotions = async () => {
            if (!token) return;
            try {
                AxiosPrivado.defaults.headers.common["Authorization"] = `Bearer ${token}`;
                const response = await AxiosPrivado.get(PromocionesListar);
                if (Array.isArray(response.data)) {
                    setPromocionesDisponibles(response.data.map(p => ({
                        value: p.id,
                        label: `${p.nombre} (${p.tipo})`,
                        original: p
                    })));
                    setPromotionsAreLoaded(true);
                } else {
                    console.error("Formato de respuesta inesperado para promociones:", response.data);
                    setPromotionsAreLoaded(true);
                }
            } catch (err) {
                console.error("Error al cargar promociones:", err);
                setPromotionsAreLoaded(true);
            }
        };
        fetchPromotions();
    }, [token]);

    // EFECTO 2: CARGAR DATOS DEL PRODUCTO A EDITAR
    useEffect(() => {
        const fetchProducto = async () => {
            if (!productoId || !token || !promotionsAreLoaded) return;

            try {
                AxiosPrivado.defaults.headers.common["Authorization"] = `Bearer ${token}`;
                // Cambiado de ProductosListar a ProductosObtener
                const response = await AxiosPrivado.get(`${ProductosObtener}${productoId}`);
                const producto = response.data; // ProductosObtener debería devolver directamente el objeto del producto

                if (!producto) {
                    throw new Error("Producto no encontrado");
                }

                originalProductRef.current = producto;

                const comboComponentes = producto.tipo === "Combo" && producto.Combos
                    ? producto.Combos.map(componente => ({
                        componenteProductoId: componente.productoId2,
                        nombre: componente.ProductoComponente?.nombre || "",
                        codigo: componente.ProductoComponente?.codigo || "",
                        cantidad: componente.cantidad
                    }))
                    : [];

                if (producto.CategoriaProducto) {
                    setNombreCategoriaSeleccionada(producto.CategoriaProducto.Categoria);
                    setFormularioProducto(prev => ({
                        ...prev,
                        productoTipoId: producto.CategoriaProducto.id
                    }));
                }


                let promocionData = { porcentajeDescuento: null, precioPromocional: null };
                if (producto.promocion === "Activo" && producto.PromocionProducto) {
                    promocionData = {
                        porcentajeDescuento: producto.PromocionProducto.porcentajeDescuento,
                        precioPromocional: producto.PromocionProducto.precioPromocional
                    };
                }
                setProductoPromocionData(promocionData);

                setFormularioProducto({
                    id: producto.id,
                    nombre: producto.nombre || "",
                    codigo: producto.codigo || "000000000000",
                    descripcion: producto.descripcion || "",
                    precio: producto.precio !== undefined ? parseFloat(producto.precio).toFixed(2) : "",
                    costo: producto.costo !== undefined ? parseFloat(producto.costo).toFixed(2) : "",
                    existencia: producto.existencia !== undefined ? parseInt(producto.existencia, 10) : "",
                    puntoReorden: producto.puntoReorden !== undefined ? parseInt(producto.puntoReorden, 10) : 1,
                    impuesto: producto.impuesto || "Exento",
                    productoTipoId: producto.CategoriaId || null,
                    tipo: producto.tipo || "General",
                    promocion: producto.promocion === true || producto.promocion === "Activo" ? "Activo" : "Inactivo",
                    estado: producto.estado || "Activo",
                    visible: producto.visible || "Activo",
                    comboComponentes: comboComponentes,
                    tiempoPreparacion: producto.tiempoPreparacion !== undefined ? parseInt(producto.tiempoPreparacion, 10) : 0,
                });

                if (producto.ImagenProductos && Array.isArray(producto.ImagenProductos)) {
                    setImagenesExistentes(producto.ImagenProductos.map(img => ({
                        id: img.id,
                        url: img.imagen ? `${ImagenProducto}${img.imagen}` : "https://placehold.co/150x150/EEEEEE/AAAAAA?text=No+Imagen"
                    })));
                }

                // The logic to find the promotion associated with the product needs to be adjusted
                // because PromocionesListar is still used to get *all* promotions to populate the dropdown.
                // If the product comes with its associated promotion data directly,
                // you might simplify this part.
                // Assuming PromocionesListar is still necessary for the dropdown, and you want to pre-select.
                // If the product.PromocionProducto contains promoId, you can use that directly.
                // For now, I'll keep the lookup logic.
                if (producto.promocion === "Activo") {
                    const allPromotionsResponse = await AxiosPrivado.get(PromocionesListar);
                    const foundPromo = allPromotionsResponse.data.find(p =>
                        p.ProductoPromocions?.some(pp => pp.productoId === producto.id)
                    );

                    if (foundPromo) {
                        const promoOption = {
                            value: foundPromo.id,
                            label: `${foundPromo.nombre} (${foundPromo.tipo})`,
                            original: foundPromo
                        };
                        setSelectedPromocion(promoOption);

                        const productPromoData = foundPromo.ProductoPromocions.find(
                            pp => pp.productoId === producto.id
                        );
                        if (productPromoData) {
                            setProductoPromocionData({
                                porcentajeDescuento: productPromoData.porcentajeDescuento,
                                precioPromocional: productPromoData.precioPromocional
                            });
                        }
                    }
                }


            } catch (err) {
                console.error("Error al cargar producto:", err.response || err);
                mostraAlertaError("No se pudo cargar el producto", "Error");
                navigate("/app/admin/productos/editar"); // Or handle redirection more gracefully
            }
        };

        if (productoId && token && promotionsAreLoaded) {
            fetchProducto();
        }
    }, [productoId, token, navigate, promotionsAreLoaded, setNombreCategoriaSeleccionada]);

    // EFECTO PARA MANEJAR LA LÓGICA DE DESCUENTO DE PROMOCIONES
    useEffect(() => {
        if (selectedPromocion && selectedPromocion.original.tipo === 'Descuento') {
            const existingProductsInPromo = selectedPromocion.original.ProductoPromocions || [];

            // Buscar si ya existe algún producto en esta promoción con porcentaje definido
            const productWithLockedPercentage = existingProductsInPromo.find(
                p => p.porcentajeDescuento !== null && p.porcentajeDescuento !== undefined
            );

            if (productWithLockedPercentage) {
                const lockedPercentage = productWithLockedPercentage.porcentajeDescuento;
                const currentPrice = parseFloat(formularioProducto.precio);
                let calculatedPrice = null;

                if (!isNaN(currentPrice) && currentPrice > 0) {
                    calculatedPrice = currentPrice * (1 - (lockedPercentage / 100));
                }

                setProductoPromocionData({
                    porcentajeDescuento: lockedPercentage,
                    precioPromocional: calculatedPrice !== null ? parseFloat(calculatedPrice.toFixed(2)) : null,
                });
                setIsPercentageLocked(true);
            } else {
                // Si no hay porcentaje bloqueado, permitir edición
                setProductoPromocionData({
                    porcentajeDescuento: null,
                    precioPromocional: null
                });
                setIsPercentageLocked(false);
            }
        } else {
            // Resetear si no es una promoción de descuento
            setProductoPromocionData({
                porcentajeDescuento: null,
                precioPromocional: null
            });
            setIsPercentageLocked(false);
        }
    }, [selectedPromocion, formularioProducto.precio]);

    // Efecto para obtener productos para la selección
    useEffect(() => {
        const fetchProductosParaSeleccion = async () => {
            if (!(modalSeleccionarProductoOpen || esNuevaPresentacion) || !token) {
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
                console.error("Error al cargar productos para el selector:", err.response || err);
                setErrorProductosParaSeleccion(err);
                setProductosParaSeleccion([]);
            } finally {
                setLoadingProductosParaSeleccion(false);
            }
        };

        if (modalSeleccionarProductoOpen || esNuevaPresentacion) {
            fetchProductosParaSeleccion();
        }
    }, [modalSeleccionarProductoOpen, esNuevaPresentacion, token, formularioProducto.id]);

    // Efectos de validación
    useEffect(() => { setErrorNombre(!regexNombre.test(formularioProducto.nombre)); }, [formularioProducto.nombre]);
    useEffect(() => { setErrorCodigo(!regexCODE.test(formularioProducto.codigo)); }, [formularioProducto.codigo]);
    useEffect(() => { setErrorDescripcion(!regexDescripcion.test(formularioProducto.descripcion)); }, [formularioProducto.descripcion]);
    useEffect(() => { setErrorPrecio(!regexDecimal.test(formularioProducto.precio) || parseFloat(formularioProducto.precio) <= 0); }, [formularioProducto.precio]);
    useEffect(() => { setErrorCosto(!regexDecimal.test(formularioProducto.costo) || parseFloat(formularioProducto.costo) < 0); }, [formularioProducto.costo]);
    useEffect(() => { setErrorExistencia(!regexEntero.test(formularioProducto.existencia) || parseInt(formularioProducto.existencia) < 0); }, [formularioProducto.existencia]);
    useEffect(() => { setErrorReorden(!regexEntero.test(formularioProducto.puntoReorden) || parseInt(formularioProducto.puntoReorden) < 0); }, [formularioProducto.puntoReorden]);
    useEffect(() => { setErrorProductoTipoId(!formularioProducto.productoTipoId || !regexEntero.test(formularioProducto.productoTipoId)); }, [formularioProducto.productoTipoId]);
    useEffect(() => { setErrorTipo(!formularioProducto.tipo); }, [formularioProducto.tipo]);

    useEffect(() => {
        if (formularioProducto.tipo === "Elaborado") {
            setErrorTiempoPreparacion(!regexEntero.test(formularioProducto.tiempoPreparacion) || parseInt(formularioProducto.tiempoPreparacion) < 0);
        } else {
            setErrorTiempoPreparacion(false);
        }
    }, [formularioProducto.tiempoPreparacion, formularioProducto.tipo]);

    useEffect(() => {
        if (formularioProducto.tipo === "Combo") {
            setErrorComboComponentes(formularioProducto.comboComponentes.length === 0);
        } else {
            setErrorComboComponentes(false);
        }
    }, [formularioProducto.tipo, formularioProducto.comboComponentes]);

    useEffect(() => {
        if (formularioProducto.promocion === "Activo") {
            setErrorPromocionSeleccion(!selectedPromocion);
            if (selectedPromocion?.original.tipo === "Descuento") {
                const { porcentajeDescuento, precioPromocional } = productoPromocionData;
                setErrorPorcentajeDescuento(porcentajeDescuento === null && precioPromocional === null);
                setErrorPrecioPromocional(porcentajeDescuento === null && precioPromocional === null);
            } else {
                setErrorPorcentajeDescuento(false);
                setErrorPrecioPromocional(false);
            }
        } else {
            setErrorPromocionSeleccion(false);
            setErrorPorcentajeDescuento(false);
            setErrorPrecioPromocional(false);
        }
    }, [formularioProducto.promocion, selectedPromocion, productoPromocionData]);

    // Eliminar la lógica relacionada con tipoUnidad, idprincipal y cantidadprincipal
    const manejadorProducto = (event) => {
        const { name, value, type, checked } = event.target;

        setFormularioProducto(prev => {
            let newValue = type === 'checkbox' ? (checked ? "Activo" : "Inactivo") : value;

            // Lógica para manejar cambios en el campo precio
            if (name === "precio" && isPercentageLocked) {
                // Si el porcentaje está bloqueado, recalcular el precio promocional
                const precioNumerico = parseFloat(value);
                const porcentaje = productoPromocionData.porcentajeDescuento;

                if (!isNaN(precioNumerico) && precioNumerico > 0 && porcentaje !== null) {
                    const nuevoPrecioPromocional = precioNumerico * (1 - (porcentaje / 100));
                    setProductoPromocionData(prevData => ({
                        ...prevData,
                        precioPromocional: parseFloat(nuevoPrecioPromocional.toFixed(2))
                    }));
                }
            }

            // Resto de la lógica existente...
            if (type === 'checkbox') {
                if (name === "promocion" && newValue === "Activo") {
                    setModalSeleccionarPromocionOpen(true);
                } else if (name === "promocion" && newValue === "Inactivo") {
                    setSelectedPromocion(null);
                    setProductoPromocionData({ porcentajeDescuento: null, precioPromocional: null });
                    setIsPercentageLocked(false);
                }
            }

            if (name === "tipo") {
                const newState = { ...prev, [name]: newValue };
                if (newValue !== "Combo") {
                    newState.comboComponentes = [];
                }
                if (newValue !== "Elaborado" && newValue !== "Combo") {
                    newState.tiempoPreparacion = 0;
                }
                return newState;
            }

            return {
                ...prev,
                [name]: newValue,
            };
        });
    };

    const handleCategoriaSeleccionada = (categoria) => {
        setFormularioProducto(prev => ({
            ...prev,
            productoTipoId: categoria.id
        }));
        setNombreCategoriaSeleccionada(categoria.Categoria);
        setModalSeleccionarCategoriaOpen(false);
    };

    const handlePromocionSelectChange = (selectedOption) => {
        setSelectedPromocion(selectedOption);

        if (selectedOption && selectedOption.original.tipo === 'Descuento') {
            const existingProductsInPromo = selectedOption.original.ProductoPromocions || [];

            // Verificar si ya hay un porcentaje bloqueado en esta promoción
            const productWithLockedPercentage = existingProductsInPromo.find(
                p => p.porcentajeDescuento !== null && p.porcentajeDescuento !== undefined
            );

            if (productWithLockedPercentage) {
                // Bloquear el campo y calcular automáticamente
                const lockedPercentage = productWithLockedPercentage.porcentajeDescuento;
                const precioOriginal = parseFloat(formularioProducto.precio);

                if (!isNaN(precioOriginal) && precioOriginal > 0) {
                    const precioCalculado = precioOriginal * (1 - (lockedPercentage / 100));
                    setProductoPromocionData({
                        porcentajeDescuento: lockedPercentage,
                        precioPromocional: parseFloat(precioCalculado.toFixed(2))
                    });
                    setIsPercentageLocked(true);
                }
            } else {
                // Permitir edición si no hay porcentaje bloqueado
                setProductoPromocionData({
                    porcentajeDescuento: null,
                    precioPromocional: null
                });
                setIsPercentageLocked(false);
            }
        } else {
            // Resetear para otros tipos de promoción
            setProductoPromocionData({
                porcentajeDescuento: null,
                precioPromocional: null
            });
            setIsPercentageLocked(false);
        }
    };

    const handleProductoSeleccionadoFromModal = (producto) => {
        if (modalPurpose === 'comboComponent') {
            handleAddComboComponent(producto);
            setModalSeleccionarProductoOpen(false);
        }
        setProductoSearchTerm("");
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
        setProductoSearchTerm("");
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

    const handleDescuentoPorcentajeProducto = (value) => {
        if (isPercentageLocked) return; // No permitir cambios si está bloqueado

        let porcentaje = parseFloat(value);
        if (isNaN(porcentaje) || porcentaje < 0) porcentaje = null;

        setProductoPromocionData(prev => {
            const precioOriginal = parseFloat(formularioProducto.precio);
            let precioCalculado = null;

            if (porcentaje !== null && !isNaN(precioOriginal) && precioOriginal > 0) {
                precioCalculado = precioOriginal * (1 - (porcentaje / 100));
            }

            return {
                porcentajeDescuento: porcentaje,
                precioPromocional: precioCalculado !== null ? parseFloat(precioCalculado.toFixed(2)) : null,
            };
        });
    };

    const handlePrecioPromocionalProducto = (value) => {
        if (isPercentageLocked) return; // No permitir cambios si está bloqueado

        let precio = parseFloat(value);
        if (isNaN(precio) || precio < 0) precio = null;

        setProductoPromocionData(prev => {
            const precioOriginal = parseFloat(formularioProducto.precio);
            let porcentajeCalculado = null;

            if (precio !== null && !isNaN(precioOriginal) && precioOriginal > 0) {
                porcentajeCalculado = ((precioOriginal - precio) / precioOriginal) * 100;
            }

            return {
                precioPromocional: precio,
                porcentajeDescuento: porcentajeCalculado !== null ? parseFloat(porcentajeCalculado.toFixed(2)) : null,
            };
        });
    };

    const validarFormularioCompleto = () => {
        // Validación de código duplicado (CORREGIDA)
        if (formularioProducto.codigo) {
            const codigoActualNormalizado = String(formularioProducto.codigo).trim().toLowerCase();

            // Busca si OTRO producto (con un ID diferente) ya usa este código.
            const otroProductoConMismoCodigo = listaProductos.find(
                (p) => String(p.codigo).trim().toLowerCase() === codigoActualNormalizado && p.id !== formularioProducto.id
            );

            if (otroProductoConMismoCodigo) {
                mostraAlertaWarning("El código de producto '" + formularioProducto.codigo + "' ya está registrado en otro producto. Por favor, utilice uno diferente.");
                return false;
            }
        }

        // El resto de tus validaciones...
        if (errorNombre || errorDescripcion || errorPrecio || errorCosto ||
            errorExistencia || errorReorden || errorCodigo || errorProductoTipoId ||
            errorTipo ||
            errorComboComponentes || errorPromocionSeleccion || errorPorcentajeDescuento ||
            errorPrecioPromocional || errorTiempoPreparacion) { // Incluir error de tiempo de preparación
            mostraAlertaError("Existen errores en los datos del formulario. Por favor, corrígelos.");
            return false;
        }
        if (!formularioProducto.nombre.trim()) { mostraAlertaWarning("El nombre de producto es obligatorio."); return false; }
        if (!formularioProducto.impuesto) { mostraAlertaWarning("Debe seleccionar un impuesto."); return false; }
        if (!formularioProducto.tipo) { mostraAlertaWarning("Debe seleccionar un tipo de producto general (General, Combo, etc.)."); return false; }

        if (formularioProducto.tipo === "Elaborado") {
            if (!regexEntero.test(formularioProducto.tiempoPreparacion) || parseInt(formularioProducto.tiempoPreparacion) < 0) {
                mostraAlertaWarning("El tiempo de preparación debe ser un número entero no negativo.");
                return false;
            }
        }

        if (formularioProducto.tipo === "Combo") {
            if (formularioProducto.comboComponentes.length === 0) { mostraAlertaWarning("Los combos deben tener al menos un componente."); return false; }
            if (formularioProducto.comboComponentes.some(c => c.cantidad <= 0)) {
                mostraAlertaWarning("Todos los componentes del combo deben tener una cantidad mayor a cero.");
                return false;
            }
        }

     
if (nuevasImagenes.length === 0 && imagenesExistentes.length === 0) {
    mostraAlertaWarning("Debe adjuntar al menos una imagen para el producto.");
    return false;
}

        if (formularioProducto.promocion === "Activo") {
            if (!selectedPromocion) {
                mostraAlertaWarning("Debe seleccionar una promoción para asociar el producto.");
                return false;
            }
            if (selectedPromocion.original.tipo === "Descuento") {
                const { porcentajeDescuento, precioPromocional } = productoPromocionData;
                if (porcentajeDescuento === null && precioPromocional === null) {
                    mostraAlertaWarning("Para promociones de tipo 'Descuento', debe especificar un porcentaje de descuento o un precio promocional para este producto.");
                    return false;
                }
            }
        }

        return true;
    };

    const prepararFormData = () => {
        const formData = new FormData();

        if (formularioProducto.id) {
            formData.append("id", formularioProducto.id);
        }

        nuevasImagenes.forEach((file) => {
            formData.append("imagenes", file);
        });

        if (imagenesAExcluirIds.length > 0) {
            formData.append("imagenesAEliminar", JSON.stringify(imagenesAExcluirIds));
        }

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
        formData.append("visible", formularioProducto.visible);
        formData.append("promocion", formularioProducto.promocion);
        formData.append("tipo", formularioProducto.tipo);

        // Añadir tiempoPreparacion al FormData
        if (formularioProducto.tipo === "Elaborado" || formularioProducto.tipo === "Combo") {
            formData.append("tiempoPreparacion", formularioProducto.tiempoPreparacion);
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

            const isEditing = formularioProducto.id !== null;
            const url = isEditing ? `${ProductosEditar}${formularioProducto.id}` : ProductosEditar;
            const method = isEditing ? 'put' : 'post';

            console.log(`Enviando ${method.toUpperCase()} a: ${url}`);
            const respuesta = await AxiosImagen[method](url, formData);
            console.log("Respuesta Guardar Producto:", respuesta);

            const productoGuardadoId = respuesta.data?.id || respuesta.data?.producto?.id || formularioProducto.id;

            const wasInPromotion = originalProductRef.current?.promocion === "Activo" || originalProductRef.current?.PromocionProducto;
            const nowInPromotion = formularioProducto.promocion === "Activo";

            if (nowInPromotion && selectedPromocion && productoGuardadoId) {
                try {
                    const originalPromocionData = JSON.parse(JSON.stringify(selectedPromocion.original));
                    let cleanedProductoPromocions = originalPromocionData.ProductoPromocions
                        ? originalPromocionData.ProductoPromocions.map(pp => ({
                            id: pp.id,
                            productoId: pp.productoId,
                            cantidad: pp.cantidad,
                            porcentajeDescuento: pp.porcentajeDescuento !== null ? parseFloat(pp.porcentajeDescuento) : null,
                            precioPromocional: pp.precioPromocional !== null ? parseFloat(pp.precioPromocional) : null,
                        }))
                        : [];

                    const existingProductPromoIndex = cleanedProductoPromocions.findIndex(
                        pp => pp.productoId === productoGuardadoId
                    );

                    let newProductPromoEntry = {
                        productoId: productoGuardadoId,
                        cantidad: 1,
                        porcentajeDescuento: selectedPromocion.original.tipo === "Descuento" && productoPromocionData.porcentajeDescuento !== null ? parseFloat(productoPromocionData.porcentajeDescuento) : null,
                        precioPromocional: selectedPromocion.original.tipo === "Descuento" && productoPromocionData.precioPromocional !== null ? parseFloat(productoPromocionData.precioPromocional) : null,
                    };

                    if (existingProductPromoIndex !== -1) {
                        cleanedProductoPromocions[existingProductPromoIndex] = {
                            ...cleanedProductoPromocions[existingProductPromoIndex],
                            ...newProductPromoEntry,
                        };
                    } else {
                        cleanedProductoPromocions.push(newProductPromoEntry);
                    }

                    const finalPromocionPayload = {
                        nombre: originalPromocionData.nombre,
                        descripcion: originalPromocionData.descripcion,
                        tipo: originalPromocionData.tipo,
                        fecha_inicio: originalPromocionData.fecha_inicio,
                        fecha_fin: originalPromocionData.fecha_fin,
                        hora_inicio: moment(originalPromocionData.hora_inicio, "HH:mm:ss").format("HH:mm"),
                        hora_fin: moment(originalPromocionData.hora_fin, "HH:mm:ss").format("HH:mm"),
                        max_usos: originalPromocionData.max_usos,
                        max_usos_por_cliente: originalPromocionData.max_usos_por_cliente,
                        estado: originalPromocionData.estado,
                        aplica_lunes: originalPromocionData.aplica_lunes,
                        aplica_martes: originalPromocionData.aplica_martes,
                        aplica_miercoles: originalPromocionData.aplica_miercoles,
                        aplica_jueves: originalPromocionData.aplica_jueves,
                        aplica_viernes: originalPromocionData.aplica_viernes,
                        aplica_sabado: originalPromocionData.aplica_sabado,
                        aplica_domingo: originalPromocionData.aplica_domingo,
                        productosPromocion: cleanedProductoPromocions,
                    };
                    delete finalPromocionPayload.ProductoPromocions;

                    AxiosPrivado.defaults.headers.common['Authorization'] = `Bearer ${token}`;
                    await AxiosPrivado.put(PromocionesEditar + originalPromocionData.id, finalPromocionPayload);
                    mostraAlertaOk(`Producto ${isEditing ? 'actualizado' : 'guardado'} y promoción actualizada correctamente.`);

                } catch (promoError) {
                    console.error("Error al actualizar la promoción con el producto:", promoError.response?.data || promoError.message || promoError);
                    mostraAlertaWarning(`Producto ${isEditing ? 'actualizado' : 'guardado'}, pero hubo un error al actualizar la promoción: ` + (promoError.response?.data?.error || "Error desconocido"));
                }
            } else if (!nowInPromotion && wasInPromotion) {
                try {
                    const currentPromotionsResponse = await AxiosPrivado.get(PromocionesListar);
                    const allPromotions = currentPromotionsResponse.data || [];

                    const promoToUpdate = allPromotions.find(promo =>
                        promo.ProductoPromocions?.some(pp => pp.productoId === productoGuardadoId)
                    );

                    if (promoToUpdate) {
                        const originalPromocionData = JSON.parse(JSON.stringify(promoToUpdate));
                        const cleanedProductoPromocions = originalPromocionData.ProductoPromocions.filter(
                            pp => pp.productoId !== productoGuardadoId
                        ).map(pp => ({
                            id: pp.id,
                            productoId: pp.productoId,
                            cantidad: pp.cantidad,
                            porcentajeDescuento: pp.porcentajeDescuento !== null ? parseFloat(pp.porcentajeDescuento) : null,
                            precioPromocional: pp.precioPromocional !== null ? parseFloat(pp.precioPromocional) : null,
                        }));

                        const finalPromocionPayload = {
                            nombre: originalPromocionData.nombre,
                            descripcion: originalPromocionData.descripcion,
                            tipo: originalPromocionData.tipo,
                            fecha_inicio: originalPromocionData.fecha_inicio,
                            fecha_fin: originalPromocionData.fecha_fin,
                            hora_inicio: moment(originalPromocionData.hora_inicio, "HH:mm:ss").format("HH:mm"),
                            hora_fin: moment(originalPromocionData.hora_fin, "HH:mm:ss").format("HH:mm"),
                            max_usos: originalPromocionData.max_usos,
                            max_usos_por_cliente: originalPromocionData.max_usos_por_cliente,
                            estado: originalPromocionData.estado,
                            aplica_lunes: originalPromocionData.aplica_lunes,
                            aplica_martes: originalPromocionData.aplica_martes,
                            aplica_miercoles: originalPromocionData.aplica_miercoles,
                            aplica_jueves: originalPromocionData.aplica_jueves,
                            aplica_viernes: originalPromocionData.aplica_viernes,
                            aplica_sabado: originalPromocionData.aplica_sabado,
                            aplica_domingo: originalPromocionData.aplica_domingo,
                            productosPromocion: cleanedProductoPromocions,
                        };
                        delete finalPromocionPayload.ProductoPromocions;

                        AxiosPrivado.defaults.headers.common['Authorization'] = `Bearer ${token}`;
                        await AxiosPrivado.put(PromocionesEditar + originalPromocionData.id, finalPromocionPayload);
                        mostraAlertaOk(`Producto ${isEditing ? 'actualizado' : 'guardado'} y eliminado de la promoción anterior.`);
                    } else {
                        mostraAlertaOk(`Producto ${isEditing ? 'actualizado' : 'guardado'} correctamente.`);
                    }
                } catch (promoRemovalError) {
                    console.error("Error al eliminar el producto de la promoción:", promoRemovalError.response?.data || promoRemovalError.message || promoRemovalError);
                    mostraAlertaWarning(`Producto ${isEditing ? 'actualizado' : 'guardado'}, pero hubo un error al eliminarlo de la promoción: ` + (promoRemovalError.response?.data?.error || "Error desconocido"));
                }
            } else {
                mostraAlertaOk(`Producto ${isEditing ? 'actualizado' : 'guardado'} correctamente`);
            }

            ActualizarLista(ProductosListar, setListaProductos);
            ActualizarLista(PromocionesListar, setListaPromociones);
            navigate("/app/admin/productos/editar");
            if (!isEditing) {
                limpiarDatos();
            }

        } catch (er) {
            const msjError = er.response?.data?.errors?.map(e => e.msg).join(' - ')
                || er.response?.data?.error
                || er.response?.data?.msj
                || "Ocurrió un error desconocido al guardar/actualizar.";
            mostraAlertaError(msjError, "Error");
            console.error("Error al guardar/actualizar producto:", er.response || er);
        }
    };

    const handleRemoveExistingImage = (imageId) => {
        setImagenesExistentes(prev => prev.filter(img => img.id !== imageId));
        setImagenesAExcluirIds(prev => [...prev, imageId]);
        mostraAlertaOk("Imagen marcada para eliminación. Guarde los cambios para aplicar.");
    };

    const limpiarDatos = () => {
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
            promocion: "Inactivo",
            estado: "Activo",
            visible: "Activo",
            comboComponentes: [],
            nombreProductoPrincipal: "",
            tiempoPreparacion: 0, // Limpiar tiempo de preparación
        });
        setNuevasImagenes([]);
        setImagenesExistentes([]);
        setImagenesAExcluirIds([]);
        setDropzoneKey(Date.now());
        setEsNuevaPresentacion(false);

        setErrorNombre(false);
        setErrorCodigo(false);
        setErrorDescripcion(false);
        setErrorPrecio(false);
        setErrorCosto(false);
        setErrorExistencia(false);
        setErrorReorden(false);
        setErrorProductoTipoId(false);
        setErrorTipo(false);
        setErrorComboComponentes(false);
        setErrorPromocionSeleccion(false);
        setErrorPorcentajeDescuento(false);
        setErrorPrecioPromocional(false);
        setErrorTiempoPreparacion(false); // Limpiar error de tiempo de preparación

        setSelectedPromocion(null);
        setProductoPromocionData({ porcentajeDescuento: null, precioPromocional: null });
        originalProductRef.current = null;
    };

    const BotonGuardar = () => (
        <>
            <button type="button" className="btn btn-success mr-3" onClick={guardarProducto}>
                Guardar
            </button>
            <button type="button" className="btn btn-warning mr-3" onClick={() => navigate("/app/admin/productos/editar")}>
                Cancelar
            </button>
        </>
    );

    return (
        <Page datos={pageDatos}>
            <div className="row">
                <div className="col-12">
                    <Card titulo="Datos del producto" pie={<BotonGuardar />}>
                        <form onSubmit={(e) => e.preventDefault()}>
                            <div className="row">
                                <div className="col-md-4 col-sm-12">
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
                                <div className="col-md-8 col-sm-12 d-flex align-items-center">
                                    <div className="form-group mb-0 w-100 text-center">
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
                                    <div className="form-group">
                                        <label htmlFor="descripcion">Descripción</label>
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
                                                Ingrese un precio válido mayor a 0.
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
                                                Ingrese un costo válido (mayor o igual a 0).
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
                                                Ingrese una existencia válida (mayor o igual a 0).
                                            </div>
                                        )}
                                    </div>
                                </div>
                                <div className="col-md-6 col-sm-12">
                                    <div className="form-group">
                                        <label htmlFor="puntoReorden">Punto de reorden</label>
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
                                                Ingrese un punto de reorden válido (mayor o igual a 0).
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
                                            value={formularioProducto.impuesto || ""}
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
                                        <label>Categoría</label>
                                        <div className="input-group">
                                            <input
                                                type="text"
                                                className={`form-control ${errorProductoTipoId ? "is-invalid" : ""}`}
                                                value={nombreCategoriaSeleccionada || 'Ninguna categoría seleccionada'}
                                                readOnly
                                            />
                                            <div className="input-group-append">
                                                <button
                                                    className="btn btn-outline-primary"
                                                    type="button"
                                                    onClick={() => setModalSeleccionarCategoriaOpen(true)}
                                                >
                                                    <i className="fas fa-search"></i>
                                                </button>
                                            </div>
                                            {errorProductoTipoId && (
                                                <div className="invalid-feedback" style={{ display: 'block' }}>
                                                    Debe seleccionar una categoría.
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <div className="row">
                                <div className="col-md-6 col-sm-12">
                                    <div className="form-group">
                                        <label htmlFor="tipo">Tipo de producto</label>
                                        <select
                                            className={`form-control ${errorTipo ? "is-invalid" : ""}`}
                                            id="tipo"
                                            name="tipo"
                                            value={formularioProducto.tipo || ""}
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
                            </div>


                            {formularioProducto.tipo === "Elaborado" && (
                                <div className="row">
                                    <div className="col-md-6 col-sm-12">
                                        <div className="form-group">
                                            <label htmlFor="tiempoPreparacion">Tiempo de preparación (minutos)</label>
                                            <input
                                                type="number"
                                                step="1"
                                                className={`form-control ${errorTiempoPreparacion ? "is-invalid" : ""}`}
                                                id="tiempoPreparacion"
                                                placeholder="Ej: 15"
                                                name="tiempoPreparacion"
                                                value={formularioProducto.tiempoPreparacion}
                                                onChange={manejadorProducto}
                                                min="0"
                                            />
                                            {errorTiempoPreparacion && (
                                                <div className="invalid-feedback">
                                                    El tiempo de preparación debe ser un número entero no negativo.
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            )}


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
                                            <i className="fas fa-plus me-2"></i> Añadir componente
                                        </button>
                                    </div>
                                    {errorComboComponentes && (
                                        <div className="text-danger mb-3">Un combo debe tener al menos un componente.</div>
                                    )}
                                    <div className="table-responsive">
                                        <table className="table table-bordered table-striped table-hover shadow-sm">
                                            <thead className="bg-dark text-white">
                                                <tr>
                                                    <th>Código</th>
                                                    <th>Nombre</th>
                                                    <th>Cantidad</th>
                                                    <th>Acción</th>
                                                </tr>
                                            </thead>
                                            <tbody>
                                                {formularioProducto.comboComponentes.length > 0 ? (
                                                    formularioProducto.comboComponentes.map((componente, index) => (
                                                        <tr key={componente.componenteProductoId || `new-combo-item-${index}`}>
                                                            <td>{componente.codigo}</td>
                                                            <td>{componente.nombre}</td>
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

                            {/* --- Sección de Imágenes --- */}
                            <h5 className="mt-4">Imágenes</h5>
                            <hr />
                            {imagenesExistentes.length > 0 && (
                                <>
                                    <h6>Imágenes existentes</h6>
                                    <div className="d-flex flex-wrap gap-2 mb-3">
                                        {imagenesExistentes.map((img) => (
                                            <div
                                                key={img.id}
                                                className="position-relative"
                                                style={{ width: "100px" }}
                                            >
                                                <img
                                                    src={img.url}
                                                    alt="Imagen del producto"
                                                    className="img-thumbnail"
                                                    style={{
                                                        cursor: "pointer",
                                                        border: "2px solid transparent",
                                                        transition: "all 0.3s ease-in-out",
                                                    }}
                                                    onError={(e) => {
                                                        e.target.onerror = null;
                                                        e.target.src = "https://placehold.co/300x300/EEEEEE/AAAAAA?text=No+Imagen";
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
                                                    onClick={() => handleRemoveExistingImage(img.id)}
                                                >
                                                    ✖
                                                </button>
                                            </div>
                                        ))}
                                    </div>
                                </>
                            )}

                            <h6>Añadir nuevas imágenes</h6>
                            <div className="row mb-3">
                                <div className="col-12">
                                    <div className="form-group">
                                        <label htmlFor="nuevasImagenes">Adjuntar nuevas imágenes</label>
                                        <Dropzone
                                            key={dropzoneKey}
                                            max={5}
                                            files={nuevasImagenes}
                                            setFiles={setNuevasImagenes}
                                        />
                                    </div>
                                </div>
                            </div>


                            {/* --- Estado, Visible y Promoción --- */}
                            <div className="row">
                                <div className="col-md-4 col-sm-12">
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
                                <div className="col-md-4 col-sm-12">
                                    <div className="form-group">
                                        <label>Visible</label>
                                        <div className="custom-control custom-switch custom-switch-off-danger custom-switch-on-success">
                                            <input
                                                type="checkbox"
                                                className="custom-control-input"
                                                id="visibleSwitch"
                                                name="visible"
                                                checked={formularioProducto.visible === "Activo"}
                                                onChange={manejadorProducto}
                                            />
                                            <label className="custom-control-label" htmlFor="visibleSwitch">
                                                {formularioProducto.visible}
                                            </label>
                                        </div>
                                    </div>
                                </div>
                                <div className="col-md-4 col-sm-12">
                                    <div className="form-group">
                                        <label>En promoción</label>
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

                            {/* Nueva sección para la selección y detalles de la promoción */}
                            {formularioProducto.promocion === "Activo" && (
                                <>
                                    <h5 className="mt-4 mb-3">Detalles de Promoción</h5>
                                    <hr />
                                    <div className="row">
                                        <div className="col-12">
                                            <div className="form-group">
                                                <label>Promoción seleccionada</label>
                                                <div className="input-group">
                                                    <input
                                                        type="text"
                                                        className={`form-control ${errorPromocionSeleccion ? "is-invalid" : ""}`}
                                                        value={selectedPromocion ? `${selectedPromocion.original.nombre} (${selectedPromocion.original.tipo})` : "Ninguna promoción seleccionada"}
                                                        placeholder="Seleccione una promoción"
                                                        readOnly
                                                    />
                                                    {selectedPromocion && (
                                                        <div className="input-group-append">
                                                            <span className={`input-group-text ${selectedPromocion.original.estado === "Activa" &&
                                                                moment().isBetween(
                                                                    moment(selectedPromocion.original.fecha_inicio),
                                                                    moment(selectedPromocion.original.fecha_fin),
                                                                    null,
                                                                    '[]'
                                                                )
                                                                ? 'bg-success text-white'
                                                                : 'bg-warning'
                                                                }`}>
                                                                {selectedPromocion.original.estado === "Activa" ?
                                                                    (moment().isBetween(
                                                                        moment(selectedPromocion.original.fecha_inicio),
                                                                        moment(selectedPromocion.original.fecha_fin),
                                                                        null,
                                                                        '[]'
                                                                    ) ? 'Activa' : 'Inactiva (fuera de plazo)')
                                                                    : 'Inactiva'
                                                                }
                                                            </span>
                                                        </div>
                                                    )}
                                                    <div className="input-group-append">
                                                        <button
                                                            className="btn btn-outline-secondary"
                                                            type="button"
                                                            onClick={() => setModalSeleccionarPromocionOpen(true)}
                                                        >
                                                            <i className="fas fa-search"></i>
                                                        </button>
                                                    </div>
                                                    {errorPromocionSeleccion && (
                                                        <div className="invalid-feedback" style={{ display: 'block' }}>
                                                            Debe seleccionar una promoción activa y vigente.
                                                        </div>
                                                    )}
                                                </div>
                                            </div>
                                        </div>
                                    </div>

                                    {selectedPromocion && selectedPromocion.original.tipo === "Descuento" && (
                                        <div className="row mt-3">
                                            <div className="col-md-6 col-sm-12">
                                                <div className="form-group">
                                                    <label htmlFor="porcentajeDescuento">Descuento (%)</label>
                                                    <input
                                                        type="number"
                                                        step="0.01"
                                                        className={`form-control ${errorPorcentajeDescuento ? "is-invalid" : ""}`}
                                                        id="porcentajeDescuento"
                                                        placeholder="%"
                                                        value={productoPromocionData.porcentajeDescuento !== null ? productoPromocionData.porcentajeDescuento : ''}
                                                        onChange={(e) => handleDescuentoPorcentajeProducto(e.target.value)}
                                                        min="0"
                                                        max="100"
                                                        readOnly={isPercentageLocked}
                                                    />
                                                    {errorPorcentajeDescuento && (<div className="invalid-feedback">Requerido si no hay Precio Promocional.</div>)}
                                                </div>
                                            </div>
                                            <div className="col-md-6 col-sm-12">
                                                <div className="form-group">
                                                    <label htmlFor="precioPromocional">Precio promocional (L)</label>
                                                    <input
                                                        type="number"
                                                        step="0.01"
                                                        className={`form-control ${errorPrecioPromocional ? "is-invalid" : ""}`}
                                                        id="precioPromocional"
                                                        placeholder="L"
                                                        value={productoPromocionData.precioPromocional !== null ? productoPromocionData.precioPromocional : ''}
                                                        onChange={(e) => handlePrecioPromocionalProducto(e.target.value)}
                                                        min="0"
                                                    />
                                                    {errorPrecioPromocional && (<div className="invalid-feedback">Requerido si no hay Porcentaje.</div>)}
                                                </div>
                                            </div>
                                        </div>
                                    )}
                                </>
                            )}
                        </form>
                    </Card>
                </div>
            </div>

            <ModalButtonLess
                titulo={modalPurpose === 'mainProduct' ? "Seleccionar Producto Principal" : "Seleccionar componente de combo"}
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
                                    <th className="align-middle">Nombre</th>
                                    <th className="align-middle">Código</th>
                                    <th className="align-middle">Precio (L)</th>
                                    <th className="align-middle text-center">Acción</th>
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
                                        <tr
                                            key={producto.value}
                                            onClick={() => handleProductoSeleccionadoFromModal(producto)}
                                            style={{ cursor: 'pointer', verticalAlign: 'middle' }}
                                            className="hover-row"
                                        >
                                            <td className="align-middle">{producto.label}</td>
                                            <td className="align-middle">{producto.original.codigo}</td>
                                            <td className="align-middle">L{parseFloat(producto.original.precio).toFixed(2)}</td>
                                            <td className="text-center align-middle">
                                                <button
                                                    type="button"
                                                    className="btn btn-success btn-sm"
                                                    onClick={(e) => {
                                                        e.stopPropagation();
                                                        handleProductoSeleccionadoFromModal(producto);
                                                    }}
                                                >
                                                    <i className="fas fa-plus" />
                                                </button>
                                            </td>
                                        </tr>
                                    ))
                                ) : (
                                    <tr>
                                        <td colSpan="4" className="text-center text-muted align-middle">
                                            No se encontraron productos disponibles.
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                )}
            </ModalButtonLess>

            <ModalButtonLess
                titulo="Seleccionar promoción"
                modalIsOpen={modalSeleccionarPromocionOpen}
                setModalIsOpen={setModalSeleccionarPromocionOpen}
                size={'lg'}
            >
                <div className="mb-3">
                    <input
                        type="text"
                        className="form-control"
                        placeholder="Buscar promoción por nombre o tipo..."
                        value={promocionSearchTerm}
                        onChange={(e) => setPromocionSearchTerm(e.target.value)}
                    />
                </div>
                <div className="table-responsive" style={{ maxHeight: "400px", overflowY: "auto" }}>
                    <table className="table table-bordered table-striped table-hover shadow-sm">
                        <thead className="bg-dark text-white sticky-top">
                            <tr>
                                <th className="align-middle">Nombre</th>
                                <th className="align-middle">Tipo</th>
                                <th className="align-middle">Fecha Inicio</th>
                                <th className="align-middle">Fecha Fin</th>
                                <th className="align-middle">Estado</th>
                                <th className="align-middle text-center">Acción</th>
                            </tr>
                        </thead>
                        <tbody>
                            {promocionesDisponibles
                                .filter(p => {
                                    const searchTerm = promocionSearchTerm.toLowerCase();
                                    return (p.original.nombre.toLowerCase().includes(searchTerm) ||
                                        p.original.tipo.toLowerCase().includes(searchTerm));
                                })
                                .map((promocion) => {
                                    const isSelected = selectedPromocion?.value === promocion.value;
                                    const isActive = promocion.original.estado === "Activa";
                                    const now = moment();
                                    const startDate = moment(promocion.original.fecha_inicio);
                                    const endDate = moment(promocion.original.fecha_fin);
                                    const isCurrent = now.isBetween(startDate, endDate, null, '[]');

                                    return (
                                        <tr
                                            key={promocion.value}
                                            onClick={() => {
                                                setSelectedPromocion(promocion);
                                                setModalSeleccionarPromocionOpen(false);
                                            }}
                                            style={{ cursor: 'pointer' }}
                                            className={`${isSelected ? 'table-primary' : ''} ${!isActive ? 'text-muted' : ''} hover-row`}
                                        >
                                            <td className="align-middle">
                                                {promocion.original.nombre}
                                                {isSelected && <span className="badge bg-info ms-2">Actual</span>}
                                            </td>
                                            <td className="align-middle">{promocion.original.tipo}</td>
                                            <td className="align-middle">{moment(promocion.original.fecha_inicio).format('LL')}</td>
                                            <td className="align-middle">{moment(promocion.original.fecha_fin).format('LL')}</td>
                                            <td className="align-middle">
                                                <span className={`badge ${isActive ? (isCurrent ? 'bg-success' : 'bg-warning') : 'bg-secondary'}`}>
                                                    {isActive ? (isCurrent ? 'Activa' : 'Inactiva (fuera de plazo)') : 'Inactiva'}
                                                </span>
                                            </td>
                                            <td className="text-center align-middle">
                                                <button
                                                    type="button"
                                                    className={`btn btn-sm ${isSelected ? 'btn-success' : 'btn-primary'}`}
                                                    onClick={(e) => {
                                                        e.stopPropagation();
                                                        setSelectedPromocion(promocion);
                                                        setModalSeleccionarPromocionOpen(false);
                                                    }}
                                                >
                                                    {isSelected ? (
                                                        <><i className="fas fa-check me-1"></i> Seleccionada</>
                                                    ) : (
                                                        <><i className="fas fa-plus me-1"></i> Seleccionar</>
                                                    )}
                                                </button>
                                            </td>
                                        </tr>
                                    );
                                })}
                        </tbody>
                    </table>
                </div>
            </ModalButtonLess>


            <ModalButtonLess
                titulo="Seleccionar categoría"
                modalIsOpen={modalSeleccionarCategoriaOpen}
                setModalIsOpen={setModalSeleccionarCategoriaOpen}
                size="lg"
            >
                <div className="mb-3">
                    <input
                        type="text"
                        className="form-control"
                        placeholder="Buscar por nombre de categoría..."
                        value={categoriaSearchTerm}
                        onChange={(e) => setCategoriaSearchTerm(e.target.value)}
                    />
                </div>
                <div className="table-responsive" style={{ maxHeight: "400px", overflowY: "auto" }}>
                    <table className="table table-hover">
                        <thead className="bg-dark text-white sticky-top">
                            <tr>
                                <th className="align-middle">Nombre</th>
                                <th className="align-middle text-center">Acción</th>
                            </tr>
                        </thead>
                        <tbody>
                            {listaTiposProductos
                                .filter(c => c.Categoria.toLowerCase().includes(categoriaSearchTerm.toLowerCase()))
                                .map(cat => (
                                    <tr
                                        key={cat.id}
                                        onClick={() => handleCategoriaSeleccionada(cat)}
                                        style={{ cursor: 'pointer' }}
                                        className="hover-row"
                                    >
                                        <td className="align-middle">{cat.Categoria}</td>
                                        <td className="text-center align-middle">
                                            <button
                                                className="btn btn-sm btn-success"
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    handleCategoriaSeleccionada(cat);
                                                }}
                                            >
                                                Seleccionar
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                        </tbody>
                    </table>
                </div>
            </ModalButtonLess>
        </Page>
    );
};

export default EditarProducto;