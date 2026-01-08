const Usuario = require('./usuarios/usuario');
const UsuariosAccesos = require('./usuarios/usuarioAcceso');
const Cliente = require('./clientes/cliente');
const ClienteDireccion = require('./clientes/clienteDireccion');
const ClienteTelefono = require('./clientes/clienteTelefono');
const EmpleadoDireccion = require('./empleados/empleadoDireccion');
const EmpleadoTelefono = require('./empleados/empleadoTelefono');
const EmpleadoCargo = require('./empleados/empleadoCargo');
const Empleado = require('./empleados/empleado');
const Producto = require('./productos/producto');
const Utensilio = require('./utensilios/utensilio')
const Categoria = require('./productos/categoriaProducto');
const Combo = require('./productos/comboProducto');
const Promociones = require('./productos/promociones');
const PromocionesProducto = require('./productos/promocionesProductos');
const PromocionesUso = require('./productos/promocionesUso')
const Zona = require('./zonas/zona');
const Mesa = require('./zonas/mesaZona');
const Pedido = require('./pedidos/pedido');
const DetallePedido = require('./pedidos/detallePedido');
const DireccionPedido = require('./pedidos/direccionPedido');
const PedidoXMesa = require('./pedidos/pedidoMesa');
const InventarioFisico = require('./inventarios/inventarioFisico');
const InventarioAnulado = require('./inventarios/inventarioAnulado');
const InventarioDetalle = require('./inventarios/inventarioDetalle');
const InventarioFisicoArticulo = require('./inventarios/inventarioFisicoArticulo');
const InventarioAnuladoArticulo = require('./inventarios/InventarioAnuladoArticulo');
const InventarioDetalleArticulo = require('./inventarios/inventarioDetalleArticulo');
const InventarioFisicoUtensilio = require('./inventarios/InventarioFisicoUtensilio');
const InventarioAnuladoUtensilio = require('./inventarios/inventarioAnuladoUtensilio');
const InventarioDetalleUtensilio = require('./inventarios/InventarioDetalleUtensilio');
const ImagenProducto = require('./productos/imagenProducto');
const Reservacion = require('./reservaciones/reservacion');
const ReservacionMesa = require('./reservaciones/reservacionMesa');
const UnidadMedida = require('./recetas/unidadMedida');
const Receta = require('./recetas/receta');
const Articulo = require('./recetas/articulo');
const DetalleReceta = require('./recetas/detalleReceta')
const Conversion = require('./recetas/conversion');
const Mesero = require('./meseros/mesero');
const MeseroTelefono = require('./meseros/meseroTelefono');
const MeseroDireccion = require('./meseros/meseroDireccion');



