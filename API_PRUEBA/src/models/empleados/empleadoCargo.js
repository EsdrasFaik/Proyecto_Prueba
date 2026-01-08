const { DataTypes } = require('sequelize');
const {sequelize} = require('../../config/database'); // Importa la instancia de Sequelize

const Cargo = sequelize.define('Cargo', {
    nombre_cargo: {
        type: DataTypes.STRING(50),
        allowNull: false,
    },
    estado: {
        type: DataTypes.ENUM('Activo', 'Inactivo'),
        defaultValue: 'Activo'
    }
}, {
    tableName: 'empleado_cargos',
    timestamps: true,
});

module.exports = Cargo;
