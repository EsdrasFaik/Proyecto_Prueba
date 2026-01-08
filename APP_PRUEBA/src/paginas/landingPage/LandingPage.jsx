import React, { useEffect, useState } from 'react';
import axios from 'axios';
import Slider from 'react-slick';
import 'slick-carousel/slick/slick.css';
import 'slick-carousel/slick/slick-theme.css';
import './LandingPage.css';
import { ProductosListarCatalogo, ImagenProducto, ImagenRestaurante } from '../../configuracion/apiUrls';
import { useNavigate } from 'react-router-dom';
import CerrarSesionButton from "../../componentes/contenedores/CerrarSesion";
import { useContextUsuario } from '../../contexto/usuario/UsuarioContext';
import { mostraAlerta } from '../../componentes/alerts/sweetAlert';
import { ImagenCliente, ImagenEmpleado, ImagenMesero } from '../../configuracion/apiUrls';
import {
    
    HorarioConfig,
    DireccionConfig,
    TiempoPedido,
    PrecioCard,
    Domicilio,
    Reservaciones,
    NegocioConfig,
} from '../../configuracion/Empresa';



const LandingPage = () => {
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const navigate = useNavigate();
    const [expandedProducts, setExpandedProducts] = useState(new Set());
    const [isMenuOpen, setIsMenuOpen] = useState(false);
    const { usuario, setLogout } = useContextUsuario();
    const apiKey = "AIzaSyAHvXqbyunxx2LDHOrj_27sHGoy9ZF2psU"; 
    
    const handlePedidoClick = () => {
        if (usuario) {
            // Si el usuario existe, redirige según su tipo
            switch (usuario.tipo) {
                case "Cliente": navigate("/app/clientes/"); break;
                case "Empleado": navigate("/app/admin/empleados/"); break;
                case "Mesero": navigate("/app/meseros/"); break;
                case "Cocina": navigate("/app/cocina/"); break;
                default: navigate("/app/home");
            }
        } else {
            // Si no existe, lo manda al login
            navigate("/login");
        }
    };
    
    const imagenPerfil = usuario?.datoPersonales?.imagen
        ? usuario.tipo === "Cliente"
            ? ImagenCliente + usuario.datoPersonales.imagen
            : usuario.tipo === "Mesero"
                ? ImagenMesero + usuario.datoPersonales.imagen
                : ImagenEmpleado + usuario.datoPersonales.imagen
        : ImagenCliente + "clientes.jpeg"; // Imagen por defecto
    
    const nombreUsuario = usuario?.login
        ? `${usuario.datoPersonales.primerNombre} ${usuario.datoPersonales.primerApellido}`
        : "Usuario";

    useEffect(() => {
        const fetchProducts = async () => {
            try {
                const response = await axios.get(ProductosListarCatalogo);
                const transformedProducts = response.data.map(p => {
                    const promocionAplicable = p.PromocionActiva && p.promociones && p.promociones.length > 0
                        ? p.promociones[0]
                        : null;
                
                    const precioFinal = (promocionAplicable && promocionAplicable.ProductoPromocion?.precioPromocional != null)
                        ? parseFloat(promocionAplicable.ProductoPromocion.precioPromocional).toFixed(2)
                        : parseFloat(p.precio).toFixed(2);
                
                    const esPromocionDeDescuento = promocionAplicable?.tipo === 'Descuento';
                
                    return {
                        id: p.id,
                        nombre: p.nombre,
                        descripcion: p.descripcion,
                        precio: precioFinal,
                        precioOriginal: parseFloat(p.precio).toFixed(2),
                        esPromocion: p.PromocionActiva === true,
                        esDescuento: esPromocionDeDescuento,
                        imagen: p.ImagenProductos?.[0]?.imagen
                            ? ImagenProducto + p.ImagenProductos[0].imagen
                            : "https://via.placeholder.com/400x300?text=No+Image",
                    };
                });
                setProducts(transformedProducts);
            } catch (err) {
                setError("Error al cargar los productos. Por favor, inténtelo de nuevo más tarde.");
                console.error("Error al obtener productos:", err);
            } finally {
                setLoading(false);
            }
        };

        fetchProducts();
    }, []);

    const toggleDescription = (productId) => {
        setExpandedProducts(prev => {
            const newSet = new Set(prev);
            if (newSet.has(productId)) {
                newSet.delete(productId);
            } else {
                newSet.add(productId);
            }
            return newSet;
        });
    };

    const carouselSettings = {
        dots: true,
        infinite: products.length > 3,
        speed: 500,
        slidesToShow: 3,
        slidesToScroll: 1,
        autoplay: true,
        autoplaySpeed: 3000,
        cssEase: "linear",
        responsive: [
            {
                breakpoint: 1024,
                settings: {
                    slidesToShow: 2,
                    slidesToScroll: 1,
                },
            },
            {
                breakpoint: 768,
                settings: {
                    slidesToShow: 1,
                    slidesToScroll: 1,
                },
            },
        ],
    };

    if (loading) {
        return <div className="loading">Cargando...</div>;
    }

    if (error) {
        return <div className="error-message">{error}</div>;
    }

    const businessName = NegocioConfig.nombre.includes("RESTAURANT")
        ? NegocioConfig.nombre
        : `${NegocioConfig.nombre} RESTAURANT`;

    const mapUrl = `https://www.google.com/maps/embed/v1/place?key=${apiKey}&q=${DireccionConfig.latitud},${DireccionConfig.longitud}`;
    const whatsappLink = `https://wa.me/${NegocioConfig.telefono}`;

    return (
        <div className="landing-page-wrapper">
           <nav className="navbar navbar-expand-lg navbar-dark sticky-top">
    <div className="container">
        <a className="navbar-brand" href="#inicio">{NegocioConfig.nombre}</a>
        <button 
            className="navbar-toggler" 
            type="button" 
            onClick={() => setIsMenuOpen(!isMenuOpen)} c
            aria-controls="navbarNav" 
            aria-expanded={isMenuOpen} 
        >
            <span className="navbar-toggler-icon"></span>
        </button>

        <div className={`collapse navbar-collapse text-end ${isMenuOpen ? 'show' : ''}`} id="navbarNav">
            <ul className="navbar-nav me-auto">
                <li className="nav-item"> <a className="nav-link" href="#inicio">Inicio</a> </li>
                <li className="nav-item"> <a className="nav-link" href="#servicios">Servicios</a> </li>
                <li className="nav-item"> <a className="nav-link" href="#productos">Menú</a> </li>
                <li className="nav-item"> <a className="nav-link" href="#contacto">Contacto</a> </li>
            </ul>
            <ul className="navbar-nav ml-auto">
                {usuario ? (
                    <li className="nav-item">
                        <div className="d-flex align-items-center">
                            <div className="nav-link">
                                <img 
                                    src={imagenPerfil} 
                                    className="img-circle" 
                                    alt="Usuario" 
                                    style={{width: '35px', height: '35px', marginRight: '10px'}} 
                                    crossOrigin="anonymous"
                                />
                                <span>{nombreUsuario}</span>
                            </div>
                            <div className="ml-3">
                                <CerrarSesionButton />
                            </div>
                        </div>
                    </li>
                    

                    
                ) : (
                    <li className="nav-item">
                        <button onClick={() => navigate('/login')} className="btn btn-primary btn-sm">
                            Iniciar Sesión
                        </button>
                    </li>
                )}
            </ul>
        </div>
    </div>
</nav>

            <section className="hero-section" id="inicio">
                <div className="container">
                    <h1 className="hero-title">¡Bienvenido a {businessName}!</h1>
                    <p className="hero-subtitle">Experimenta sabores inigualables en {DireccionConfig.direccion}</p>
                    <button onClick={handlePedidoClick} className="btn btn-primary btn-lg">Realiza tu Pedido / Reserva</button>
                </div>
            </section>

            <section className="py-5">
                <div className="container">
                    <div className="row align-items-center">
                        <div className="col-lg-6 mb-4 mb-lg-0">
                            <h2 className="section-title">Sobre Nosotros</h2>
                            <p>En {NegocioConfig.nombre}, nos dedicamos a ofrecer una experiencia culinaria excepcional en Comayagua. Nuestros chefs utilizan ingredientes frescos y de la más alta calidad para crear platos que deleitan el paladar.</p>
                            <p>Nos enorgullece crear un ambiente acogedor y moderno, perfecto para cualquier ocasión, desde una cena íntima hasta una celebración especial. ¡Ven y descubre tu nuevo lugar favorito!</p>
                            <div className="row mt-4">
                                <div className="col-md-6">
                                    {/* CAMBIO AQUÍ */}
                                    <div className="d-flex align-items-center mb-3 justify-content-center justify-content-md-start">
                                        <i className="fas fa-utensils me-2 text-success mx-2"></i>
                                        <span>Platillos exquisitos</span>
                                    </div>
                                    {/* CAMBIO AQUÍ */}
                                    <div className="d-flex align-items-center mb-3 justify-content-center justify-content-md-start">
                                        <i className="fas fa-hand-holding-heart me-2 text-success mx-2"></i>
                                        <span>Atención de primera</span>
                                    </div>
                                </div>
                                <div className="col-md-6">
                                    {/* CAMBIO AQUÍ */}
                                    <div className="d-flex align-items-center mb-3 justify-content-center justify-content-md-start">
                                        <i className="fas fa-leaf me-2 text-success mx-2"></i>
                                        <span>Ingredientes frescos</span>
                                    </div>
                                    {/* CAMBIO AQUÍ */}
                                    <div className="d-flex align-items-center mb-3 justify-content-center justify-content-md-start">
                                        <i className="fas fa-couch me-2 text-success mx-2"></i>
                                        <span>Ambiente acogedor</span>
                                    </div>
                                </div>
                            </div>
                        </div>
                        <div className="col-lg-6">
                            <img src={ImagenRestaurante} alt="Interior del Restaurante" className="img-fluid rounded shadow" />
                        </div>
                    </div>
                </div>
            </section>

            <section id="servicios" className="py-5 bg-light">
                <div className="container">
                    <h2 className="section-title">Nuestros Servicios</h2>
                    <div className="row">
                        <div className="col-md-4 mb-4">
                            <div className="card service-card">
                                <div className="card-body text-center p-4">
                                    <i className="fas fa-concierge-bell service-icon"></i>
                                    <h3 className="h4">Experiencia en Salón</h3>
                                    <p>Disfruta de un ambiente cómodo y un servicio de primera en nuestro local.</p>
                                </div>
                            </div>
                        </div>
                        <div className="col-md-4 mb-4">
                            <div className="card service-card">
                                <div className="card-body text-center p-4">
                                    <i className="fas fa-glass-cheers service-icon"></i>
                                    <h3 className="h4">Eventos Privados</h3>
                                    <p>Ideal para celebraciones, reuniones y eventos especiales con menú personalizado.</p>
                                </div>
                            </div>
                        </div>
                        <div className="col-md-4 mb-4">
                            <div className="card service-card">
                                <div className="card-body text-center p-4">
                                    <i className="fas fa-credit-card service-icon"></i>
                                    <h3 className="h4">Pago Fácil</h3>
                                    <p>Aceptamos diversos métodos de pago para tu conveniencia.</p>
                                   
                                </div>
                            </div>
                        </div>
                        {Reservaciones && (
                            <div className="col-md-4 mb-4">
                                <div className="card service-card">
                                    <div className="card-body text-center p-4">
                                        <i className="fas fa-calendar-alt service-icon"></i>
                                        <h3 className="h4">Reservaciones Disponibles</h3>
                                        <p>Asegura tu mesa con anticipación para una experiencia sin esperas.</p>

                                    </div>
                                </div>
                            </div>
                        )}
                        {Domicilio && (
                            <div className="col-md-4 mb-4">
                                <div className="card service-card">
                                    <div className="card-body text-center p-4">
                                        <i className="fas fa-motorcycle service-icon"></i>
                                        <h3 className="h4">Entrega a Domicilio</h3>
                                        <p>Llevamos tus platillos favoritos hasta tu puerta.</p>
                                   
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </section>

            <section id="productos" className="py-5">
                <div className="container">
                    <h2 className="section-title">Nuestro Menú</h2>
                    {products.length > 0 ? (
                        <Slider {...carouselSettings}>
                            {products.map((product) => (
                                <div key={product.id} className="item">
                                    <div className="card product-card">
                                        <img src={product.imagen} className="card-img-top product-img" alt={product.nombre} />
                                        <div className="card-body">
                                            <div className="product-content">
                                                <h5 className="card-title">{product.nombre}</h5>
                                                <p className={`card-text ${expandedProducts.has(product.id) ? 'expanded' : ''}`}>
                                                    {product.descripcion}
                                                </p>
                                                {PrecioCard && (
                                                    <p className="product-price">
                                                        {product.esDescuento && (
                                                            <span className="old-price">L.{product.precioOriginal}</span>
                                                        )}
                                                        L.{product.precio}
                                                    </p>
                                                )}
                                                {product.esPromocion && (
                                                    <span className="promotion-badge">¡Oferta!</span>
                                                )}
                                            </div>
                                            <button className="btn btn-primary" onClick={() => toggleDescription(product.id)}>
                                                {expandedProducts.has(product.id) ? 'Ocultar Detalles' : 'Ver Detalles'}
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </Slider>
                    ) : (
                        <p className="no-products text-center">No hay productos disponibles en el menú por el momento.</p>
                    )}
                </div>
            </section>

            <section className="py-5 bg-light">
                <div className="container">
                    <div className="row">
                        <div className="col-md-4 mb-4 mb-md-0">
                            <div className="info-box text-center">
                                <i className="fas fa-clock info-icon"></i>
                                <h3>Horario de Atención</h3>
                                <div className="info-details">
                                    <p>Lunes a Sábado</p>
                                    <p>{HorarioConfig.inicio}:00 AM - {HorarioConfig.fin}:00 PM</p>
                                    <p>Domingos: Cerrado</p>
                                </div>
                            </div>
                        </div>
                        <div className="col-md-4 mb-4 mb-md-0">
                            <div className="info-box text-center">
                                <i className="fas fa-map-marker-alt info-icon"></i>
                                <h3>Ubicación</h3>
                                <div className="info-details">
                                    <p>{DireccionConfig.direccion}</p>
                                    <p>Comayagua, Honduras</p>
                                    <a href={mapUrl} target="_blank" rel="noopener noreferrer" className="btn btn-sm btn-primary mt-2">Ver en mapa</a>
                                </div>
                            </div>
                        </div>
                        <div className="col-md-4">
                            <div className="info-box text-center">
                                <i className="fas fa-phone info-icon"></i>
                                <h3>Contacto</h3>
                                <div className="info-details">
                                    <p>Teléfono: {NegocioConfig.telefono}</p>
                                    <p>RTN: {NegocioConfig.rtn}</p>
                                    <a href={whatsappLink} target="_blank" rel="noopener noreferrer" className="btn btn-sm btn-success mt-2">
                                        <i className="fab fa-whatsapp me-2"></i> WhatsApp
                                    </a>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            <section id="contacto" className="py-5">
                <div className="container">
                    <h2 className="section-title">Encuentranos</h2>
                    <div className="row justify-content-center">
                        <div className="col-lg-8">
                            <div className="card shadow-sm h-100">
                                <div className="card-body p-4 text-center">
                                    <div className="map-container mb-4">
                                        <iframe
                                            src={mapUrl}
                                            style={{ border: 0 }}
                                            allowFullScreen=""
                                            loading="lazy"
                                            referrerPolicy="no-referrer-when-downgrade"
                                            title="Ubicación del Negocio"
                                        ></iframe>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            <footer>
                <div className="container">
                    <div className="row">
                        <div className="col-lg-4 mb-4 mb-lg-0">
                            <h3 className="footer-title">{NegocioConfig.nombre}</h3>
                            <p>Sabores auténticos, momentos inolvidables. Tu destino culinario en Comayagua.</p>
                            <div className="social-icons">
                                <a href="#"><i className="fab fa-facebook-f"></i></a>
                                <a href="#"><i className="fab fa-instagram"></i></a>
                                <a href="#"><i className="fab fa-tiktok"></i></a>
                            </div>
                        </div>
                        <div className="col-lg-2 col-md-6 mb-4 mb-md-0">
                            <h3 className="footer-title">Enlaces</h3>
                            <div className="footer-links">
                                <a href="#inicio">Inicio</a>
                                <a href="#servicios">Servicios</a>
                                <a href="#productos">Menú</a>
                                <a href="#contacto">Contacto</a>
                            </div>
                        </div>
                        <div className="col-lg-3 col-md-6 mb-4 mb-md-0">
                            <h3 className="footer-title">Horario</h3>
                            <div className="footer-links">
                                <p>Lunes a Sábado</p>
                                <p>{HorarioConfig.inicio}:00 AM - {HorarioConfig.fin}:00 PM</p>
                                <p>Domingos: Cerrado</p>
                            </div>
                        </div>
                        <div className="col-lg-3 col-md-6">
                            <h3 className="footer-title">Contacto</h3>
                            <div className="footer-links">
                                <p><i className="fas fa-map-marker-alt me-2"></i> {DireccionConfig.direccion}</p>
                                <p><i className="fas fa-phone me-2"></i> {NegocioConfig.telefono}</p>
                                <p><i className="fas fa-envelope me-2"></i> info@{NegocioConfig.nombre.toLowerCase().replace(/\s/g, '')}.com</p>
                            </div>
                        </div>
                    </div>
                    <div className="text-center copyright">
                        <p className="mb-0">© {new Date().getFullYear()} {NegocioConfig.nombre}. Todos los derechos reservados.</p>
                    </div>
                </div>
            </footer>
        </div>
    );
};

export default LandingPage;