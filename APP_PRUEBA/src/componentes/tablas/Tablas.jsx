import React, { useEffect, useRef } from 'react';
import { createRoot } from 'react-dom/client';
import $ from 'jquery';
import 'datatables.net-bs4';
import 'datatables.net-responsive-bs4'


const Tablas = ({ datos }) => {
  const tableRef = useRef();

  const hola = () => {
    alert("Hola");
  }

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
          targets: 0, title: "Opciones", data: null,
          className: 'dt-center',
          responsive: false,
          createdCell: (td, cellData, rowData, row, col) => {
            const root = createRoot(td);
            root.render(
              <button className="btn btn-primary btn-sm btn-edit" onClick={hola}>Editar</button>
            );
          },
          orderable: false
        },
        { targets: 1, title: "Rendering engine", data: "engine" },
        { targets: 2, title: "Browser", data: "browser" },
        { targets: 3, title: "Platform(s)", data: "platform" },
        { targets: 4, title: "Engine version", data: "version" },
        { targets: 5, title: "CSS grade", data: "grade" }
      ],
      paging: true,
      lengthChange: true,
      searching: true,
      ordering: true,
      info: true,
      autoWidth: true,
      responsive: true,
      dom: 'Bfrtip',
      buttons: ['copy', 'csv', 'excel', 'pdf', 'print'],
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
          previous: "<<"
        }
      },
      destroy: true,
    });
    //}
  }, [datos]);

  return (
    <table ref={tableRef} id='example1' className="table table-bordered table-hover">
    </table>
  );
};

export default Tablas;