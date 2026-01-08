const { DataTypes } = require('sequelize');
const {sequelize} = require('../../config/database');
const Usuario = require('../usuarios/usuario');
const Cargo = require('./empleadoCargo');

const Empleado = sequelize.define('Empleado', {
    primerNombre: {
        type: DataTypes.STRING(50),
        allowNull: false,
    },
    segundoNombre: {
        type: DataTypes.STRING(50),
        allowNull: true,
    },
    primerApellido: {
        type: DataTypes.STRING(50),
        allowNull: false,
    },
    segundoApellido: {
        type: DataTypes.STRING(50),
        allowNull: true,
    },
    correo: {
        type: DataTypes.STRING,
        allowNull: false,
        unique: true,
        validate: {
            isEmail: true,
        },
    },
    rtn: {
        type: DataTypes.STRING,
        allowNull: true,
    },
    identidad: {
        type: DataTypes.STRING,
        allowNull: true,
    },
    imagen: {
        type: DataTypes.STRING,
        allowNull: true,
    },
    nombreCompleto: {
        type: DataTypes.VIRTUAL,
        get() {
            return `${this.primerNombre} ${this.segundoNombre ? this.segundoNombre : ''} ${this.primerApellido} ${this.segundoApellido ? this.segundoApellido : ''}`;
        },
        set(value) {
            throw new Error('No se puede cargar el nombre completo');
        },
    },
    genero: {
        type: DataTypes.ENUM('Masculino', 'Femenino'),
        allowNull: true,
    },
}, {
    tableName: 'empleados',
    timestamps: true,
});

// Relaciones
Usuario.hasMany(Empleado, { foreignKey: 'usuarioId' });
Empleado.belongsTo(Usuario, { foreignKey: 'usuarioId' });

Cargo.hasMany(Empleado, { foreignKey: 'cargoId' });
Empleado.belongsTo(Cargo, { foreignKey: 'cargoId' });

module.exports = Empleado;
