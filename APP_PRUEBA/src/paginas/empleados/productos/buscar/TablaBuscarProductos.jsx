import "datatables.net-bs4";
import "datatables.net-responsive-bs4";
import $ from "jquery";
import React, { useEffect, useRef } from "react";
import { useContextProducto } from "../../../../contexto/producto/ProductoContext";
import { useContextUsuario } from "../../../../contexto/usuario/UsuarioContext";
import { useContextEmpleado } from "../../../../contexto/empleado/EmpleadoContext";

const TablaBuscarProducto = ({ datos }) => {
  const { token } = useContextUsuario();
  const { setListaProductos, ActualizarLista } = useContextEmpleado();
  const tableRef = useRef();

  useEffect(() => {
    if (datos.length > 0) {
      const requiredFields = ['id', 'nombre', 'codigo', 'descripcion', 'precio', 'costo', 'existencia', 'impuesto', 'estado'];
      const missingFields = requiredFields.filter(field => !datos[0].hasOwnProperty(field));
      if (missingFields.length > 0) {
        console.error(`Los datos no contienen las propiedades necesarias: ${missingFields.join(', ')}`);
        return;
      }
    }

    $(tableRef.current).DataTable({
      data: datos,
      columns: [
        { targets: 1, title: "Id", data: "id" },
        { targets: 2, title: "Nombre", data: "nombre" },
        { targets: 3, title: "Código", data: "codigo" },
        { targets: 4, title: "Descripción", data: "descripcion" },
        { targets: 5, title: "Precio", data: "precio" },
        { targets: 6, title: "Costo", data: "costo" },
        { targets: 7, title: "Existencia", data: "existencia" },
        { targets: 8, title: "Impuesto", data: "impuesto" },
        {
          targets: 9,
          title: "Estado",
          data: "estado",
          render: (data, type, row, meta) => {
            return `<span class="badge ${
              data === "Activo" ? "badge-success" : "badge-danger"
            }">${data}</span>`;
          },
        },
      ],
      paging: true,
      lengthChange: true,
      ordering: true,
      info: true,
      autoWidth: true,
      responsive: true,
      dom:
        "<'row'<'col-sm-12 col-md-6'B><'col-sm-12 col-md-6'f>>" +
        "<'row'<'col-sm-12'tr>>" +
        "<'row'<'col-sm-12 col-md-5'i><'col-sm-12 col-md-7'p>>",
      buttons: ["copy", "csv", "excel", "pdf", "print"],
      language: {
        decimal: "",
        emptyTable: "No hay información",
        info: "Mostrando _START_ a _END_ de _TOTAL_ Entradas",
        infoEmpty: "Mostrando 0 to 0 of 0 Entradas",
        infoFiltered: "(Filtrado de _MAX_ total entradas)",
        infoPostFix: "",
        thousands: ",",
        lengthMenu: "Mostrar _MENU_ Entradas",
        loadingRecords: "Cargando...",
        processing: "Procesando...",
        search: "Buscar:",
        zeroRecords: "Sin resultados encontrados",
        paginate: {
          first: "|<<",
          last: ">>|",
          next: ">>",
          previous: "<<",
        },
      },
      destroy: true,
    });
  }, [datos]);

  return (
    <div className="table-responsive">
      <table
        ref={tableRef}
        id="productos"
        className="table table-bordered table-hover nowrap"
        style={{ width: "100%" }}
      ></table>
    </div>
  );
};

export default TablaBuscarProducto;