exports.CrearModelos = async () => {
    await Usuario.sync().then(() => {
        console.log('Modelo usuario creado correctamente');
    })
        .catch((er) => {
            console.log("Error al crear el modelo usuario");
            console.log(er);
        });
    await UsuariosAccesos.sync().then(() => {
        console.log('Modelo usuario accesos creado correctamente');
    })
        .catch((er) => {
            console.log("Error al crear el modelo usuario accesos");
            console.log(er);
        });
    await Cliente.sync().then(() => {
        console.log('Modelo cliente creado correctamente');
    })
        .catch((er) => {
            console.log("Error al crear el modelo cliente");
            console.log(er);
        });
    await ClienteDireccion.sync().then(() => {
        console.log('Modelo ClienteDireccion creado correctamente');
    })
        .catch((er) => {
            console.log("Error al crear el modelo ClienteDireccion");
            console.log(er);
        });
    await ClienteTelefono.sync().then(() => {
        console.log('Modelo ClienteTelefono creado correctamente');
    })
        .catch((er) => {
            console.log("Error al crear el modelo ClienteTelefono");
            console.log(er);
        });
    await EmpleadoCargo.sync().then(() => {
        console.log('Modelo EmpleadoCargo creado correctamente');
    })
        .catch((er) => {
            console.log("Error al crear el modelo EmpleadoCargo");
            console.log(er);
        });
    await Empleado.sync().then(() => {
        console.log('Modelo Empleado creado correctamente');
    })
        .catch((er) => {
            console.log("Error al crear el modelo Empleado");
            console.log(er);
        });
    await EmpleadoDireccion.sync().then(() => {
        console.log('Modelo EmpleadoDireccion creado correctamente');
    })
        .catch((er) => {
            console.log("Error al crear el modelo EmpleadoDireccion");
            console.log(er);
        });
    await EmpleadoTelefono.sync().then(() => {
        console.log('Modelo EmpleadoTelefono creado correctamente');
    })
        .catch((er) => {
            console.log("Error al crear el modelo EmpleadoTelefono");
            console.log(er);
        });
    await Mesero.sync().then(() => {
        console.log('Modelo Mesero creado correctamente');
    })
        .catch((er) => {
            console.log("Error al crear el modelo Mesero");
            console.log(er);
        });
    await MeseroTelefono.sync().then(() => {
        console.log('Modelo MeseroTelefono creado correctamente');
    })
        .catch((er) => {
            console.log("Error al crear el modelo MeseroTelefono");
            console.log(er);
        });
    await MeseroDireccion.sync().then(() => {
        console.log('Modelo MeseroDireccion creado correctamente');
    })
        .catch((er) => {
            console.log("Error al crear el modelo MeseroDireccion");
            console.log(er);
        });
    await Categoria.sync().then(() => {
        console.log('Modelo CategoriaProducto creado correctamente');
    })
        .catch((er) => {
            console.log("Error al crear el modelo CategoriaProducto");
            console.log(er);
        });
    await UnidadMedida.sync().then(() => {
        console.log('Modelo UnidadMedida creado correctamente');
    })
        .catch((er) => {
            console.log("Error al crear el modelo UniadaMedida");
            console.log(er);
        });
    await Receta.sync().then(() => {
        console.log('Modelo Receta creado correctamente');
    })
        .catch((er) => {
            console.log("Error al crear el modelo Receta");
            console.log(er);
        });
    await Producto.sync().then(() => {
        console.log('Modelo Producto creado correctamente');
    })
        .catch((er) => {
            console.log("Error al crear el modelo Producto");
            console.log(er);
        });
    await Utensilio.sync().then(() => {
        console.log('Modelo Utensilio creado correctamente');
    })
        .catch((er) => {
            console.log("Error al crear el modelo Utensilio");
            console.log(er);
        });
    await Combo.sync().then(() => {
        console.log('Modelo ComboProducto creado correctamente');
    })
        .catch((er) => {
            console.log("Error al crear el modelo ComboProducto");
            console.log(er);
        });
    await Promociones.sync().then(() => {
        console.log('Modelo Promociones creado correctamente');
    })
        .catch((er) => {
            console.log("Error al crear el modelo Promociones");
            console.log(er);
        });
    await PromocionesProducto.sync().then(() => {
        console.log('Modelo PromocionesProducto creado correctamente');
    })
        .catch((er) => {
            console.log("Error al crear el modelo PromocionesProducto");
            console.log(er);
        });
    await Zona.sync().then(() => {
        console.log('Modelo Zona creado correctamente');
    })
        .catch((er) => {
            console.log("Error al crear el modelo Zona");
            console.log(er);
        });
    await Mesa.sync().then(() => {
        console.log('Modelo Mesa creado correctamente');
    })
        .catch((er) => {
            console.log("Error al crear el modelo Mesa");
            console.log(er);
        });
    await Pedido.sync().then(() => {
        console.log('Modelo Pedido creado correctamente');
    })
        .catch((er) => {
            console.log("Error al crear el modelo Pedido");
            console.log(er);
        });
    await PromocionesUso.sync().then(() => {
        console.log('Modelo PromocionesUso creado correctamente');
    })
        .catch((er) => {
            console.log("Error al crear el modelo PromocionesUso");
            console.log(er);
        });
    await DetallePedido.sync().then(() => {
        console.log('Modelo DetallePedido creado correctamente');
    })
        .catch((er) => {
            console.log("Error al crear el modelo DetallePedido");
            console.log(er);
        });
    await DireccionPedido.sync().then(() => {
        console.log('Modelo DireccionPedido creado correctamente');
    })
        .catch((er) => {
            console.log("Error al crear el modelo DireccionPedido");
            console.log(er);
        });
    await PedidoXMesa.sync().then(() => {
        console.log('Modelo PedidoxMesa creado correctamente');
    })
        .catch((er) => {
            console.log("Error al crear el modelo PedidoxMesa");
            console.log(er);
        });
    await Articulo.sync().then(() => {
        console.log('Modelo Articulo creado correctamente');
    })
        .catch((er) => {
            console.log("Error al crear el modelo Articulo");
            console.log(er);
        });
    await InventarioFisico.sync().then(() => {
        console.log('Modelo InventarioFisico creado correctamente');
    })
        .catch((er) => {
            console.log("Error al crear el modelo InventarioFisico");
            console.log(er);
        });
    await InventarioDetalle.sync().then(() => {
        console.log('Modelo InventarioDetalle creado correctamente');
    })
        .catch((er) => {
            console.log("Error al crear el modelo InventarioDetalle");
            console.log(er);
        });
    await InventarioAnulado.sync().then(() => {
        console.log('Modelo InventarioAnulado creado correctamente');
    })
        .catch((er) => {
            console.log("Error al crear el modelo InventarioAnulado");
            console.log(er);
        });
    await InventarioFisicoArticulo.sync().then(() => {
        console.log('Modelo InventarioFisicoArticulo creado correctamente');
    })
        .catch((er) => {
            console.log("Error al crear el modelo InventarioFisicoArticulo");
            console.log(er);
        });
    await InventarioDetalleArticulo.sync().then(() => {
        console.log('Modelo InventarioDetalleArticulo creado correctamente');
    })
        .catch((er) => {
            console.log("Error al crear el modelo InventarioDetalleArticulo");
            console.log(er);
        });
    await InventarioAnuladoArticulo.sync().then(() => {
        console.log('Modelo InventarioAnuladoArticulo creado correctamente');
    })
        .catch((er) => {
            console.log("Error al crear el modelo InventarioAnuladoArticulo");
            console.log(er);
        });
    await InventarioFisicoUtensilio.sync().then(() => {
        console.log('Modelo InventarioFisicoUtensilio creado correctamente');
    })
        .catch((er) => {
            console.log("Error al crear el modelo InventarioFisicoUtensilio");
            console.log(er);
        });
    await InventarioDetalleUtensilio.sync().then(() => {
        console.log('Modelo InventarioDetalleUtensilio creado correctamente');
    })
        .catch((er) => {
            console.log("Error al crear el modelo InventarioDetalle");
            console.log(er);
        });
    await InventarioAnuladoUtensilio.sync().then(() => {
        console.log('Modelo InventarioAnuladoUtensilio creado correctamente');
    })
        .catch((er) => {
            console.log("Error al crear el modelo InventarioAnuladoUtensilios");
            console.log(er);
        });
    await ImagenProducto.sync().then(() => {
        console.log('Modelo ImagenProducto creado correctamente');
    })
        .catch((er) => {
            console.log("Error al crear el modelo ImagenProducto");
            console.log(er);
        });
    await Reservacion.sync().then(() => {
        console.log('Modelo Reservacion creado correctamente');
    })
        .catch((er) => {
            console.log("Error al crear el modelo Reservacion");
            console.log(er);
        });
    await ReservacionMesa.sync().then(() => {
        console.log('Modelo ReservacionMesa creado correctamente');
    })
        .catch((er) => {
            console.log("Error al crear el modelo ReservacionMesa");
            console.log(er);
        });

    await DetalleReceta.sync().then(() => {
        console.log('Modelo DetalleReceta creado correctamente');
    })
        .catch((er) => {
            console.log("Error al crear el modelo DetalleReceta");
            console.log(er);
        });
    await Conversion.sync().then(() => {
        console.log('Modelo Conversion creado correctamente');
    })
        .catch((er) => {
            console.log("Error al crear el modelo Conversion");
            console.log(er);
        });

}

Producto.belongsToMany(Promociones, {
    through: PromocionesProducto,
    foreignKey: 'productoId',
    otherKey: 'promocionId',
    as: 'promocionesAplicables'
});

Promociones.belongsToMany(Producto, {
    through: PromocionesProducto,
    foreignKey: 'promocionId',
    otherKey: 'productoId',
    as: 'productosEnPromocion'
});

Mesa.belongsToMany(Reservacion, {
    through: ReservacionMesa,
    foreignKey: 'mesaId',
    otherKey: 'reservacionId'

});

Reservacion.belongsToMany(Mesa, {
    through: ReservacionMesa,
    foreignKey: 'reservacionId',
    otherKey: 'mesaId'
});

// Asociaciones
Pedido.hasMany(DetallePedido, { foreignKey: 'pedidoId' });
DetallePedido.belongsTo(Pedido, { foreignKey: 'pedidoId' });



