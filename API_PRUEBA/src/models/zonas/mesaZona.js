const { DataTypes } = require('sequelize');
const {sequelize} = require('../../config/database');
const Zona = require('./zona');

const Mesa = sequelize.define('Mesa', {
    zonaId: {
        type: DataTypes.INTEGER,
        allowNull: false,
        comment: 'Referencia a la zona donde está ubicada la mesa'
    },
    codigo: {
        type: DataTypes.STRING(10),
        allowNull: false,
        unique: true,
        validate: {
            notEmpty: {
                msg: "El código de mesa es requerido"
            }
        }
    },
    nombre_mostrar: {
        type: DataTypes.STRING(20),
        allowNull: true
    },
    capacidad: {
        type: DataTypes.INTEGER,
        allowNull: false,
        validate: {
            min: 1,
            notNull: {
                msg: "La capacidad es requerida"
            }
        }
    },
    ubicacion_x: {
        type: DataTypes.INTEGER,
        allowNull: true
    },
    ubicacion_y: {
        type: DataTypes.INTEGER,
        allowNull: true
    },
    estado: {
        type: DataTypes.ENUM(
            'libre', 
            'ocupada', 
            'reservada', 
            'limpieza', 
            'mantenimiento'
        ),
        defaultValue: 'libre'
    },
    habilitado: {  
        type: DataTypes.ENUM('habilitada', 'deshabilitada'),
        defaultValue: 'habilitada'
    },
    notas: {
        type: DataTypes.TEXT,
        allowNull: true
    }
}, {
    tableName: 'mesas',
    timestamps: false,
    freezeTableName: true
});

Mesa.belongsTo(Zona, {
    foreignKey: 'zonaId'
});

Zona.hasMany(Mesa, {
    foreignKey: 'zonaId'
});

module.exports = Mesa;