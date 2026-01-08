const CategoriaProducto = require('../../models/productos/categoriaProducto');
const { sequelize } = require('../../config/database');
const fs = require('fs');
const path = require('path');
const { Op, Sequelize } = require('sequelize');

const RUTA_IMAGENES = path.join(__dirname, '../../../public/img/productos/categorias');

const limpiarArchivo = (file) => {
    if (!file) return;
    const rutas = [path.join(RUTA_IMAGENES, file.filename), file.path];
    rutas.forEach(ruta => fs.existsSync(ruta) && fs.unlinkSync(ruta));
};

exports.getCategorias = async (req, res) => {
    try {
        const categorias = await CategoriaProducto.findAll({
            attributes: {
                include: [
                    [
                        Sequelize.literal(`(
                            SELECT COUNT(*)
                            FROM productos AS p
                            WHERE p.CategoriaId = CategoriaProducto.id
                        )`),
                        'conteoProductos'
                    ]
                ]
            },
            order: [['Categoria', 'ASC']]
        });
        res.json(categorias);
    } catch (error) {
        console.error('Error al obtener categorías:', error);
        res.status(500).json({ error: 'Error al obtener las categorías', detalles: error.message });
    }
};

exports.getCategoriaById = async (req, res) => {
    try {
        const { id } = req.query;
        const categoria = await CategoriaProducto.findByPk(id, {
            include: [{ model: CategoriaProducto, as: 'Subcategorias', required: false }]
        });

        if (!categoria) return res.status(404).json({ error: 'Categoría no encontrada' });
        res.json(categoria);
    } catch (error) {
        console.error('Error al obtener categoría:', error);
        res.status(500).json({ error: 'Error al obtener la categoría', detalles: error.message });
    }
};

exports.createCategoria = async (req, res) => {
    const t = await sequelize.transaction();
    try {
        const { Categoria, Descripcion, orden = 1, idtipoprincipal } = req.body;

        if (idtipoprincipal) {
            const padre = await CategoriaProducto.findByPk(idtipoprincipal, { transaction: t });
            if (!padre) {
                await t.rollback();
                limpiarArchivo(req.file);
                return res.status(400).json({ error: 'La categoría padre especificada no existe' });
            }
        }

        const nombreImagen = req.file ? req.file.filename : null;

        const nueva = await CategoriaProducto.create({
            Categoria,
            Descripcion,
            orden,
            idtipoprincipal,
            Imagen: nombreImagen
        }, { transaction: t });

        await t.commit();
        res.status(201).json(nueva);
    } catch (error) {
        await t.rollback();
        limpiarArchivo(req.file);
        console.error('Error al crear categoría:', error);
        res.status(500).json({ error: 'Error al crear la categoría', detalles: error.message });
    }
};

exports.updateCategoria = async (req, res) => {
    const t = await sequelize.transaction();
    try {
        const { id } = req.query;
        const { Categoria, Descripcion, orden, idtipoprincipal } = req.body;
        const categoria = await CategoriaProducto.findByPk(id, { transaction: t });
        
        if (!categoria) {
            await t.rollback();
            limpiarArchivo(req.file);
            return res.status(404).json({ error: 'Categoría no encontrada' });
        }

        if (idtipoprincipal && idtipoprincipal === id) {
            await t.rollback();
            return res.status(400).json({ error: 'Una categoría no puede ser padre de sí misma' });
        }

        if (idtipoprincipal && idtipoprincipal !== categoria.idtipoprincipal) {
            const padre = await CategoriaProducto.findByPk(idtipoprincipal, { transaction: t });
            if (!padre) {
                await t.rollback();
                limpiarArchivo(req.file);
                return res.status(400).json({ error: 'Categoría padre no existe' });
            }
        }

   
        let nombreImagen = categoria.Imagen; 

        if (req.file) {
         
            nombreImagen = req.file.filename;

         
            if (categoria.Imagen) {
                const rutaAnterior = path.join(RUTA_IMAGENES, categoria.Imagen);
                if (fs.existsSync(rutaAnterior)) {
                    fs.unlinkSync(rutaAnterior);
                }
            }
        }

        await categoria.update({
            Categoria: Categoria ?? categoria.Categoria,
            Descripcion: Descripcion ?? categoria.Descripcion,
            orden: orden ?? categoria.orden,
            idtipoprincipal,
            Imagen: nombreImagen
        }, { transaction: t });

        await t.commit();
        res.json(categoria);
    } catch (error) {
        await t.rollback();
        limpiarArchivo(req.file);
        console.error('Error al actualizar categoría:', error);
        res.status(500).json({ error: 'Error al actualizar la categoría', detalles: error.message });
    }
};

exports.deleteCategoria = async (req, res) => {
    const t = await sequelize.transaction();
    try {
        const { id } = req.query;
        const categoria = await CategoriaProducto.findByPk(id, { transaction: t });
        if (!categoria) {
            await t.rollback();
            return res.status(404).json({ error: 'Categoría no encontrada' });
        }

        const hijos = await CategoriaProducto.count({
            where: { idtipoprincipal: id },
            transaction: t
        });

        if (hijos > 0) {
            await t.rollback();
            return res.status(400).json({ error: 'No se puede eliminar una categoría con subcategorías' });
        }

        if (categoria.Imagen) {
            const ruta = path.join(RUTA_IMAGENES, categoria.Imagen);
            if (fs.existsSync(ruta)) fs.unlinkSync(ruta);
        }

        await categoria.destroy({ transaction: t });
        await t.commit();

        res.json({ message: 'Categoría eliminada correctamente' });
    } catch (error) {
        await t.rollback();
        console.error('Error al eliminar categoría:', error);
        res.status(500).json({ error: 'Error al eliminar la categoría', detalles: error.message });
    }
};
