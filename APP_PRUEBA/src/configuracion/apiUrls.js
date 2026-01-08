//export const Servidor = 'https://34.30.38.210:3001/api/';
export const Servidor = 'http://localhost:3001/api/';
export const UsuarioIniciarSesion = 'usuarios/iniciarsesion';
export const UsuarioEnviarPin = 'usuarios/pin';
export const UsuarioActualizarContrasena = 'usuarios/actualizar/contrasena';
//clientes
export const ClientesGuardar = Servidor + 'clientes/guardar';
export const ClientesEditar = Servidor + 'clientes/editar?id=';
export const ClienteListar = Servidor + 'clientes/listar';
export const ClienteEliminar = Servidor + 'clientes/eliminar?id=';
//ver imagen
export const ImagenCliente = Servidor + 'imagenes/clientes/';
export const ImagenRestaurante = Servidor + 'imagenes/restaurantes/restaurante.jpg';
export const ImagenEmpleado = Servidor + 'imagenes/empleados/';
export const ImagenMesero = Servidor + 'imagenes/meseros/';
export const ImagenProducto = Servidor + 'imagenes/productos/';

export const ImagenTipoProducto = Servidor + 'imagenes/productos/categorias/';

//editar archivos
export const EmpleadoImagenEditar = Servidor + 'archivos/imagen/empleado?id=';
export const MeseroImagenEditar = Servidor + 'archivos/imagen/mesero?id=';
export const ClienteImagenEditar = Servidor + 'archivos/imagen/cliente?id=';
//empleados
export const EmpleadosGuardar = Servidor + 'empleados/guardar';
export const EmpleadosEditar = Servidor + 'empleados/editar?id=';
export const EmpleadosListar = Servidor + 'empleados/listar';
export const EmpleadosEliminar = Servidor + 'empleados/eliminar';
export const EmpleadoId = Servidor + 'empleados/buscarid?id=';
export const EmpleadoFiltro = Servidor + 'empleados/buscarfiltro?filtro=';
//cargos
export const CargosListar = Servidor + 'cargos/listar';
export const CargosGuardar = Servidor + 'cargos/guardar';
export const CargosEditar = Servidor + 'cargos/editar?id=';
export const CargosEliminar = Servidor + 'cargos/eliminar?id=';
export const CargoId = Servidor + 'cargos/buscarid?id=';
export const CargoNombre = Servidor + 'cargos/buscarnombre?nombre=';


//Promociones
export const PromocionesListar = Servidor + 'promociones/listar';
export const PromocionesObtener = Servidor + 'promociones/buscar?id=';
export const PromocionesGuardar = Servidor + 'promociones/guardar';
export const PromocionesEditar = Servidor + 'promociones/editar?id=';
export const PromocionesEliminar = Servidor + 'promociones/eliminar?id=';
//Productos
export const ProductosListar = Servidor + 'productos/listar';
export const ProductosListarCatalogo = Servidor + 'productos/listarcatalogo';
export const ProductosListarNoPromocion = Servidor + 'productos/sinpromocion';
export const ProductosBuscarId = Servidor + 'productos/buscarid';
export const ProductosBuscarNombre = Servidor + 'productos/BuscarPorNombre';
export const ProductoBuscarTipo = Servidor + 'productos/buscartipo';
export const ProductoListarBajo = Servidor + 'productos/bajo-reorden';

export const ProductosGuardar = Servidor + 'productos/guardar';
export const ProductosEditar = Servidor + 'productos/editar?id=';
export const ProductosEditarImagenes = Servidor + 'productos/editar-imagenes?id=';
export const ProductosEliminar = Servidor + 'productos/eliminar?id=';
export const ProductosObtener = Servidor + 'productos/buscar?id=';
export const ProductosNombre = Servidor + 'productos/BuscarPorNombre?nombre=';
export const ProductosCodigo = Servidor + 'productos/BuscarPorCodigo?codigo=';
export const ProductosFiltro = Servidor + 'productos/buscarfiltro?filtro=';
export const ProductosElaborados = Servidor + 'productos/elaborados';
export const ProductosServicios = Servidor + 'productos/servicios';
//Tipos de productos
export const ProductosTiposGuardar = Servidor + 'categorias/guardar';
export const ProductosTiposEditar = Servidor + 'categorias/editar?id=';
export const ProductosTiposObtener = Servidor + 'categorias/buscar?id=';
export const ProductosTiposEliminar = Servidor + 'categorias/eliminar?id=';
export const ProductosTiposId = Servidor + 'categorias/buscar?id=';
export const ProductosTiposListar = Servidor + 'categorias/listar';

//Accesos
export const AccesosListar = Servidor + 'accesos/listar';
export const AccesosGuardar = Servidor + 'accesos/guardar';
export const AccesosEliminar = Servidor + 'accesos/eliminar?id=';
export const AccesosEditar = Servidor + 'accesos/editar?id=';
//Usuarios
export const UsuariosEmpleadosListar = Servidor + 'usuarios/empleados';
