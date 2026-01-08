const { DataTypes } = require('sequelize');
const {sequelize} = require('../../config/database');

const Zona = sequelize.define('Zona', {
    nombre: {
        type: DataTypes.STRING(30),
        allowNull: false,
        validate: {
            notEmpty: {
                msg: "El nombre de la zona es requerido"
            }
        }
    },
    descripcion: {
        type: DataTypes.STRING(100),
        allowNull: true
    },
    imagen: {
        type: DataTypes.STRING(50),
        allowNull: true
    },
    estado: {
        type: DataTypes.ENUM('habilitada', 'deshabilitada', 'mantenimiento'),
        defaultValue: 'habilitada'
    },
    capacidad_maxima: {
        type: DataTypes.INTEGER,
        allowNull: true,
        comment: 'Total de comensales que puede albergar la zona',
        validate: {
            min: 1
        }
    },
    orden_visualizacion: {
        type: DataTypes.INTEGER,
        defaultValue: 1,
        validate: {
            min: 1
        }
    }
}, {
    tableName: 'zonas',
    timestamps: false
});

module.exports = Zona;