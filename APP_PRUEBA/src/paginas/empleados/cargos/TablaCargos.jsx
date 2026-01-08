import React, { useEffect, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import $ from "jquery";
import "datatables.net-bs4";
import "datatables.net-responsive-bs4";
import ModalCargo from "./ModalCargo";
import { useContextUsuario } from "../../../contexto/usuario/UsuarioContext";
import { useContextEmpleado } from "../../../contexto/empleado/EmpleadoContext";
import EliminarCargo from "./EliminarCargo";

const TablaCargos = ({ datos }) => {
  const { token } = useContextUsuario();
  const { setListaCargos, ActualizarLista } = useContextEmpleado();
  const tableRef = useRef();
  useEffect(() => {
    /*let table = $(tableRef.current).DataTable();
    if (table) {
      console.log("Redibuja")
      table.clear().rows.add(datos).draw();
    } else {
      console.log("Se crea")*/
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
              <>
                <div
                  style={{
                    display: "flex",
                    justifyContent: "center",
                    alignItems: "center",
                    gap: "1em",
                  }}
                >
                  <ModalCargo
                    datos={rowData}
                    token={token}
                    setListaCargos={setListaCargos}
                    ActualizarLista={ActualizarLista}
                  ></ModalCargo>
                  <EliminarCargo
                    datos={rowData}
                    token={token}
                    setListaCargos={setListaCargos}
                    ActualizarLista={ActualizarLista}
                  />
                </div>
              </>
            );
          },
          orderable: false,
        },
        { targets: 1, title: "Id", data: "id" },
        { targets: 2, title: "Nombre", data: "nombre_cargo" },
        {
          targets: 3,
          title: "Estado",
          data: "estado",
          render: (data, type, row, meta) => {
            return `<span class="badge ${
              data == "Activo" ? "badge-success" : "badge-danger"
            }">${data}</span>`;
          },
        },
      ],
      paging: true,
      lengthChange: true,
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
    //}
  }, [datos]);

  return (
    <table
      ref={tableRef}
      id="cargos"
      className="table table-bordered table-hover"
    ></table>
  );
};

export default TablaCargos;