const { DataTypes } = require('sequelize');
const {sequelize} = require('../../config/database');
const UnidadMedida = require('./unidadMedida');

const Receta = sequelize.define('Receta', {
    nombre: {
        type: DataTypes.STRING(100),
        allowNull: false
    },
    tipo: {
        type: DataTypes.ENUM('FINAL', 'SUBRECETA'),
        allowNull: false
    },
    instrucciones: {
        type: DataTypes.TEXT,
        allowNull: true
    },
    cantidad: {
        type: DataTypes.DECIMAL(10, 2),
        allowNull: false
    }
}, {
    tableName: 'recetas',
    timestamps: true
});

Receta.belongsTo(UnidadMedida, { foreignKey: 'unidadMedidaId' });
UnidadMedida.hasMany(Receta, { foreignKey: 'unidadMedidaId' });

module.exports = Receta;