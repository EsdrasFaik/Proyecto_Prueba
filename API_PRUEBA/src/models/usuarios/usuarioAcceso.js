const { DataTypes } = require('sequelize');
const {sequelize} = require('../../config/database');
const Usuario = require('./usuario');

const UsuariosAccesos = sequelize.define('UsuarioAcceso', {
    ruta: {
        type: DataTypes.STRING(500),
        allowNull: false,
        validate: {
            notEmpty:{msg:"Debe escribir una ruta de acceso"}
        }
    },
    permisos: {
        type: DataTypes.STRING(500),
        allowNull: false,
        defaultValue:"Listar,Guardar,Editar"
    },
    estado: {
        type: DataTypes.ENUM('Activo', 'Bloqueado'),
        defaultValue: 'Activo'
    }
}, {
    tableName: 'Usuarios_accesos'
});
//Relaciones
Usuario.hasMany(UsuariosAccesos, { foreignKey: 'usuarioId' });
UsuariosAccesos.belongsTo(Usuario, { foreignKey: 'usuarioId' });

module.exports = UsuariosAccesos;