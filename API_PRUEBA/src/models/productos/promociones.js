const { DataTypes } = require('sequelize');
const {sequelize} = require('../../config/database');


const Promocion = sequelize.define('Promocion', {
    nombre: {
        type: DataTypes.STRING(60),
        allowNull: false,
        validate: {
            notEmpty: {
                msg: "El nombre de la promoción es requerido"
            }
        }
    },
    descripcion: {
        type: DataTypes.TEXT,
        allowNull: true
    },
    tipo: {
        type: DataTypes.ENUM('Descuento', 'Combo', '2x1', 'Cantidad'),
        allowNull: false
    },
    fecha_inicio: {
        type: DataTypes.DATE,
        allowNull: true
    },
    fecha_fin: {
        type: DataTypes.DATE,
        allowNull: true
    },
    dias: {
        type: DataTypes.STRING(500),
        allowNull: false,
        defaultValue:"Lunes,Martes,Miercoles,Jueves,Viernes,Sabado,Domingo"
    },
    hora_inicio: {
        type: DataTypes.TIME,
        allowNull: true
    },
    hora_fin: {
        type: DataTypes.TIME,
        allowNull: true
    },
    max_usos: {
        type: DataTypes.INTEGER,
        allowNull: true,
        comment: 'Límite de usos total'
    },
    max_usos_por_cliente: {
        type: DataTypes.INTEGER,
        allowNull: true
    },
    estado: {
        type: DataTypes.ENUM('Activa', 'Inactiva', 'Agotada'),
        defaultValue: 'Activa'
    }
}, {
    tableName: 'promociones',
    timestamps: false,
});

module.exports = Promocion;