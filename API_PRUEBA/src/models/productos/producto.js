const { DataTypes } = require('sequelize');
const {sequelize} = require('../../config/database');
const Categoria = require('./categoriaProducto');
const Receta = require('../recetas/receta')

const Producto = sequelize.define('Producto', {
  nombre: {
    type: DataTypes.STRING(100),
    allowNull: false,
    validate: {
      notEmpty: {
        msg: 'El nombre del producto es requerido'
      }
    }
  },
  codigo: {
    type: DataTypes.STRING(15),
    allowNull: true,
    unique: {
      msg: 'Este código ya está registrado'
    }
  },
  descripcion: {
    type: DataTypes.STRING(150),
    allowNull: true
  },
  precio: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: false,
    validate: {
      min: {
        args: [0],
        msg: 'El precio no puede ser negativo'
      }
    }
  },
  costo: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: false,
    validate: {
      min: {
        args: [0],
        msg: 'El costo no puede ser negativo'
      }
    }
  },
  existencia: {
    type: DataTypes.INTEGER,
    defaultValue: 0,
    validate: {
      min: {
        args: [0],
        msg: 'La existencia no puede ser negativa'
      }
    }
  },
  tipo: {
    type: DataTypes.ENUM('General', 'Elaborado', 'Combo', 'Servicio'),
    defaultValue: 'General'
},
tiempoPreparacion: {
  type: DataTypes.INTEGER,
  allowNull: true,
  defaultValue: 0
},
promocion: {
  type: DataTypes.ENUM('Activo', 'Inactivo'),
  defaultValue: 'Activo'
},
  puntoReorden: {
    type: DataTypes.INTEGER,
    defaultValue: 1,
    validate: {
      min: {
        args: [0],
        msg: 'El punto de reorden no puede ser negativo'
      }
    }
  },
  impuesto: {
    type: DataTypes.ENUM('Exento', '15%', '18%'),
    defaultValue: 'Exento'
  },
  estado: {
    type: DataTypes.ENUM('Activo', 'Inactivo'),
    defaultValue: 'Activo'
  },
  visible: {
    type: DataTypes.ENUM('Activo', 'Inactivo'),
    defaultValue: 'Activo'
  },
  CategoriaId: {
    type: DataTypes.INTEGER,
    allowNull: true
  },
precioSinImpuesto: {
  type: DataTypes.VIRTUAL,
  get() {
      let precioBase = parseFloat(this.precio) || 0;
      if (this.impuesto === 'Exento') {
          return precioBase.toFixed(2);
      } else if (this.impuesto === '15%') {
          return (precioBase / 1.15).toFixed(2);
      } else if (this.impuesto === '18%') {
          return (precioBase / 1.18).toFixed(2);
      }
      return precioBase.toFixed(2);
  },
},
isvConImpuesto: {
  type: DataTypes.VIRTUAL,
  get() {
      return (parseFloat(this.precio) - parseFloat(this.precioConImpuesto)).toFixed(2);
  },
},
precioConImpuesto: {
  type: DataTypes.VIRTUAL,
  get() {
      return this.precio;
  },
},
isvSinImpuesto: {
  type: DataTypes.VIRTUAL,
  get() {
      let precioBase = parseFloat(this.precioSinImpuesto) || 0;
      if (this.impuesto === 'Exento') {
          return (0).toFixed(2);
      } else if (this.impuesto === '15%') {
          return (precioBase * 0.15).toFixed(2);
      } else if (this.impuesto === '18%') {
          return (precioBase * 0.18).toFixed(2);
      }
      return (0).toFixed(2);
  },
},
}, {
  tableName: 'productos',
  timestamps: true
});

Categoria.hasMany(Producto, {
  foreignKey: 'CategoriaId',
  onDelete: 'SET NULL',
  onUpdate: 'CASCADE'
});

Producto.belongsTo(Categoria, {
  foreignKey: 'CategoriaId',
});

Producto.hasMany(Producto, { foreignKey: 'idprincipal' });
Producto.belongsTo(Producto, { foreignKey: 'idprincipal' });

Producto.belongsTo(Receta, { foreignKey: 'recetaId' });
Receta.hasMany(Producto, { foreignKey: 'recetaId' });

module.exports = Producto; 