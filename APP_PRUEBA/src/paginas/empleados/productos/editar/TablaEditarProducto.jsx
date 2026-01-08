import React, { useEffect, useRef } from "react";
import { createRoot } from "react-dom/client";
import $ from "jquery";
import "datatables.net-bs4";
import "datatables.net-responsive-bs4";
import { useContextUsuario } from "../../../../contexto/usuario/UsuarioContext";
import { useContextEmpleado } from "../../../../contexto/empleado/EmpleadoContext";
import { useNavigate } from "react-router-dom";
import EliminarProducto from "../EliminarProductos";

const TablaEditarProductos = ({ datos }) => {
  console.log('TablaProductos - datos ha cambiado:', datos);
  const { token } = useContextUsuario();
  const { setListaProductos, ActualizarLista } = useContextEmpleado();
  const tableRef = useRef();
  const navigate = useNavigate();

  useEffect(() => {
    // Destruir instancia previa si existe
    if ($.fn.DataTable.isDataTable(tableRef.current)) {
      $(tableRef.current).DataTable().destroy();
    }

    // Inicializar DataTable
    $(tableRef.current).DataTable({
      data: datos,
      columns: [
        {
          targets: 0,
          title: "Opciones",
          data: null,
          className: "dt-center",
          searchable: false,
          createdCell: (td, cellData, rowData, row, col) => {
            const root = createRoot(td);
            root.render(
              <div
                style={{
                  display: "flex",
                  justifyContent: "center",
                  alignItems: "center",
                  gap: "1em",
                }}
              >
                <button
                  className="btn btn-warning btn-sm"
                  onClick={() => navigate(`/app/admin/productos/productoeditar/${rowData.id}`)}
                >
                  <i className="fas fa-edit" />
                </button>
                <EliminarProducto
                  datos={rowData}
                  token={token}
                  setListaProductos={setListaProductos}
                  ActualizarLista={ActualizarLista}
                />
              </div>
            );
          },
          orderable: false,
        },
        { targets: 1, title: "Id", data: "id" },
        { targets: 2, title: "Nombre", data: "nombre" },
        { title: "Código", data: "codigo" },
        { targets: 3, title: "Existencia", data: "existencia" },
        { targets: 4, title: "Precio", data: "precio" },
        { targets: 5, title: "Impuesto", data: "impuesto" },
        {
          targets: 6,
          title: "Estado",
          data: "estado",
          render: (data, type, row, meta) => {
            return `<span class="badge ${
              data == "Activo" ? "badge-success" : "badge-danger"
            }">${data}</span>`;
          },
        },
      ],
      createdRow: (row, data, dataIndex) => {
        // Comprueba si la existencia es menor que el punto de reorden
        if (data.puntoReorden !== null && data.existencia < data.puntoReorden) {
            // Añade la clase 'table-warning' de Bootstrap a la fila <tr>
            $(row).addClass('table-warning');
        }
    },
      paging: true,
      lengthChange: true,
      pageLength: 10,
      searching: true,
      ordering: true,
      info: true,
      autoWidth: true,
      responsive: true,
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
    <table
      ref={tableRef}
      id="productos"
      className="table table-bordered table-hover"
      style={{ width: "100%" }}
    ></table>
  );
};

export default TablaEditarProductos;