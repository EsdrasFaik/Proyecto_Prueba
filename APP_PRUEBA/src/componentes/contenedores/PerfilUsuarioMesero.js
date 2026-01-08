import React from 'react';
import { ImagenMesero } from '../../configuracion/apiUrls';
import { useContextUsuario } from '../../contexto/usuario/UsuarioContext';
import ModalMesero from '../../paginas/meseros/ModalMesero'; 

const PerfilUsuarioMesero = () => { // Eliminamos 'datos' del prop, ya que ahora siempre usamos 'usuario' del contexto
    const { usuario } = useContextUsuario();
    // Accedemos directamente a datoPersonales.imagen
    const imagenSrc = usuario?.datoPersonales?.imagen 
        ? ImagenMesero + usuario.datoPersonales.imagen 
        : ImagenMesero + "meseros.jpeg";

    return (
        <div className="card card-primary card-outline" style={{ width: '300px', height: 'auto' }}>
            <div className="card-body box-profile">
                <div className="text-center">
                    <img 
                        className="profile-user-img img-fluid img-circle" 
                        src={imagenSrc} 
                        alt="Imagen de perfil del mesero" 
                        crossOrigin="anonymous"
                        style={{ width: '120px', height: '120px' }}
                        onError={(e) => {
                            e.target.src = ImagenMesero + "meseros.jpeg"; // Fallback en caso de error de carga
                        }}
                    />
                </div>
                {/* Usamos datoPersonales.nombreCompleto directamente */}
                <h3 className="profile-username text-center">{usuario?.datoPersonales?.nombreCompleto}</h3>
                <p className="text-muted text-center">Mesero</p> {/* El cargo es fijo para un mesero */}
                
                <hr />
                
                <div className="card-body">
                    {/* Accedemos directamente a usuario.correo */}
                    <strong><i className="fas fa-envelope mr-1" /> Correo</strong>
                    <p className="text-muted">
                        {usuario?.correo}
                    </p>
                    
                    {/* Accedemos directamente a datoPersonales.MeseroTelefonos */}
                    <strong><i className="fas fa-phone mr-1" /> Teléfonos</strong>
                    {
                        usuario?.datoPersonales?.MeseroTelefonos?.length > 0 ? (
                            usuario.datoPersonales.MeseroTelefonos.map((f, i) => (
                                <p key={i} className="text-muted">
                                    {f.telefono}
                                </p>
                            ))
                        ) : (
                            <p className="text-muted">No hay teléfonos registrados</p>
                        )
                    }
                    
                    {/* Accedemos directamente a datoPersonales.MeseroDireccions */}
                    <strong><i className="fas fa-map-marker-alt mr-1" /> Direcciones</strong>
                    {
                        usuario?.datoPersonales?.MeseroDireccions?.length > 0 ? (
                            usuario.datoPersonales.MeseroDireccions.map((f, i) => (
                                <p key={i} className="text-muted">
                                    {f.direccion}
                                </p>
                            ))
                        ) : (
                            <p className="text-muted">No hay direcciones registradas</p>
                        )
                    }
                    
                    <hr />
                </div>
                {/* Pasamos el objeto usuario completo al ModalMesero para edición */}
                <ModalMesero datos={usuario}></ModalMesero> 
            </div>
        </div>
    );
}

export default PerfilUsuarioMesero;