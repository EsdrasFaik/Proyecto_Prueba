const { validationResult } = require('express-validator');
const argon2 = require('argon2');
const Cliente = require('../../models/clientes/cliente');
const ClienteTelefono = require('../../models/clientes/clienteTelefono');
const ClienteDireccion = require('../../models/clientes/clienteDireccion');
const MeseroTelefono = require('../../models/meseros/meseroTelefono');
const MeseroDireccion = require('../../models/meseros/meseroDireccion');
const Empleado = require('../../models/empleados/empleado');
const EmpleadoTelefono = require('../../models/empleados/empleadoTelefono');
const EmpleadoDireccion = require('../../models/empleados/empleadoDireccion');
const Usuario = require('../../models/usuarios/usuario');
const Mesero = require('../../models/meseros/mesero')
const Cargo = require('../../models/empleados/empleadoCargo');
const UsuarioAcceso = require('../../models/usuarios/usuarioAcceso');
const { sequelize } = require('../../config/database');
const { Op } = require('sequelize');

const { enviarCorreo } = require('../../libs/email');
const crypto = require('crypto');
const { firmarToken } = require('../../middlewares/auth');

const generarPin = () => {
  return crypto.randomBytes(3).toString('hex').slice(0, 6);
}
// Obtener todos los usuarios de los clientes
exports.getUsuariosClientes = async (req, res) => {
  try {
    const usuario = await Usuario.findAll({
      include: {
        model: Cliente,
        include: [
          {
            model: ClienteTelefono,
            atributes: ['telefono']
          },
          {
            model: ClienteDireccion,
            atributes: ['direccion']
          }
        ]
      },
      atributes: ['id', 'nombre', 'correo', 'estado', 'createdAt', 'updatedAt'],
      where: {
        tipoUsuario: 'Cliente'
      }
    });
    res.json(usuario);
  } catch (error) {
    res.status(500).json({ error: 'Error al obtener los usuarios de los clientes' });
  }
};
// Obtener todos los usuarios de los empleados
exports.getUsuariosEmpleados = async (req, res) => {
  try {
    const usuario = await Usuario.findAll({
      include: {
        model: Empleado,
        include: [
          {
            model: EmpleadoTelefono,
            atributes: ['telefono']
          },
          {
            model: EmpleadoDireccion,
            atributes: ['direccion']
          }
        ]
      },
      atributes: ['id', 'nombre', 'correo', 'estado', 'createdAt', 'updatedAt'],
      where: {
        tipoUsuario: 'Empleado'
      }
    });
    res.json(usuario);
  } catch (error) {
    res.status(500).json({ error: 'Error al obtener los usuarios de los empleados' });
  }
};
// Obtener todos los usuarios de los clientes
exports.getUsuariosClientesEstado = async (req, res) => {
  try {
    const { estado } = req.query;
    const usuario = await Usuario.findAll({
      include: {
        model: Cliente,
        include: [
          {
            model: ClienteTelefono,
            atributes: ['telefono']
          },
          {
            model: ClienteDireccion,
            atributes: ['direccion']
          }
        ]
      },
      atributes: ['id', 'nombre', 'correo', 'estado', 'createdAt', 'updatedAt'],
      where: {
        tipoUsuario: 'Cliente',
        estado
      }
    });
    res.json(usuario);
  } catch (error) {
    res.status(500).json({ error: 'Error al obtener los usuarios de los clientes' });
  }
};
// Obtener todos los usuarios de los empleados
exports.getUsuariosEmpleadosEstado = async (req, res) => {
  try {
    const { estado } = req.query;
    const usuario = await Usuario.findAll({
      include: {
        model: Empleado,
        include: [
          {
            model: EmpleadoTelefono,
            atributes: ['telefono']
          },
          {
            model: EmpleadoDireccion,
            atributes: ['direccion']
          }
        ]
      },
      atributes: ['id', 'nombre', 'correo', 'estado', 'createdAt', 'updatedAt'],
      where: {
        tipoUsuario: 'Empleado',
        estado
      }
    });
    res.json(usuario);
  } catch (error) {
    res.status(500).json({ error: 'Error al obtener los usuarios de los empleados' });
  }
};
// Actualizar la contrasena
exports.updateContrasena = async (req, res) => {
  // Validar entrada de datos
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json(errors.array());
  }

  try {
    const { filtro } = req.query;
    const { contrasena, pin } = req.body;

    const usuario = await Usuario.findOne({
      where: {
        [Op.or]: [
          { nombre: { [Op.like]: filtro } },
          { correo: { [Op.like]: filtro } }
        ]
      }
    });
    if (!usuario) {
      return res.status(404).json({ error: 'Usuario no encontrado' });
    }
    else if (usuario.pin != pin) {
      return res.status(404).json({ error: 'El pin no corresponde' });
    }
    const hash = await argon2.hash(contrasena, {
      type: argon2.argon2id,
      memoryCost: 2 ** 16, // 64MB
      timeCost: 4,
      parallelism: 2,
    });
    await usuario.update({ contrasena: hash });
    res.json({ message: 'Usuario actualizado correctamente' });
  } catch (error) {
    res.status(500).json({ error: 'Error al actualizar el usuario' });
  }
};
// Actualizar la contrasena
exports.updateContrasena = async (req, res) => {
  // Validar entrada de datos
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json(errors.array());
  }

  try {
    const { correo, contrasena, pin } = req.body;

    const usuario = await Usuario.findOne({
      where: {
        correo: correo.trim()
      }
    });
    if (!usuario) {
      return res.status(404).json({ error: 'Usuario no encontrado' });
    }
    else if (usuario.pin != pin) {
      return res.status(404).json({ error: 'El pin no corresponde' });
    }
    const hash = await argon2.hash(contrasena, {
      type: argon2.argon2id,
      memoryCost: 2 ** 16, // 64MB
      timeCost: 4,
      parallelism: 2,
    });
    await usuario.update({ contrasena: hash });
    res.json({ message: 'Usuario actualizado correctamente' });
  } catch (error) {
    res.status(500).json({ error: 'Error al actualizar el usuario' });
  }
};
// Generar PIN de recuperacion de contrasena
exports.recuperarContrasena = async (req, res) => {
  // Validar entrada de datos
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json(errors.array());
  }

  try {
    const { correo } = req.body;

    const usuario = await Usuario.findOne({
      where: {
        [Op.or]: [
          { correo: { [Op.like]: correo.trim() } }
        ]
      }
    });
    if (!usuario) {
      return res.status(404).json({ error: 'Usuario no encontrado' });
    }
    const nuevoPin = generarPin();
    await usuario.update({ pin: nuevoPin });
    enviarCorreo({
      para: correo,
      asunto: 'Recuperación de Contraseña - Sistema SIGVES',
      descripcion: 'Correo enviado para la recuperación de la contraseña',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 30px; border: 1px solid #ddd; border-radius: 10px;">
          <h1 style="color: #333; text-align: center; font-size: 26px;">Recuperación de Contraseña</h1>
          <p style="font-size: 18px; color: #333;">Hola,</p>
          <p style="font-size: 18px; color: #555;">Recibimos una solicitud de recuperación de contraseña para tu cuenta en el sistema SIGVES. Usa el código PIN que se muestra a continuación para completar el proceso:</p>
          <div style="text-align: center; margin: 30px 0;">
            <span style="font-size: 32px; color: #007bff; font-weight: bold; letter-spacing: 3px; border: 2px dashed #007bff; padding: 10px 20px; border-radius: 8px;">${nuevoPin}</span>
          </div>
          <p style="font-size: 18px; color: #555;">Este código es válido por tiempo limitado. Si no realizaste esta solicitud, puedes ignorar este correo de manera segura.</p>
          <p style="font-size: 18px; color: #333;">Gracias,</p>
          <p style="font-size: 18px; font-weight: bold; color: #333;">Equipo de Soporte de SIGVES</p>
        </div>
      `
    });
    res.json({ message: 'Correo enviado correctamente', correo });
  } catch (error) {
    res.status(500).json({ error: 'Error al actualizar el usuario' });
    console.log(error);
  }
};
//Inicio de sesion
exports.InicioSesion = async (req, res) => {
  // Validar entrada de datos
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json(errors.array());
  }

  try {
    const { login, contrasena } = req.body;

    const usuario = await Usuario.findOne({
      attributes: ['nombre', 'tipoUsuario', 'correo', 'contrasena'],
      include: [
        {
          model: Cliente,
          attributes: ['id','rtn','identidad','nombreCompleto', 'primerNombre', 'segundoNombre', 'primerApellido', 'segundoApellido', 'imagen', 'genero'],
          include: [
            { model: ClienteTelefono, attributes: ['telefono'] },
            { model: ClienteDireccion, attributes: ['direccion', 'longitud', 'latitud'] }
          ]
        },
        {
          model: Mesero,
          attributes: ['id','rtn','identidad','nombreCompleto', 'primerNombre', 'segundoNombre', 'primerApellido', 'segundoApellido', 'imagen', 'genero'],
          include: [
            { model: MeseroTelefono, attributes: ['telefono'] },
            { model: MeseroDireccion, attributes: ['direccion', 'longitud', 'latitud'] }
          ]
        },
        {
          model: Empleado,
          attributes: ['id', 'rtn', 'identidad', 'nombreCompleto', 'primerNombre', 'segundoNombre', 'primerApellido', 'segundoApellido', 'imagen', 'genero', 'cargoId'],
          include: [
            {
              model: Cargo,
              attributes: ['nombre_cargo']
            },
            {
              model: EmpleadoTelefono,
              attributes: ['telefono']
            },
            {
              model: EmpleadoDireccion,
              attributes: ['direccion', 'longitud', 'latitud']
            }
          ]
        },
        {
          model: UsuarioAcceso,
          attributes: ['ruta', 'permisos', 'estado'],
          required: false // Se incluye solo si existe (para empleados)
        }
      ],
      where: {
        [Op.or]: [
          { correo: { [Op.like]: login } },
          { nombre: { [Op.like]: login } },
        ],
        estado: 'Activo'
      }
    });
    if (!usuario) {
      return res.status(404).json({ error: 'Usuario o contrasena es incorrecto' });
    }
    if (await argon2.verify(usuario.contrasena, contrasena)) {
      let datoPersonales;
      
      // Determinar los datos personales según el tipo de usuario
      if (usuario.tipoUsuario === 'Cliente') {
        datoPersonales = usuario.Clientes[0];
      } else if (usuario.tipoUsuario === 'Mesero') {
        datoPersonales = usuario.Meseros[0];
      } else if (usuario.tipoUsuario === 'Empleado') {
        datoPersonales = usuario.Empleados[0];
      } else if (usuario.tipoUsuario === 'Cocina') {
        datoPersonales = usuario.Empleados[0];
      }
      
      
    
      const Usuario = {
        login: usuario.nombre,
        tipo: usuario.tipoUsuario,
        correo: usuario.correo,
        datoPersonales: datoPersonales  // Mantenemos el nombre esperado por el frontend
      };
    
      if (usuario.tipoUsuario === 'Empleado') {
        Usuario.accesos = usuario.UsuarioAccesos;
      }
      
      const Token = firmarToken(usuario); 
      return res.json({ Token, Usuario });
    } else {
      return res.json({ error: 'Usuario o contrasena es incorrecto' });
    }
  } catch (error) {
    res.status(500).json({ error: 'Error al momento de iniciar sesion' });
  }

};