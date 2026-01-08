import { AxiosPrivado } from "../axios/Axios";
import { mostraAlertaError, mostraAlertaOk, mostraAlertaPersonalizada } from "../alerts/sweetAlert";
import { ArticulosEditar } from '../../configuracion/apiUrls'; // Solo necesitamos ArticulosEditar

// Tu función convertirUnidad se mantiene exactamente igual
const convertirUnidad = (cantidad, unidadOrigenId, unidadDestinoId, listaUnidades, listaConversiones) => {
    const origenIdNum = parseInt(unidadOrigenId);
    const destinoIdNum = parseInt(unidadDestinoId);

    if (origenIdNum === destinoIdNum) {
        return parseFloat(cantidad);
    }

    if (isNaN(parseFloat(cantidad)) || isNaN(origenIdNum) || isNaN(destinoIdNum)) {
        console.error('Error en los parámetros de entrada de convertirUnidad:', { cantidad, unidadOrigenId, unidadDestinoId });
        return null;
    }

    const unidadOrigen = listaUnidades.find(u => u.id === origenIdNum);
    const unidadDestino = listaUnidades.find(u => u.id === destinoIdNum);

    if (!unidadOrigen || !unidadDestino) {
        console.error('Una o ambas unidades no fueron encontradas en la lista de unidades para conversión.');
        return null;
    }

    const adj = new Map();
    listaConversiones.forEach(c => {
        const idOrigen = parseInt(c.unidadOrigenId);
        const idDestino = parseInt(c.unidadDestinoId);
        const factor = parseFloat(c.factor);

        if (isNaN(idOrigen) || isNaN(idDestino) || isNaN(factor) || factor === 0) return;

        if (!adj.has(idOrigen)) adj.set(idOrigen, []);
        adj.get(idOrigen).push({ targetId: idDestino, factor: factor });

        if (!adj.has(idDestino)) adj.set(idDestino, []);
        adj.get(idDestino).push({ targetId: idOrigen, factor: 1 / factor });
    });

    const queue = [{ id: origenIdNum, factores: [] }];
    const visited = new Set([origenIdNum]);

    while (queue.length > 0) {
        const { id: currentId, factores: currentFactores } = queue.shift();

        if (currentId === destinoIdNum) {
            let resultado = parseFloat(cantidad);
            currentFactores.forEach(f => { resultado *= f; });
            return resultado;
        }

        const neighbors = adj.get(currentId) || [];
        for (const neighbor of neighbors) {
            if (!visited.has(neighbor.targetId)) {
                visited.add(neighbor.targetId);
                const nuevosFactores = [...currentFactores, neighbor.factor];
                queue.push({ id: neighbor.targetId, factores: nuevosFactores });
            }
        }
    }
    console.error(`No se encontró un camino de conversión entre '${unidadOrigen.nombre}' y '${unidadDestino.nombre}'. Revisa tus reglas de conversión.`);
    return null;
};


