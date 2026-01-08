
const { DataTypes } = require('sequelize');
const {sequelize} = require('../../config/database');
const UnidadMedida = require('./unidadMedida');
const Receta = require('./receta')

const Articulo = sequelize.define('Articulo', {
    nombre: {
        type: DataTypes.STRING(100),
        allowNull: false,
        unique: {
            msg: 'El nombre del insumo ya existe.'
        }
    },
    costo: {
        type: DataTypes.DECIMAL(10, 2),
        allowNull: false,
    },
    tipo: {
        type: DataTypes.ENUM('Comprado', 'Elaborado'),
        defaultValue: 'Comprado'
    },
    existencia: {
        type: DataTypes.DECIMAL(10, 2), 
        defaultValue: 0
    },
    estado: {
        type: DataTypes.ENUM('Activo', 'Inactivo'),
        defaultValue: 'Activo'
    },
}, {
    tableName: 'Articulos',
    timestamps: true
});


Articulo.belongsTo(UnidadMedida, { foreignKey: 'UnidadMedidaId' });

UnidadMedida.hasMany(Articulo, { foreignKey: 'UnidadMedidaId' });

Articulo.belongsTo(Receta, { foreignKey: 'recetaId' });

Receta.hasMany(Articulo, { foreignKey: 'recetaId' });


module.exports = Articulo;