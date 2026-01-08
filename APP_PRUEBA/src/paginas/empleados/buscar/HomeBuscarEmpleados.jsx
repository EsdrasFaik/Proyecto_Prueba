import React from 'react';
import Card from '../../../componentes/contenedores/Card';
import Page from '../../../componentes/plantilla/Page';
import { useContextEmpleado } from '../../../contexto/empleado/EmpleadoContext';
import TablaClientes from './TablaEmpleados';

const HomeBuscarEmpleados = () => {
  const { listaEmpleados} = useContextEmpleado();

  const datos = {
    titulo: {
      titulo: "Busqueda de empleados",
      url: "/app/admin/empleados/buscar",
      tituloUrl: "Empleados",
      nombreUrl: "Buscar"
    }
  }

  return (
    <Page datos={datos}>
      <div className='row'>
        <div className='col-12'>
          <Card
            titulo="Empleados">
            <div>
              <p className="card-text">
                Este módulo permite Buscar empleados por Nombre, identidad y por correo
              </p>
            </div>
          </Card>
        </div>
      </div>
      <Card titulo="Lista de Empleados">
        <TablaClientes datos={listaEmpleados}></TablaClientes>
      </Card>
    </Page>
  )
}

export default HomeBuscarEmpleados;