import React, { useState, useEffect } from 'react'
import Card from '../../../componentes/contenedores/Card';
import Page from '../../../componentes/plantilla/Page';
import { useContextEmpleado } from '../../../contexto/empleado/EmpleadoContext';
import ModalCargo from './ModalCargo';
import { useContextUsuario } from "../../../contexto/usuario/UsuarioContext";
import TablaCargos from './TablaCargos';

const HomeCargos = () => {
    const { listaCargos, setListaCargos, ActualizarLista } = useContextEmpleado();
    const { token } = useContextUsuario();
    const datos = {
        titulo: {
            titulo: "Nuevo Cargo",
            url: "/app/empleados",
            tituloUrl: "empleados",
            nombreUrl: "cargos"
        }
    }
    return (
        <Page datos={datos}>
            <Card
                titulo="Modulo de gestión de cargos"
                pie={<ModalCargo token={token} setListaCargos={setListaCargos} ActualizarLista={ActualizarLista} />}
            >
                {/* Informacion general y creacion */}
                <div>
                    <p className="card-text">
                        Este módulo ayuda en la organización y administrasión de los roles y responsabilidades de sus empleados.
                    </p>
                </div>
            </Card>
            <Card titulo="Lista de cargos">
                <TablaCargos datos={listaCargos}></TablaCargos>
            </Card>
        </Page>
    )
}

export default HomeCargos;