export const prepararProducto = async (productoDelPedido, cantidadDelDetallePedido, listaUnidades, listaConversiones, refrescarListaArticulos) => {
    // productoDelPedido es el objeto Producto (ej. "Pizza")
    // cantidadDelDetallePedido es la cantidad de ese producto en el detalle del pedido (ej. 1)

    // Recopilar todos los productos elaborados (el producto principal o componentes del combo)
    // cuyas recetas necesitan ser procesadas.
    let productosElaboradosConReceta = [];
    if (productoDelPedido.tipo === 'Combo' && productoDelPedido.Combos) {
        productoDelPedido.Combos.forEach(comboComponent => {
            // Asegúrate de que el componente también sea "Elaborado" y tenga Receta
            if (comboComponent.ProductoComponente.tipo === 'Elaborado' && comboComponent.ProductoComponente.Recetum) {
                productosElaboradosConReceta.push({
                    productData: comboComponent.ProductoComponente,
                    // Multiplica la cantidad del combo por la cantidad del componente en el combo
                    // por la cantidad del combo en el detalle del pedido
                    quantityToProcess: comboComponent.cantidad * cantidadDelDetallePedido
                });
            }
        });
    } else if (productoDelPedido.tipo === 'Elaborado' && productoDelPedido.Recetum) {
        productosElaboradosConReceta.push({
            productData: productoDelPedido,
            quantityToProcess: cantidadDelDetallePedido // Cantidad del producto elaborado en este detalle del pedido
        });
    } else {
        // No es un producto elaborado o no tiene receta, no hay insumos que consumir
        return { success: true, ingredientesInsuficientes: [] };
    }


    const allIngredientesInsuficientes = [];
    const allIngredientesSinConversion = [];
    const updatesParaArticulos = []; // Solo para Articulos/Insumos

    for (const item of productosElaboradosConReceta) {
        const { productData, quantityToProcess } = item;
        const receta = productData.Recetum;

        if (!receta || !receta.DetalleReceta || receta.DetalleReceta.length === 0) {
            console.warn(`Producto "${productData.nombre}" es elaborado pero no tiene receta o detalles de receta. No se consumirán insumos.`);
            continue;
        }

        // Si la receta tiene una 'cantidad' base (ej. una receta produce 1 pizza),
        // y se piden 2 pizzas, necesitas el doble de insumos.
        const cantidadBaseReceta = parseFloat(receta.cantidad); // Cuánto produce la receta base
        if (cantidadBaseReceta === 0) {
            console.warn(`Receta para "${productData.nombre}" tiene cantidad base de 0, no se consumirán insumos.`);
            continue;
        }

        for (const detalleReceta of receta.DetalleReceta) {
            const cantidadRequeridaReceta = parseFloat(detalleReceta.cantidad); // Cantidad de este insumo para la receta base
            const unidadRecetaId = detalleReceta.UnidadMedidaId;
            const ingredienteInventario = detalleReceta.Articulo; // El objeto Articulo completo

            if (!ingredienteInventario || !ingredienteInventario.UnidadMedida) {
                console.error("Ingrediente o unidad de medida de inventario faltante para detalle:", detalleReceta);
                mostraAlertaError("Error de datos", `Faltan datos de unidad para el ingrediente de la receta.`);
                return { success: false, ingredientesInsuficientes: [] };
            }
            const unidadInventarioId = ingredienteInventario.UnidadMedida.id;

            const unidadReceta = listaUnidades.find(u => u.id === unidadRecetaId);
            const unidadInventario = listaUnidades.find(u => u.id === unidadInventarioId);

            if (!unidadReceta || !unidadInventario) {
                allIngredientesSinConversion.push(
                    `Unidad(es) no encontradas para ${ingredienteInventario.nombre} (requerida: ${unidadRecetaId}, inventario: ${unidadInventarioId}).`
                );
                continue;
            }

            // Cantidad de insumo convertida a la unidad de inventario para UNA unidad del producto elaborado
            const cantidadConvertidaParaUnaUnidadElaborada = convertirUnidad(cantidadRequeridaReceta, unidadRecetaId, unidadInventarioId, listaUnidades, listaConversiones);

            if (cantidadConvertidaParaUnaUnidadElaborada === null) {
                allIngredientesSinConversion.push(
                    `No se puede convertir ${unidadReceta.nombre} (${unidadReceta.abreviatura}) → ` +
                    `${unidadInventario.nombre} (${unidadInventario.abreviatura}) para "${ingredienteInventario.nombre}" (para ${productData.nombre}).`
                );
                continue;
            }

            // Cantidad TOTAL de insumo necesaria para la cantidad de productos en el pedido
            const totalCantidadNecesariaIngrediente = cantidadConvertidaParaUnaUnidadElaborada * quantityToProcess;

            const existenciaActual = parseFloat(ingredienteInventario.existencia);
            let cantidadADescontar = totalCantidadNecesariaIngrediente;
            let insuficiente = false;

            if (existenciaActual < totalCantidadNecesariaIngrediente) {
                insuficiente = true;
                allIngredientesInsuficientes.push({
                    nombre: ingredienteInventario.nombre,
                    existenciaActual: existenciaActual,
                    cantidadRequerida: totalCantidadNecesariaIngrediente,
                    unidad: unidadInventario.abreviatura
                });
                cantidadADescontar = existenciaActual; // Consumir solo lo disponible
            }

            updatesParaArticulos.push({
                id: ingredienteInventario.id,
                nombre: ingredienteInventario.nombre,
                oldExistencia: existenciaActual,
                cantidadADescontar: cantidadADescontar,
                newExistencia: Math.max(0, existenciaActual - cantidadADescontar),
                datosCompletos: ingredienteInventario, // El Articulo completo para la API
                insuficiente: insuficiente
            });
        }
    }

    if (allIngredientesSinConversion.length > 0) {
        const mensajeError = [
            "Faltan Reglas de Conversión para ingredientes:",
            ...allIngredientesSinConversion,
            "Verifique las reglas de conversión en el sistema."
        ].join('\n');
        mostraAlertaError("Problemas de Conversión", mensajeError);
        return { success: false, ingredientesInsuficientes: [] };
    }

    // --- Paso de Confirmación ---
    let confirmationTitle = `Confirmar preparación de ${productoDelPedido.nombre}`;
    let confirmationMessage = [`Se consumirán insumos para ${cantidadDelDetallePedido}x "${productoDelPedido.nombre}".`];
    let confirmationIcon = "question";

    if (allIngredientesInsuficientes.length > 0) {
        confirmationTitle = "Advertencia: Insumos insuficientes";
        confirmationMessage.push("\nLos siguientes insumos serán consumidos hasta 0 o menos:");
        allIngredientesInsuficientes.forEach(ing => {
            confirmationMessage.push(
                `- ${ing.nombre}: Disponible ${ing.existenciaActual.toFixed(3)} ${ing.unidad}, Requerido ${ing.cantidadRequerida.toFixed(3)} ${ing.unidad}`
            );
        });
        confirmationMessage.push("\n¿Desea continuar de todos modos?");
        confirmationIcon = "warning";
    } else {
        confirmationMessage.push("\nInsumos a descontar:");
        // Agrupar cantidades si el mismo insumo es usado por múltiples componentes dentro de un combo
        const aggregatedConsumptions = {};
        updatesParaArticulos.forEach(item => {
            if (!aggregatedConsumptions[item.id]) {
                aggregatedConsumptions[item.id] = { ...item };
            } else {
                aggregatedConsumptions[item.id].cantidadADescontar += item.cantidadADescontar;
                // Asumimos que newExistencia es el resultado final después de todas las deducciones para este Articulo
                aggregatedConsumptions[item.id].newExistencia = item.newExistencia;
            }
        });

        Object.values(aggregatedConsumptions).forEach(calc => {
            const unidadArticulo = listaUnidades.find(u => u.id === calc.datosCompletos.UnidadMedidaId);
            const abreviatura = unidadArticulo ? unidadArticulo.abreviatura : '';
            confirmationMessage.push(
                `- ${calc.cantidadADescontar.toFixed(3)} ${abreviatura} de ${calc.datosCompletos.nombre}`
            );
        });
    }

    const confirmed = await new Promise(resolve => {
        mostraAlertaPersonalizada({
            titulo: confirmationTitle,
            mensaje: confirmationMessage.join('\n'),
            icono: confirmationIcon,
            textoConfirmacion: "Sí, continuar",
            accion: (res) => resolve(res)
        });
    });

    if (!confirmed) {
        return { success: false, ingredientesInsuficientes: [] };
    }

    try {
        const promesasActualizacion = [];

        // Enviar actualizaciones SOLO para los INSUMOS (Articulos)
        for (const item of updatesParaArticulos) {
            promesasActualizacion.push(
                AxiosPrivado.put(`${ArticulosEditar}${item.id}`, {
                    ...item.datosCompletos, // Enviar todos los datos existentes del Articulo
                    existencia: item.newExistencia // Solo actualizar la existencia
                })
            );
        }

        await Promise.all(promesasActualizacion);

        mostraAlertaOk("¡Insumos consumidos!", "El inventario de insumos ha sido actualizado correctamente.");
        refrescarListaArticulos(); // Refresca la lista global de artículos/insumos

        return { success: true, ingredientesInsuficientes: allIngredientesInsuficientes.map(i => i.nombre) };

    } catch (error) {
        console.error("Error al consumir insumos:", error.response || error);
        mostraAlertaError(
            "Error al actualizar inventario de insumos",
            error.response?.data?.message || "Por favor revise la consola para más detalles."
        );
        return { success: false, ingredientesInsuficientes: allIngredientesInsuficientes.map(i => i.nombre) };
    }
};