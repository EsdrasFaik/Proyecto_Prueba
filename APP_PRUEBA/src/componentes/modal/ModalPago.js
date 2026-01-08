import moment from "moment";
import { useEffect, useState } from "react";
import { Button, Modal } from "react-bootstrap";
import { useNavigate } from "react-router-dom";
import { VentaGuardar } from "../../configuracion/apiUrls";
import { mostraAlertaError, mostraAlertaOk, mostraAlertaPreguntaFacturaccion } from "../alerts/sweetAlert";
import { AxiosPublico } from "../axios/Axios";

const ModalPago = ({ Total, tipoPago, pago, setPago, resetVenta}) => {
    const navigate = useNavigate();
    const [venta, setVenta] = useState({});
    const [factura, setFactura] = useState({});
    const [verModal, setVerModal] = useState(false);
    const [efectivo, setEfectivo] = useState(0);
    const [totalRecibido, setTotalRecibido] = useState(0)
    const [pos, setPos] = useState(0);
    const [pos1, setPos1] = useState(0);
    const [pos2, setPos2] = useState(0);
    const [referenciaPos1, setReferenciaPos1] = useState("");
    const [referenciaPos2, setReferenciaPos2] = useState("");
    const [cuenta1, setCuenta1] = useState(0);
    const [cuenta2, setCuenta2] = useState(0);
    const [cuenta3, setCuenta3] = useState(0);
    const [cuenta4, setCuenta4] = useState(0);
    const [cuenta5, setCuenta5] = useState(0);
    const [cuenta6, setCuenta6] = useState(0);
    const [referenciaCuenta1, setReferenciaCuenta1] = useState("");
    const [referenciaCuenta2, setReferenciaCuenta2] = useState("");
    const [referenciaCuenta3, setReferenciaCuenta3] = useState("");
    const [referenciaCuenta4, setReferenciaCuenta4] = useState("");
    const [referenciaCuenta5, setReferenciaCuenta5] = useState("");
    const [referenciaCuenta6, setReferenciaCuenta6] = useState("");
    const [transferencias, setTransferencias] = useState(0);
    const [documento, setDocumento] = useState('FA');
    const cerrarModal = () => setVerModal(false);
    const [cambio, setCambio] = useState(0);

    const buscarNumeroFactura = (lista) => {
        var n = 0;
        if (lista.length > 0) {
            lista.forEach(f => {
                n = f.numero
            })
        }
        return n;
    };

    const buscarNumeroRecibo = (lista) => {
        var n = 0;
        console.log(lista)
        if (lista) {
            lista.forEach(f => {
                n = f.id
            })
        }
        return n;
    };
    const accion = (r) => {
        setPago(prev => ({
            ...prev,
            documento: r ? "FA" : "RE",
            numero: r ? buscarNumeroFactura(prev.facturas) : buscarNumeroRecibo(prev.recibos)
        }));
        setVerModal(true); // Mostrar modal
    };
    const ver = () => {
        mostraAlertaPreguntaFacturaccion(accion, "Que desea generar?");
        
    };

    const [datosPago, setDatosPago] = useState({
        pago: Total,
        recibido: totalRecibido,
        tipo: tipoPago, // Usar "PR" para efectivo en lugar de "Efectivo"
        documento: 'FA',
        efectivo: { monto: "500" },
        transferencia: [
            { monto: 1000, referencia: "900700027760", cuentumId: 1 }
        ],
        tarjeta: [
            { monto: 700, referencia: "900700027760", poId: 1 }
        ],
    });

    useEffect(() => {
    }, [pago]);

    useEffect(() => {
        //pagoCuota
        //CrearTabla();
    }, []);
    useEffect(() => {
        setPos(parseFloat(pos1) + parseFloat(pos2));
    }, [pos1, pos2]);

    useEffect(() => {
        setTransferencias(parseFloat(cuenta1) + parseFloat(cuenta2) + parseFloat(cuenta3) + parseFloat(cuenta4) + parseFloat(cuenta5) + parseFloat(cuenta6));
    }, [cuenta1, cuenta2, cuenta3, cuenta4, cuenta5, cuenta6]);

    useEffect(() => {
        const r = parseFloat(pos) + parseFloat(transferencias) + parseFloat(efectivo)
        setTotalRecibido(r);
    }, [pos, transferencias, efectivo]);

    useEffect(() => {
        actualizarListaPagos();
    }, [referenciaCuenta1, referenciaCuenta2, referenciaCuenta3, referenciaCuenta4, referenciaCuenta5, referenciaCuenta6, referenciaPos1, referenciaPos2]);

    useEffect(() => {
        actualizarListaPagos();
    }, [totalRecibido]);

    const actualizarListaPagos = () => {
        let tipoPagoValido = "Efectivo"; // Valor por defecto

        if (totalRecibido > 0) {
            if (parseFloat(efectivo) > 0 && transferencias === 0 && pos === 0) {
                tipoPagoValido = "Efectivo";
            } else if (transferencias > 0 && pos === 0) {
                tipoPagoValido = "Transferencia";
            } else if (pos > 0 && transferencias === 0) {
                tipoPagoValido = "Tarjeta";
            } else {
                tipoPagoValido = "Efectivo"; // Si hay mezcla, mantener efectivo por defecto
            }
        }
        let nPago = {
            pago: Total,
            recibido: totalRecibido,
            tipo: tipoPagoValido, // Solo "Efectivo", "Transferencia" o "Tarjeta"
            documento: documento,
            fecha: moment().format("YYYY-MM-DD"),
            efectivo: parseFloat(efectivo) > 0 ? [{ monto: parseFloat(efectivo) }] : [],
        };
        let listaTransferencias = [];
        if (cuenta1 > 0) listaTransferencias.push({ monto: cuenta1, referencia: referenciaCuenta1, cuentumId: 1 });
        if (cuenta2 > 0) listaTransferencias.push({ monto: cuenta2, referencia: referenciaCuenta2, cuentumId: 2 });
        if (cuenta3 > 0) listaTransferencias.push({ monto: cuenta3, referencia: referenciaCuenta3, cuentumId: 3 });
        if (cuenta4 > 0) listaTransferencias.push({ monto: cuenta4, referencia: referenciaCuenta4, cuentumId: 4 });
        if (cuenta5 > 0) listaTransferencias.push({ monto: cuenta5, referencia: referenciaCuenta5, cuentumId: 5 });
        if (cuenta6 > 0) listaTransferencias.push({ monto: cuenta6, referencia: referenciaCuenta6, cuentumId: 6 });

        if (listaTransferencias.length > 0) {
            nPago = { ...nPago, transferencia: listaTransferencias };
        }
        let listaPos = [];
        if (pos1 > 0) listaPos.push({ monto: pos1, referencia: referenciaPos1, poId: 1 });
        if (pos2 > 0) listaPos.push({ monto: pos2, referencia: referenciaPos2, poId: 2 });

        if (listaPos.length > 0) {
            nPago = { ...nPago, tarjeta: listaPos };
        }
        setDatosPago(nPago);
    };


    const formatoMoneda = (valor) => {
        return "L " + new Intl.NumberFormat('en-hn', {
            minimumFractionDigits: 2,
        }).format(valor);
    };
    
    const handleConfirmarPago = async () => {

        if (totalRecibido <= 0) {
            mostraAlertaError("Debe ingresar al menos un método de pago.", "Error");
            return;
        }

        if (totalRecibido < Total) {
            mostraAlertaError("El total recibido no puede ser menor al total a pagar.", "Error");
            return;
        }

        const cambioCalculado = totalRecibido - Total;
        setPago(prev => ({
            ...prev,
            cambio: cambioCalculado,  // 👈 Guardamos el cambio en el estado
        }));
        // Construir el payload de venta
        const payload = {
            venta: {
                numeroFactura: 1,
                tipoPago: datosPago.tipo,
                descuentoTercera: pago.descuento || 0,
                descuento: pago.descuento || 0,
                cierre: 1,
                totalVenta: pago.total || 0,
                exento: pago.importeExento || 0,
                impuesto15: pago.importe15 || 0,
                impuesto18: pago.importe18 || 0,
                exonerado: 0,
                transferencia: 0,
                usuarioId: pago.empleadoId || 0,
                clienteId: pago.clienteId || 0,
                estacionId: 1,
                ventaAnulada: [],
                ventaPedidos: pago.pedidos.map(p => ({
                    pedidoId: p.id,
                    ventaId: 0,
                })),
                ventaCitas: pago.citas.map(c => ({
                    citaId: c.id,
                    ventaId: 0,
                })),
                ventaDetalleCitas: pago.items
                    .filter(i => i.tipo === "Servicio")
                    .map(i => ({
                        cantidad: i.cantidad,
                        precio: i.precioConImpuesto,
                        tipo: i.tipo,
                        itemId: i.id,
                        ventaId: 0,
                    })),
                ventaDetallePedidos: pago.items
                    .filter(i => i.tipo === "Producto")
                    .map(i => ({
                        cantidad: i.cantidad,
                        precio: i.precioConImpuesto,
                        tipo: i.tipo,
                        itemId: i.id,
                        ventaId: 0,
                    })),
            },
            pago: {
                fecha: moment().toISOString(),
                pago: totalRecibido, // Total recibido de todos los métodos de pago
                recibido: totalRecibido,
                descripcion: "Pago de venta",
                tipo: datosPago.tipo === "Efectivo" ? "PR" : datosPago.tipo === "Transferencia" ? "CU" : "CA",
                anulado: false,
                documento: pago.documento,
                ventaId: 0,
                estacionId: 1,
                efectivo: parseFloat(efectivo) > 0 ? [{ monto: parseFloat(efectivo) }] : [],
                transferencia: [
                    { monto: cuenta1, referencia: referenciaCuenta1, cuentumId: 1 },
                    { monto: cuenta2, referencia: referenciaCuenta2, cuentumId: 2 },
                    { monto: cuenta3, referencia: referenciaCuenta3, cuentumId: 3 },
                    { monto: cuenta4, referencia: referenciaCuenta4, cuentumId: 4 },
                    { monto: cuenta5, referencia: referenciaCuenta5, cuentumId: 5 },
                    { monto: cuenta6, referencia: referenciaCuenta6, cuentumId: 6 },
                ].filter(t => t.monto > 0), // Remover transferencias con monto 0
                tarjeta: [
                    { monto: pos1, referencia: referenciaPos1, poId: 1 },
                    { monto: pos2, referencia: referenciaPos2, poId: 2 },
                ].filter(t => t.monto > 0), // Remover tarjetas con monto 0
            },
            factura: {
                numeroFactura: 1,
                fecha: moment().toISOString(),
                estado: "Completada",
                tipoPago: datosPago.tipo,
                observaciones: "",
                total: Total || 0,
                usuarioId: pago.empleadoId || 0,
                clienteId: pago.clienteId || 0,
                estacionId: 1,
                facturaCaiId: 1,
                ventaId: 0,
                facturaSag: [],
                facturaConstancia: [],
                facturaExento: [],
            },
        };
        try {
            const response = await AxiosPublico.post(VentaGuardar, payload);
            if (response.status === 200 || response.status === 201) {
                mostraAlertaOk("Facturación guardada exitosamente", "Éxito");
                setVerModal(false);
                setTimeout(() => {
                    handleImprimirFactura();
                    resetVenta();
                }, 1000);
            }
        }catch (error) {
            const { response } = error;
            if (response && response.data && Array.isArray(response.data)) {
                const mensajesError = [...new Set(response.data.map(err => err.msg))].join("\n");   
                mostraAlertaError(mensajesError, "Error");
            } else {
                const msjError =
                    response?.data?.msj ||
                    response?.data?.error?.message ||
                    "Error al registrar el pago";
                mostraAlertaError(msjError, "Error");
            }
        }
    };

    const handleImprimirFactura = () => {
        const content = document.getElementById("facturaImprimible").outerHTML;
        const printWindow = window.open("", "_blank");

        printWindow.document.write(`
          <html>
            <head>
              <title>Factura</title>
              <style>
                @media print {
                  body {
                    width: 88mm;
                    margin: 0;
                    padding: 0;
                    font-family: 'Tw Cen MT';
                    font-size: 14px;
                  }
      
                  #facturaImprimible {
                    width: 100%;
                    max-width: 58mm;
                    padding: 0;
                    background: white;
                  }
      
                  h6 {
                    text-align: center;
                    font-size: 16px;
                    font-weight: bold;
                    margin: 0;
                    padding: 0;
                    line-height: 1;
                  }
      
                  p, h4 {
                    margin: 0;
                    padding: 0;
                    line-height: 1;
                  }
      
                  hr {
                    margin: 0;
                    border: 1px dashed black;
                  }
      
                  .total {
                    font-weight: bold;
                    font-size: 16px;
                    text-align: right;
                  }
    
                  * {
                    page-break-inside: avoid !important;
                    page-break-before: avoid !important;
                    page-break-after: avoid !important;
                    margin: 0;
                    padding: 0;
                  }
                }
              </style>
            </head>
            <body>
              ${content}
              <script>
                window.print();
                setTimeout(() => { window.close(); }, 500);
              </script>
            </body>
          </html>
        `);
        printWindow.document.close();
    };

    return (
        <div className="input-group-prepend">
            <Button variant="info" className="input-group-text" onClick={ver}>
                {formatoMoneda(Total) + "  "}
            </Button>
            <Modal show={verModal} onHide={cerrarModal} className="modal fade" size="lg">
                <div className="modal-header modal-primary">
                    <h4 className="modal-title text-primary">Pagos {datosPago.documento=='FA'?'Factura ' + formatoMoneda(Total): 'Recibo ' + formatoMoneda(Total)}</h4>
                    <button
                        type="button"
                        className="close"
                        data-dismiss="modal"
                        aria-label="Close"
                        onClick={cerrarModal}
                    >
                        <span aria-hidden="true">&times;</span>
                    </button>
                </div>
                <div className="modal-body">
                    <div className="row">
                        <div className="col-sm-12">
                            <div className="table-responsive">
                                <table className="table table-hover">
                                    <tbody>
                                        <tr>
                                            <td>Efectivo:</td>
                                            <td>
                                                <input type="number" className="form-control" placeholder="L 1,000.00"
                                                    value={efectivo}
                                                    onChange={(e) => setEfectivo(e.target.value)}
                                                />
                                            </td>
                                        </tr>
                                        <tr data-widget="expandable-table" aria-expanded="false">
                                            <th>POS:</th>
                                            <th>{formatoMoneda(pos)}</th>
                                        </tr>
                                        <tr className="expandable-body d-none">
                                            <td colSpan={2}>
                                                <div>
                                                    <table className="table table-hover">
                                                        <tbody>
                                                            <tr>
                                                                <td>POS Davivienda:</td>
                                                                <td>
                                                                    <label>Monto</label>
                                                                    <input type="number" className="form-control" placeholder="L 1,000.00"
                                                                        value={pos1}
                                                                        onChange={(e) => setPos1(e.target.value)}
                                                                    />
                                                                </td>
                                                                <td>
                                                                    <label>Referencia</label>
                                                                    <input type="text" className="form-control" placeholder="141996084012702211"
                                                                        value={referenciaPos1}
                                                                        onChange={(e) => setReferenciaPos1(e.target.value)}
                                                                    />
                                                                </td>
                                                            </tr>
                                                            <tr>
                                                                <td>POS Occidente:</td>
                                                                <td>
                                                                    <label>Monto</label>
                                                                    <input type="number" className="form-control" placeholder="L 1,000.00"
                                                                        value={pos2}
                                                                        onChange={(e) => setPos2(e.target.value)}
                                                                    />
                                                                </td>
                                                                <td>
                                                                    <label>Referencia</label>
                                                                    <input type="text" className="form-control" placeholder="141996084012702211"
                                                                        value={referenciaPos2}
                                                                        onChange={(e) => setReferenciaPos2(e.target.value)}
                                                                    />
                                                                </td>
                                                            </tr>
                                                        </tbody>
                                                    </table>
                                                </div>
                                            </td>
                                        </tr>

                                        <tr data-widget="expandable-table" aria-expanded="false">
                                            <th>Tranferencias:</th>
                                            <th>{formatoMoneda(transferencias)}</th>
                                        </tr>
                                        <tr className="expandable-body d-none">
                                            <td colSpan={2}>
                                                <div>
                                                    <table className="table table-hover">
                                                        <tbody>
                                                            <tr>
                                                                <td>
                                                                    Banco de Occidente
                                                                </td>
                                                                <td>
                                                                    <label>Monto</label>
                                                                    <input type="number" className="form-control" placeholder="L 1,000.00"
                                                                        value={cuenta1}
                                                                        onChange={(e) => setCuenta1(e.target.value)}
                                                                    />
                                                                </td>
                                                                <td>
                                                                    <label>Referencia</label>
                                                                    <input type="text" className="form-control" placeholder="141996084012702211"
                                                                        value={referenciaCuenta1}
                                                                        onChange={(e) => setReferenciaCuenta1(e.target.value)}
                                                                    />
                                                                </td>
                                                            </tr>
                                                            <tr>
                                                                <td>Banco Atlantida:</td>
                                                                <td>
                                                                    <label>Monto</label>
                                                                    <input type="number" className="form-control" placeholder="L 1,000.00"
                                                                        value={cuenta2}
                                                                        onChange={(e) => setCuenta2(e.target.value)}
                                                                    />
                                                                </td>
                                                                <td>
                                                                    <label>Referencia</label>
                                                                    <input type="text" className="form-control" placeholder="141996084012702211"
                                                                        value={referenciaCuenta2}
                                                                        onChange={(e) => setReferenciaCuenta2(e.target.value)}
                                                                    />
                                                                </td>
                                                            </tr>
                                                            <tr>
                                                                <td>Banrural</td>
                                                                <td>
                                                                    <label>Monto</label>
                                                                    <input type="number" className="form-control" placeholder="L 1,000.00"
                                                                        value={cuenta3}
                                                                        onChange={(e) => setCuenta3(e.target.value)}
                                                                    />
                                                                </td>
                                                                <td>
                                                                    <label>Referencia</label>
                                                                    <input type="text" className="form-control" placeholder="141996084012702211"
                                                                        value={referenciaCuenta3}
                                                                        onChange={(e) => setReferenciaCuenta3(e.target.value)}
                                                                    />
                                                                </td>
                                                            </tr>
                                                            <tr>
                                                                <td>Davivienda:</td>
                                                                <td>
                                                                    <label>Monto</label>
                                                                    <input type="number" className="form-control" placeholder="L 1,000.00"
                                                                        value={cuenta4}
                                                                        onChange={(e) => setCuenta4(e.target.value)}
                                                                    />
                                                                </td>
                                                                <td>
                                                                    <label>Referencia</label>
                                                                    <input type="text" className="form-control" placeholder="141996084012702211"
                                                                        value={referenciaCuenta4}
                                                                        onChange={(e) => setReferenciaCuenta4(e.target.value)}
                                                                    />
                                                                </td>
                                                            </tr>
                                                            <tr>
                                                                <td>Ficosah:</td>
                                                                <td>
                                                                    <label>Monto</label>
                                                                    <input type="number" className="form-control" placeholder="L 1,000.00"
                                                                        value={cuenta5}
                                                                        onChange={(e) => setCuenta5(e.target.value)}
                                                                    />
                                                                </td>
                                                                <td>
                                                                    <label>Referencia</label>
                                                                    <input type="text" className="form-control" placeholder="141996084012702211"
                                                                        value={referenciaCuenta5}
                                                                        onChange={(e) => setReferenciaCuenta5(e.target.value)}
                                                                    />
                                                                </td>
                                                            </tr>
                                                            <tr>
                                                                <td>Bac Credomatic:</td>
                                                                <td>
                                                                    <label>Monto</label>
                                                                    <input type="text" className="form-control" placeholder="L 1,000.00"
                                                                        value={cuenta6}
                                                                        onChange={(e) => setCuenta6(e.target.value)}
                                                                    />
                                                                </td>
                                                                <td>
                                                                    <label>Referencia</label>
                                                                    <input type="text" className="form-control" placeholder="141996084012702211"
                                                                        value={referenciaCuenta6}
                                                                        onChange={(e) => setReferenciaCuenta6(e.target.value)}
                                                                    />
                                                                </td>
                                                            </tr>
                                                        </tbody>
                                                    </table>
                                                </div>
                                            </td>
                                        </tr>
                                        <tr>
                                            <th>Recibido:</th>
                                            <th>{formatoMoneda(parseFloat(efectivo) + parseFloat(pos) + parseFloat(transferencias))}</th>
                                        </tr>
                                        <tr>
                                            <th>Total a Pagar:</th>
                                            <th>{formatoMoneda(Total)}</th>
                                        </tr>
                                        <tr>
                                            <th>Cambio:</th>
                                            <th>{formatoMoneda((parseFloat(efectivo) + parseFloat(pos) + parseFloat(transferencias)) - parseFloat(Total))}</th>
                                        </tr>
                                    </tbody></table>
                            </div>
                        </div>
                    </div>
                </div>
                <div className="modal-footer ">
                    <div className="card-footer">
                        <Button variant="primary" onClick={handleConfirmarPago}>
                            Pagar
                        </Button>
                        <Button variant="secondary" onClick={() => {
                            cerrarModal();
                            console.log("Cambio enviado:", cambio);
                            setPago(prev => ({ ...prev, cambio, total: Total })); // Enviar cambio a HomeFacturacion
                        }}>
                            Cerrar
                        </Button>
                    </div>
                </div>
            </Modal>
        </div>
    );
}
export default ModalPago;