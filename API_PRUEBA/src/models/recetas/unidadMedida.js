
const { DataTypes, ENUM } = require('sequelize');
const {sequelize} = require('../../config/database');

const UnidadMedida = sequelize.define('UnidadMedida', {
    nombre: {
        type: DataTypes.STRING(50),
        allowNull: false
    },
    abreviatura: {
        type: DataTypes.STRING(10),
        allowNull: false,
        unique: {
            msg: 'Esta abreviatura ya está en uso.'
        }
    },
    magnitud: {
        type: ENUM('Peso', 'Volumen', 'Cantidad Unitaria'),
        allowNull: false
    },
}, {
    tableName: 'unidades_medida',
    timestamps: true // Agrega createdAt y updatedAt
});

module.exports = UnidadMedida;