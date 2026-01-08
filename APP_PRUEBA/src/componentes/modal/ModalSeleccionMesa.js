import React, { useState, useEffect } from 'react';
import ModalBootstrap from './ModalBootstrap';
import { AxiosPrivado } from '../axios/Axios';
import { ZonasListar, MesasListar, ImagenZonas } from '../../configuracion/apiUrls';
import { useContextUsuario } from '../../contexto/usuario/UsuarioContext';
import '../planos/PlanoMesas.css'; // Asegúrate de que este CSS exista y sea accesible

const PlanoMesasInteractivo = ({ zonaId, token, onMesaSelect, mesaSeleccionadaId }) => {
    const [mesas, setMesas] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const cargarMesas = async () => {
            if (!zonaId) return;
            setLoading(true);
            try {
                AxiosPrivado.defaults.headers.common['Authorization'] = `Bearer ${token}`;
                // Asumiendo que tu API puede filtrar mesas por zonaId
                const response = await AxiosPrivado.get(`${MesasListar}?zonaId=${zonaId}`);
                setMesas(response.data);
            } catch (error) {
                console.error("Error al cargar las mesas:", error);
            } finally {
                setLoading(false);
            }
        };
        cargarMesas();
    }, [zonaId, token]);

    if (loading) return <div className="text-center">Cargando mesas...</div>;

    return (
        <div className="plano-container" style={{ position: 'relative', height: '500px', width: '100%', border: '1px solid #ccc', overflow: 'hidden', background: '#f8f9fa' }}>
            {mesas.map(mesa => (
                <div
                    key={mesa.id}
                    className={`mesa-item mesa-estado-${mesa.estado} ${mesa.id === mesaSeleccionadaId ? 'seleccionada' : ''}`}
                    style={{
                        position: 'absolute',
                        left: `${mesa.ubicacion_x}px`,
                        top: `${mesa.ubicacion_y}px`,
                        cursor: 'pointer'
                    }}
                    onClick={() => onMesaSelect(mesa)}
                >
                    <div>{mesa.codigo}</div>
                    <small>({mesa.capacidad}p)</small>
                </div>
            ))}
        </div>
    );
};


const ModalSeleccionMesa = ({ modalIsOpen, setModalIsOpen, onMesaSeleccionada }) => {
    const { token } = useContextUsuario();
    const [listaZonas, setListaZonas] = useState([]);
    const [zonaSeleccionada, setZonaSeleccionada] = useState(null);
    const [mesaSeleccionada, setMesaSeleccionada] = useState(null);
    const [searchTerm, setSearchTerm] = useState("");

    useEffect(() => {
        const fetchZonas = async () => {
            try {
                AxiosPrivado.defaults.headers.common['Authorization'] = `Bearer ${token}`;
                const response = await AxiosPrivado.get(ZonasListar);
                setListaZonas(response.data);
            } catch (error) {
                console.error("Error al cargar zonas:", error);
            }
        };
        if (token) {
            fetchZonas();
        }
    }, [token]);

    const handleMesaSelect = (mesa) => {
        setMesaSeleccionada(mesa);
    };

    const confirmarSeleccion = () => {
        onMesaSeleccionada(mesaSeleccionada);
        setModalIsOpen(false);
        // Resetear estados para la próxima vez que se abra
        setZonaSeleccionada(null);
        setMesaSeleccionada(null);
        setSearchTerm("");
    };
    
    const handleCloseModal = () => {
        setModalIsOpen(false);
        setZonaSeleccionada(null);
        setMesaSeleccionada(null);
        setSearchTerm("");
    }

    const zonasFiltradas = listaZonas.filter(zona =>
        zona.nombre.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <ModalBootstrap
            titulo={!zonaSeleccionada ? "1. Seleccione una Zona" : `2. Seleccione una Mesa en ${zonaSeleccionada.nombre}`}
            modalIsOpen={modalIsOpen}
            setModalIsOpen={handleCloseModal}
            size="lg"
        >
            {!zonaSeleccionada ? (
                <>
                    <input
                        type="text"
                        className="form-control mb-3"
                        placeholder="Buscar zona por nombre..."
                        value={searchTerm}
                        onChange={e => setSearchTerm(e.target.value)}
                    />
                    <div className="row" style={{ maxHeight: '60vh', overflowY: 'auto' }}>
                        {zonasFiltradas.map(zona => (
                            <div className="col-md-4 mb-3" key={zona.id}>
                                <div className="card h-100" onClick={() => setZonaSeleccionada(zona)} style={{ cursor: 'pointer' }}>
                                    <img
                                        src={zona.imagen ? ImagenZonas + zona.imagen : "/zonas.jpg"}
                                        className="card-img-top"
                                        alt={zona.nombre}
                                        style={{ height: '150px', objectFit: 'cover' }}
                                    />
                                    <div className="card-body">
                                        <h5 className="card-title">{zona.nombre}</h5>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </>
            ) : (
                <>
                    <PlanoMesasInteractivo
                        zonaId={zonaSeleccionada.id}
                        token={token}
                        onMesaSelect={handleMesaSelect}
                        mesaSeleccionadaId={mesaSeleccionada?.id}
                    />
                    <div className="mt-3 d-flex justify-content-between">
                        <button className="btn btn-secondary" onClick={() => setZonaSeleccionada(null)}>
                            <i className="fas fa-arrow-left me-2"></i> Volver a Zonas
                        </button>
                        {mesaSeleccionada && (
                             <div className="fw-bold text-center align-self-center">
                                Mesa Seleccionada: {mesaSeleccionada.nombre_mostrar} (ID: {mesaSeleccionada.id})
                            </div>
                        )}
                        <button className="btn btn-success" onClick={confirmarSeleccion} disabled={!mesaSeleccionada}>
                            Confirmar Selección <i className="fas fa-check ms-2"></i>
                        </button>
                    </div>
                </>
            )}
        </ModalBootstrap>
    );
};

export default ModalSeleccionMesa;