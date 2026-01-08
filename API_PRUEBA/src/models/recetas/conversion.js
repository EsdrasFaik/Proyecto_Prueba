const { DataTypes } = require('sequelize');
const {sequelize} = require('../../config/database');
const UnidadMedida = require('./unidadMedida'); // Asegúrate que la ruta sea correcta

const Conversion = sequelize.define('Conversion', {

    factor: {
        type: DataTypes.DOUBLE, 
        allowNull: false
    }
}, {
    tableName: 'conversiones',
    timestamps: true 
});

UnidadMedida.hasMany(Conversion, {
    foreignKey: 'unidadOrigenId',
    as: 'unidadOrigen'
});

Conversion.belongsTo(UnidadMedida, {
    foreignKey: 'unidadOrigenId',
    as: 'unidadOrigen'
});

UnidadMedida.hasMany(Conversion, {
    foreignKey: 'unidadDestinoId',
    as: 'unidadDestino' 
});

Conversion.belongsTo(UnidadMedida, {
    foreignKey: 'unidadDestinoId',
    as: 'unidadDestino' 
});


module.exports = Conversion;