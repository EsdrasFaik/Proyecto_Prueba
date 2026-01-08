import { useEffect, useState } from "react";
import { mostraAlertaError, mostraAlertaOk, mostraAlertaWarning } from "../../../../componentes/alerts/sweetAlert";
import { AxiosPrivado } from "../../../../componentes/axios/Axios";
import Dropzone from "../../../../componentes/imagenes/Dropzone";
import ModalBootstrap from "../../../../componentes/modal/ModalBootstrap";
import ModalButtonLess from "../../../../componentes/modal/ModalButtonLess";
import { ProductosTiposEditar, ProductosTiposGuardar, ProductosTiposListar, ProductosTiposObtener } from "../../../../configuracion/apiUrls";
import { regexDescripcion, regexNombre } from "../../../../configuracion/validaciones";

const ModalTipoProducto = ({ datos, token, setListaTiposProductos, ActualizarLista }) => {
    // --- Estados Originales ---
    const [modalIsOpen, setModalIsOpen] = useState(false);
    const [id, setId] = useState(null);
    const [nombre, setNombre] = useState('');
    const [descripcion, setDescripcion] = useState('');
    const [estado, setEstado] = useState('Activo');
    const [imagen, setImagen] = useState(null);
    const [errorNombre, setErrorNombre] = useState(false);
    const [errorDescripcion, setErrorDescripcion] = useState(false);

    // --- Nuevos Estados para Subcategorías ---
    const [esSubcategoria, setEsSubcategoria] = useState(false);
    const [idtipoprincipal, setIdtipoprincipal] = useState(null);
    const [nombreCategoriaPrincipal, setNombreCategoriaPrincipal] = useState('');
    const [errorIdPrincipal, setErrorIdPrincipal] = useState(false);

    // --- Estados para el Modal de Selección ---
    const [modalSeleccionarCategoriaOpen, setModalSeleccionarCategoriaOpen] = useState(false);
    const [categoriasParaSeleccion, setCategoriasParaSeleccion] = useState([]);
    const [loadingCategorias, setLoadingCategorias] = useState(false);
    const [categoriaSearchTerm, setCategoriaSearchTerm] = useState('');

    // Efecto para resetear el formulario al abrir el modal
    useEffect(() => {
        if (modalIsOpen) {
            const esSub = !!(datos && datos.idtipoprincipal);
            setId(datos ? datos.id : null);
            setNombre(datos ? datos.Categoria : '');
            setDescripcion(datos ? datos.Descripcion : '');
            setEstado(datos ? datos.estado : 'Activo');
            setEsSubcategoria(esSub);
            setIdtipoprincipal(esSub ? datos.idtipoprincipal : null);
            // Limpiar el nombre de la categoría principal, se cargará en el efecto de abajo
            setNombreCategoriaPrincipal('');
            setImagen(null);
        }
    }, [modalIsOpen, datos]);

    // CAMBIO: Nuevo efecto para cargar el nombre de la categoría padre al editar
    useEffect(() => {
        const fetchNombreCategoriaPrincipal = async () => {
            if (modalIsOpen && datos && datos.idtipoprincipal) {
                try {
                    const response = await AxiosPrivado.get(ProductosTiposObtener + datos.idtipoprincipal);
                    setNombreCategoriaPrincipal(response.data.Categoria);
                } catch (error) {
                    console.error("Error al cargar nombre de categoría principal", error);
                    setNombreCategoriaPrincipal("Error al cargar");
                }
            }
        };
        fetchNombreCategoriaPrincipal();
    }, [modalIsOpen, datos, token]);


    // Efectos de validación
    useEffect(() => {
        setErrorNombre(!regexNombre.test(nombre));
    }, [nombre]);

    useEffect(() => {
        setErrorDescripcion(!regexDescripcion.test(descripcion));
    }, [descripcion]);
    
    useEffect(() => {
        setErrorIdPrincipal(esSubcategoria && !idtipoprincipal);
    }, [esSubcategoria, idtipoprincipal]);

    // Efecto para cargar categorías para el selector
    useEffect(() => {
        const fetchCategorias = async () => {
            if (!modalSeleccionarCategoriaOpen) return;
            setLoadingCategorias(true);
            try {
                const response = await AxiosPrivado.get(ProductosTiposListar);
                const filteredList = response.data.filter(cat => cat.id !== id);
                setCategoriasParaSeleccion(filteredList);
            } catch (error) {
                console.error("Error al cargar las categorías", error);
            } finally {
                setLoadingCategorias(false);
            }
        };
        fetchCategorias();
    }, [modalSeleccionarCategoriaOpen, id, token]);
    
    const handleSubcategoriaChange = (e) => {
        const checked = e.target.checked;
        setEsSubcategoria(checked);
        if (!checked) {
            setIdtipoprincipal(null);
            setNombreCategoriaPrincipal('');
        }
    };

    const handleCategoriaSeleccionada = (categoria) => {
        setIdtipoprincipal(categoria.id);
        setNombreCategoriaPrincipal(categoria.Categoria);
        setModalSeleccionarCategoriaOpen(false);
    };

    const guardarTipo = async () => {
        if (errorNombre || errorDescripcion || errorIdPrincipal) {
            return mostraAlertaWarning("Por favor, corrige los errores en el formulario.");
        }
        if (esSubcategoria && !idtipoprincipal) {
            return mostraAlertaWarning("Debe seleccionar una categoría principal.");
        }
        
        const formData = new FormData();
        formData.append("Categoria", nombre);
        formData.append("estado", estado);
        if (descripcion) formData.append("Descripcion", descripcion);
        if (esSubcategoria && idtipoprincipal) formData.append("idtipoprincipal", idtipoprincipal);
        if (imagen) formData.append("imagen", Array.isArray(imagen) ? imagen[0] : imagen);

        try {
            AxiosPrivado.defaults.headers.common['Authorization'] = `Bearer ${token}`;
            await AxiosPrivado.post(ProductosTiposGuardar, formData, { headers: { "Content-Type": "multipart/form-data" } });
            ActualizarLista(ProductosTiposListar, setListaTiposProductos);
            mostraAlertaOk("Registro guardado correctamente");
            setModalIsOpen(false);
        } catch (error) {
            mostraAlertaError(error.response?.data?.msj || "Error en la petición");
        }
    };

    const editarTipo = async () => {
        if (!id) return;
        if (errorNombre || errorDescripcion || errorIdPrincipal) {
             return mostraAlertaWarning("Por favor, corrige los errores en el formulario.");
        }
        if (esSubcategoria && !idtipoprincipal) {
            return mostraAlertaWarning("Debe seleccionar una categoría principal.");
        }

        const formData = new FormData();
        formData.append("Categoria", nombre);
        formData.append("estado", estado);
        if (descripcion) formData.append("Descripcion", descripcion);
        
        // CAMBIO: Lógica para limpiar el idtipoprincipal en el backend al editar
        if (esSubcategoria && idtipoprincipal) {
            formData.append("idtipoprincipal", idtipoprincipal);
        } else {
            // Se envía un valor vacío para que el backend lo interprete como NULL
            formData.append("idtipoprincipal", "");
        }
        
        if (imagen) formData.append("imagen", Array.isArray(imagen) ? imagen[0] : imagen);
        
        try {
            AxiosPrivado.defaults.headers.common['Authorization'] = `Bearer ${token}`;
            await AxiosPrivado.put(ProductosTiposEditar + id, formData, { headers: { "Content-Type": "multipart/form-data" } });
            ActualizarLista(ProductosTiposListar, setListaTiposProductos);
            mostraAlertaOk("Registro actualizado correctamente");
            setModalIsOpen(false);
        } catch (error) {
             mostraAlertaError(error.response?.data?.msj || "Error en la petición");
        }
    };

    const BotonGuardar = () => <button type="button" className="btn btn-success" onClick={guardarTipo}>Guardar</button>;
    const BotonEditar = () => <button type="button" className="btn btn-warning" onClick={editarTipo}>Editar <i className="fas fa-edit ml-2"/></button>;

    return (
        <>
            <ModalBootstrap
                titulo={datos ? "Editar tipo" : "Nuevo tipo"}
                nombreBoton={datos ? "" : "Nuevo tipo"}
                estiloBoton={datos ? "btn btn-warning" : "btn btn-info"}
                iconBoton={datos ? "fas fa-edit" : "fas fa-briefcase"}
                pie={datos ? <BotonEditar /> : <BotonGuardar />}
                modalIsOpen={modalIsOpen}
                setModalIsOpen={setModalIsOpen}
                size={'md'}
            >
                <div className="row">
                    <div className="col-12">
                        <div className="form-group">
                            <label htmlFor="nombre">Nombre</label>
                            <input type="text" className={`form-control ${errorNombre ? "is-invalid" : ""}`} id="nombre" value={nombre} onChange={e => setNombre(e.target.value)} />
                            <span className="error invalid-feedback">El nombre debe tener al menos 3 caracteres.</span>
                        </div>
                    </div>
                    <div className="col-12">
                        <div className="form-group">
                            <label htmlFor="descripcion">Descripción</label>
                            <textarea className={`form-control ${errorDescripcion ? "is-invalid" : ""}`} rows="3" value={descripcion} onChange={e => setDescripcion(e.target.value)}></textarea>
                             <span className="error invalid-feedback">La descripción debe tener al menos 9 caracteres.</span>
                        </div>
                    </div>
                     <div className="col-12">
                        <div className="form-group">
                            <label>Imagen</label>
                            <Dropzone max={1} files={imagen} setFiles={setImagen}/>
                        </div>
                    </div>
                    {/* Switches */}
                    <div className="col-md-6 col-12">
                        <div className="form-group">
                            <label>Estado</label>
                            <div className="custom-control custom-switch">
                                <input type="checkbox" className="custom-control-input" id={`estadoSwitch_${id || 'new'}`} checked={estado === "Activo"} onChange={(e) => setEstado(e.target.checked ? "Activo" : "Inactivo")} />
                                <label className="custom-control-label" htmlFor={`estadoSwitch_${id || 'new'}`}>{estado}</label>
                            </div>
                        </div>
                    </div>
                    <div className="col-md-6 col-12">
                        <div className="form-group">
                            <label>Es subcategoría</label>
                            <div className="custom-control custom-switch">
                                <input type="checkbox" className="custom-control-input" id={`subcategoriaSwitch_${id || 'new'}`} checked={esSubcategoria} onChange={handleSubcategoriaChange} />
                                <label className="custom-control-label" htmlFor={`subcategoriaSwitch_${id || 'new'}`}>{esSubcategoria ? "Sí" : "No"}</label>
                            </div>
                        </div>
                    </div>

                    {esSubcategoria && (
                        <div className="col-12 mt-3">
                            <div className="form-group">
                                <label>Categoría Principal</label>
                                <div className="input-group">
                                    <input type="text" className={`form-control ${errorIdPrincipal ? "is-invalid" : ""}`} value={nombreCategoriaPrincipal || 'Ninguna seleccionada'} readOnly/>
                                    <div className="input-group-append">
                                        <button className="btn btn-outline-primary" type="button" onClick={() => setModalSeleccionarCategoriaOpen(true)}>
                                            <i className="fas fa-search"></i>
                                        </button>
                                    </div>
                                    {errorIdPrincipal && <div className="invalid-feedback" style={{ display: 'block' }}>Debe seleccionar una categoría principal.</div>}
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            </ModalBootstrap>

            {/* Modal para Seleccionar Categoría Principal */}
            <ModalButtonLess
    titulo="Seleccionar Categoría Principal"
    modalIsOpen={modalSeleccionarCategoriaOpen}
    setModalIsOpen={setModalSeleccionarCategoriaOpen}
    size="lg"
>
    <div className="mb-3">
        <input 
            type="text" 
            className="form-control" 
            placeholder="Buscar por nombre..." 
            value={categoriaSearchTerm} 
            onChange={(e) => setCategoriaSearchTerm(e.target.value)}
        />
    </div>
    
    {loadingCategorias ? (
        <div className="text-center py-4">
            <div className="spinner-border text-primary" role="status">
                <span className="visually-hidden">Cargando...</span>
            </div>
            <p className="mt-2">Cargando categorías...</p>
        </div>
    ) : (
        <div className="table-responsive" style={{ maxHeight: "400px", overflowY: "auto" }}>
            <table className="table table-hover align-middle">
                <thead className="bg-primary text-white sticky-top">
                    <tr>
                        <th style={{ width: "80%" }}>Nombre</th>
                        <th style={{ width: "20%" }} className="text-center">Acción</th>
                    </tr>
                </thead>
                <tbody>
                    {categoriasParaSeleccion
                        .filter(c => c.Categoria.toLowerCase().includes(categoriaSearchTerm.toLowerCase()))
                        .map(cat => (
                            <tr 
                                key={cat.id}
                                onClick={() => handleCategoriaSeleccionada(cat)}
                                style={{ cursor: 'pointer' }}
                                className="hover-highlight"
                            >
                                <td>{cat.Categoria}</td>
                                <td className="text-center">
                                    <button 
                                        className="btn btn-sm btn-success"
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            handleCategoriaSeleccionada(cat);
                                        }}
                                    >
                                        <i className="fas fa-check me-1"></i> Seleccionar
                                    </button>
                                </td>
                            </tr>
                        ))}
                </tbody>
            </table>
        </div>
    )}
</ModalButtonLess>
        </>
    );
}
export default ModalTipoProducto;