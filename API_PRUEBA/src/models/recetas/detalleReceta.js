const { DataTypes } = require('sequelize');
const {sequelize} = require('../../config/database');
const Articulo = require('./articulo');
const UnidadMedida = require('./unidadMedida');
const Receta = require('./receta');

const DetalleReceta = sequelize.define('DetalleReceta', {
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    cantidad: {
        type: DataTypes.DECIMAL(10, 2),
        allowNull: false,
        validate: {
            min: {
                args: [0.01],
                msg: 'La cantidad debe ser mayor que cero.'
            }
        }
    }
}, {
    tableName: 'detalle_recetas',
    timestamps: true
});

DetalleReceta.belongsTo(Articulo, { foreignKey: 'articuloId' });
Articulo.hasMany(DetalleReceta, { foreignKey: 'articuloId' });

DetalleReceta.belongsTo(Receta, { foreignKey: 'recetaId' });
Receta.hasMany(DetalleReceta, { foreignKey: 'recetaId' });

DetalleReceta.belongsTo(UnidadMedida, { foreignKey: 'UnidadMedidaId', as: 'UnidadDetalle' });

UnidadMedida.hasMany(DetalleReceta, { foreignKey: 'UnidadMedidaId', as: 'UnidadDetalle' });

module.exports = DetalleReceta;