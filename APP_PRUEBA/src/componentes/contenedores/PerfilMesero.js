import React from 'react';
import { ImagenMesero } from '../../configuracion/apiUrls';
import ModalMesero from '../../paginas/empleados/meseros/ModalMesero';

const PerfilMesero = ({ datos }) => {
    // Set default image if none provided
    const imagen = datos?.imagen ? ImagenMesero + datos.imagen : ImagenMesero + "meseros.jpeg";
    
    // Safely access nested properties with optional chaining
    const telefonos = datos?.MeseroTelefonos || [];
    const direcciones = datos?.MeseroDireccions || [];

    return (
        <div className='card card-primary card-outline'>
            <div className="card-body box-profile">
                <div className="text-center">
                    <img 
                        className="profile-user-img img-fluid img-circle" 
                        src={imagen} 
                        alt="Imagen de perfil del mesero" 
                        crossOrigin="anonymous" 
                        onError={(e) => {
                            e.target.src = ImagenMesero + "meseros.jpeg";
                        }}
                    />
                </div>
                
                <h3 className="profile-username text-center">
                    {datos?.nombreCompleto || 'Nombre no disponible'}
                </h3>
                
                <p className="text-muted text-center">Mesero</p>
                
                <hr />
                
                <div className="card-body">
                    <strong><i className="fas fa-envelope mr-1" /> Correo</strong>
                    <p className="text-muted">
                        {datos?.correo || 'No especificado'}
                    </p>
                    
                    <strong><i className="fas fa-phone mr-1" /> Teléfonos</strong>
                    {telefonos.length > 0 ? (
                        telefonos.map((telefono, i) => (
                            <p key={i} className="text-muted">
                                {telefono.telefono}
                            </p>
                        ))
                    ) : (
                        <p className="text-muted">No hay teléfonos registrados</p>
                    )}
                    
                    <strong><i className="fas fa-map-marker-alt mr-1" /> Direcciones</strong>
                    {direcciones.length > 0 ? (
                        direcciones.map((direccion, i) => (
                            <p key={i} className="text-muted">
                                {direccion.direccion}
                            </p>
                        ))
                    ) : (
                        <p className="text-muted">No hay direcciones registradas</p>
                    )}
                    
                    <hr />
                </div>
                
                <ModalMesero datos={datos} />
            </div>
        </div>
    );
}

export default PerfilMesero;