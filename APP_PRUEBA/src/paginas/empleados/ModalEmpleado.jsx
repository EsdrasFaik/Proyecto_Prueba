import { useEffect, useRef, useState } from "react";
import {
  mostraAlertaError,
  mostraAlertaOk,
  mostraAlertaWarning,
} from "../../componentes/alerts/sweetAlert";
import { AxiosImagen, AxiosPrivado } from "../../componentes/axios/Axios";
import GestionUbicacion from "../../componentes/googlemap/GestionUbicacion";
import VerUbicacion from "../../componentes/googlemap/VerUbicacion";
import ModalBootstrap from "../../componentes/modal/ModalBootstrap";
import {
  EmpleadoImagenEditar,
  EmpleadosEditar,
  EmpleadosListar,
  ImagenEmpleado,
} from "../../configuracion/apiUrls";
import { DireccionConfig } from "../../configuracion/Empresa";
import { useContextEmpleado } from "../../contexto/empleado/EmpleadoContext";
import { useContextUsuario } from "../../contexto/usuario/UsuarioContext";

const ModalEmpleado = ({ datos }) => {
  const { token } = useContextUsuario();
  const { listaCargos, setListaEmpleados, ActualizarLista } =
    useContextEmpleado();
  const [modalIsOpen, setModalIsOpen] = useState(false);
  const [nuevaDireccion, setNuevaDireccion] = useState({
    direccion: DireccionConfig.direccion,
    longitud: DireccionConfig.longitud,
    latitud: DireccionConfig.latitud,
  });
  const [seleccionarDireccion, setSeleccionarDireccion] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [cargoId, setCargoId] = useState(datos ? datos.cargoId : null);
  const [formularioEmpleados, setFormularioEmpleados] = useState({
    id: datos ? datos.id : null,
    correo: datos ? datos.correo : "",
    rtn: datos ? datos.rtn : "",
    identidad: datos ? datos.identidad : "",
    primerNombre: datos ? datos.primerNombre : "",
    segundoNombre: datos ? datos.segundoNombre : "",
    primerApellido: datos ? datos.primerApellido : "",
    segundoApellido: datos ? datos.segundoApellido : "",
    cargoId: datos ? datos.cargoId : null,
    telefonos: datos ? datos.EmpleadoTelefonos : [{ telefono: "" }],
    direcciones: datos
      ? datos.EmpleadoDireccions
      : [{ direccion: "", longitud: null, latitud: null }],
    genero: datos ? datos.genero : "",
    activo: true,
    imagen: datos ? datos.imagen : "empleados.jpeg",
  });

  const generos = [
    { value: 1, label: "Masculino" },
    { value: 2, label: "Femenino" },
  ];

  // Estado para el género seleccionado en el Select
  const [generoId, setGeneroId] = useState(
    datos && datos.genero
      ? generos.find((opcion) => opcion.label === datos.genero)?.value || null
      : null
  );

  // Efecto para sincronizar el género en formularioClientes
  useEffect(() => {
    const genero = generoId
      ? generos.find((opcion) => opcion.value === generoId)?.label
      : "";
    setFormularioEmpleados((prevState) => ({
      ...prevState,
      genero: genero,
    }));
  }, [generoId, setFormularioEmpleados]);

  useEffect(() => {
    setFormularioEmpleados((prev) => ({
      ...prev,
      cargoId: cargoId,
    }));
  }, [cargoId]);


  const cargos = listaCargos.map((f) => ({
    value: f.id,
    label: f.nombre_cargo,
  }));

  const [errorrtn, setErrorrtn] = useState(false);
  const [errorIdentidad, setErrorIdentidad] = useState(false);
  const [errorPrimerNombre, setErrorPrimerNombre] = useState(false);
  const [errorSegundoNombre, setErrorSegundoNombre] = useState(false);
  const [errorPrimerApellido, setErrorPrimerApellido] = useState(false);
  const [errorSegundoApellido, setErrorSegundoApellido] = useState(false);
  const [errorCorreo, setErrorCorreo] = useState(false);
  const [errorCargo, setErrorCargo] = useState(false);
  const [errorTelefonos, setErrorTelefonos] = useState([]);

  useEffect(() => {
    if (seleccionarDireccion) {
      setIsModalOpen(false);
      //agregarDireccion();
      console.log(formularioEmpleados.direcciones.length);
      setFormularioEmpleados((prevState) => ({
        ...prevState,
        direcciones: [...prevState.direcciones, nuevaDireccion],
      }));
      setSeleccionarDireccion(false);
      //setNuevaDireccion({ direccion: "Dirección: H5V4+2Q2, Siguatepeque, Siguatepeque, Departamento de Comayagua, Honduras", longitud: -87.84306461526864, latitud: 14.592255371946488 });
    }
  }, [seleccionarDireccion]);

  useEffect(() => {
    const regexrtn = /^\d{14}$/; // Validar RTN (13 dígitos)
    const regexEmail = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/; // Validar correo
    const regexIdentidad = /^\d{13}$/; // Validar identidad (13 dígitos)
    const regexTelefono = /^\d{8,12}$/;

    if (regexEmail.test(formularioEmpleados.correo)) {
      setErrorCorreo(false);
    } else {
      setErrorCorreo(true);
    }

    if (formularioEmpleados.primerNombre.length < 3) {
      setErrorPrimerNombre(true);
    } else {
      setErrorPrimerNombre(false);
    }

    if (formularioEmpleados.primerApellido.length < 3) {
      setErrorPrimerApellido(true);
    } else {
      setErrorPrimerApellido(false);
    }

    if (formularioEmpleados.segundoNombre) {
      if (
        formularioEmpleados.segundoNombre.length < 3 &&
        formularioEmpleados.segundoNombre.length > 0
      ) {
        setErrorSegundoNombre(true);
      } else {
        setErrorSegundoNombre(false);
      }
    }

    if (formularioEmpleados.segundoApellido) {
      if (
        formularioEmpleados.segundoApellido.length < 3 &&
        formularioEmpleados.segundoApellido.length > 0
      ) {
        setErrorSegundoApellido(true);
      } else {
        setErrorSegundoApellido(false);
      }
    }

    if (formularioEmpleados.rtn !== "") {
      if (!regexrtn.test(formularioEmpleados.rtn)) {
        setErrorrtn(true);
      } else {
        setErrorrtn(false);
      }
    } else {
      setErrorrtn(false);
    }

    if (formularioEmpleados.identidad !== "") {
      if (!regexIdentidad.test(formularioEmpleados.identidad)) {
        setErrorIdentidad(true);
      } else {
        setErrorIdentidad(false);
      }
    } else {
      setErrorIdentidad(false);
    }

    if (!formularioEmpleados.cargoId) {
      setErrorCargo(true);
    } else {
      setErrorCargo(false);
    }
    const nuevosErrores = formularioEmpleados.telefonos.map((numero) =>
          !regexTelefono.test(numero.telefono)
        );
        setErrorTelefonos(nuevosErrores);
  }, [formularioEmpleados]);

  useEffect(() => {
    var genero = "M";
    if (generoId === 2) genero = "F";
    setFormularioEmpleados({
      ...formularioEmpleados,
      genero: genero,
    });
  }, [generoId]);

  useEffect(() => {
    if (modalIsOpen) {
      setFormularioEmpleados({
        id: datos ? datos.id : null,
        correo: datos ? datos.correo : "",
        rtn: datos ? datos.rtn : "",
        identidad: datos ? datos.identidad : "",
        primerNombre: datos ? datos.primerNombre : "",
        segundoNombre: datos ? datos.segundoNombre : "",
        primerApellido: datos ? datos.primerApellido : "",
        segundoApellido: datos ? datos.segundoApellido : "",
        cargoId: datos ? datos.cargoId : null,
        telefonos: datos ? datos.EmpleadoTelefonos : [{ telefono: "" }],
        direcciones: datos
          ? datos.EmpleadoDireccions
          : [{ direccion: "", longitud: null, latitud: null }],
        genero: datos ? datos.genero : "",
        activo: true,
        imagen: datos ? datos.imagen : "empleados.jpeg",
      });
    }
  }, [modalIsOpen]);

  const manejadorEmpleados = (event) => {
    setFormularioEmpleados({
      ...formularioEmpleados,
      [event.target.name]: event.target.value,
    });
  };

  const manejarCambioNumeros = (index, value) => {
    const nuevosNumeros = [...formularioEmpleados.telefonos];
    nuevosNumeros[index] = { telefono: value };

    setFormularioEmpleados({
      ...formularioEmpleados,
      telefonos: nuevosNumeros,
    });
  };

  const agregarNumero = () => {
    setFormularioEmpleados((prevState) => ({
      ...prevState,
      telefonos: [...prevState.telefonos, { telefono: "" }],
    }));
  };
  
  const eliminarNumero = (index) => {
    setFormularioEmpleados((prevState) => {
      const nuevosNumeros = [...prevState.telefonos];
      nuevosNumeros.splice(index, 1);
      return { ...prevState, telefonos: nuevosNumeros };
    });
  };

  const eliminarDireccion = (index) => {
    setFormularioEmpleados((prevState) => {
      const nuevasDirecciones = [...prevState.direcciones];
      nuevasDirecciones.splice(index, 1);
      return { ...prevState, direcciones: nuevasDirecciones };
    });
  };

  const BotonGuardar = () => {
    return (
      <button
        type="button"
        className="btn btn-primary"
        onClick={guardarEmpleado}
      >
        Guardar
      </button>
    );
  };
  const BotonEditar = () => {
    return (
      <button type="button" className="btn btn-warning" onClick={editarEmpleado}>
        Editar
        <i className="fas fa-edit mr-1 mx-1" />
      </button>
    );
  };
  const guardarEmpleado = () => {};
  const editarEmpleado = () => {
    if (
      errorPrimerNombre ||
      errorSegundoNombre ||
      errorPrimerApellido ||
      errorSegundoApellido ||
      errorCargo ||
      errorIdentidad ||
      errorCorreo
    ) {
      mostraAlertaWarning("Existen errores en la introducción de campos");
    } else {
      try {
        console.log(formularioEmpleados);
        AxiosPrivado.defaults.headers.common[
          "Authorization"
        ] = `Bearer ${token}`;
        AxiosPrivado.put(
          EmpleadosEditar + formularioEmpleados.id,
          formularioEmpleados
        )
          .then((respuesta) => {
            ActualizarLista(EmpleadosListar, setListaEmpleados);
            mostraAlertaOk("Registro actualizado correctamente");
            setModalIsOpen(false);
          })
          .catch((er) => {
            console.log(er);
            var msjError = "";
            switch (er.response.status) {
              case 400:
                if (er.response.data && Array.isArray(er.response.data)) {
                  er.response.data.map((f) => {
                    msjError += f.msg + ". ";
                  });
                }
                break;
              case 400:
                msjError = er.response.data.error;
                break;
              case 500:
                msjError = er.response.data.error;
                break;
              default:
                msjError = "Ocurrió un error desconocido.";
                break;
            }
            mostraAlertaError(msjError, "error");
          });
      } catch (error) {
        mostraAlertaError("Error en la pedición");
      }
    }
  };

  const handleFileChange = async (event) => {
    const fileObj = event.target.files && event.target.files[0];
    if (!fileObj) {
      return;
    } else {
      try {
        let formData = new FormData();
        formData.append("imagen", event.target.files[0]);
        await AxiosImagen.put(
          EmpleadoImagenEditar + formularioEmpleados.id,
          formData
        )
          .then((respuesta) => {
            console.log(respuesta);
            setFormularioEmpleados((prevState) => ({
              ...prevState,
              imagen: respuesta.data.imagen,
            }));
            ActualizarLista(EmpleadosListar, setListaEmpleados);
            mostraAlertaOk("Imagen actualizada correctamente");
          })
          .catch((er) => {
            console.log(er);
            var msjError = "";
            switch (er.response.status) {
              case 400:
                if (
                  er.response.data.error &&
                  Array.isArray(er.response.data.error)
                ) {
                  er.response.data.map((f) => {
                    msjError += f.msg + ". ";
                  });
                }
                break;
              case 400:
                msjError = er.response.data.error;
                break;
              case 500:
                msjError = er.response.data.error;
                break;
              default:
                msjError = "Ocurrió un error desconocido.";
                break;
            }
            mostraAlertaError(msjError, "error");
          });
      } catch (error) {
        console.log(error);
        mostraAlertaError("Error al actualizar la imagen");
      }
    }
  };

  const SeleccionarImagen = () => {
    // 👇️ open file input box on click of another element
    console.log("Haciendo clic en SeleccionarImagen");
    if (inputRef.current) {
      inputRef.current.click();
    }
  };
  const inputRef = useRef(null);

  return (
    <ModalBootstrap
      titulo={datos ? "Editar Empleado" : "Nuevo Empleado"}
      nombreBoton={datos ? "Editar" : "Nuevo Empleado"}
      estiloBoton={datos ? "btn btn-warning" : "btn btn-info"}
      iconBoton={datos ? "fas fa-edit" : "fas fa-user-plus"}
      pie={datos ? <BotonEditar /> : <BotonGuardar />}
      modalIsOpen={modalIsOpen}
      setModalIsOpen={setModalIsOpen}
    >
      <div className="row">
        <div className="col-sm-4 col-lg-2">
          <div className="form-group">
            <div className="text-center">
              <img
                className="product-image"
                src={ImagenEmpleado + formularioEmpleados.imagen}
                alt="Foto"
                crossOrigin="anonymous"
              />
            </div>
            <input
              type="file"
              style={{ display: "none" }}
              ref={inputRef}
              onChange={handleFileChange}
            />
            <button
              type="button"
              className="btn btn-block btn-outline-info btn-xs"
              onClick={SeleccionarImagen}
            >
              Actualizar
            </button>
          </div>
        </div>
        <div className="col-sm-8 col-lg-5">
          <div className="form-group">
            <label htmlFor="exampleInputEmail1">RTN</label>
            <input
              type="text"
              className={`form-control ${errorrtn ? "is-invalid" : ""}`}
              id="text"
              placeholder="Ingrese la rtn"
              name="rtn"
              value={formularioEmpleados.rtn}
              onChange={manejadorEmpleados}
            />
            {errorrtn && (
              <div className="invalid-feedback">
                El RTN debe tener exactamente 14 dígitos.
              </div>
            )}
          </div>
        </div>
        <div className="col-sm-8 col-lg-5">
          <div className="form-group">
            <label htmlFor="exampleInputEmail1">Identidad</label>
            <input
              type="text"
              className={`form-control ${errorIdentidad ? "is-invalid" : ""}`}
              id="text"
              placeholder="Ingrese la rtn"
              name="identidad"
              value={formularioEmpleados.identidad}
              onChange={manejadorEmpleados}
            />
            {errorIdentidad && (
              <div className="invalid-feedback">
                La identidad debe tener exactamente 13 dígitos.
              </div>
            )}
          </div>
        </div>
        <div className="col-sm-12 col-lg-5">
          <div className="form-group">
            <label htmlFor="exampleInputEmail1">Correo</label>
            <input
              type="text"
              className={`form-control ${errorCorreo ? "is-invalid" : ""}`}
              id="text"
              placeholder="Ingrese el correo"
              name="correo"
              value={formularioEmpleados.correo}
              onChange={manejadorEmpleados}
            />
            {errorCorreo && (
              <div className="invalid-feedback">
                Correo electrónico inválido
              </div>
            )}
          </div>
        </div>
      </div>
      <div className="row">
        <div className="col-lg-3 col-sm-6">
          <div className="form-group">
            <label htmlFor="primerNombre">Primer Nombre</label>
            <input
              type="text"
              className={`form-control ${
                errorPrimerNombre ? "is-invalid" : ""
              }`}
              id="text"
              placeholder="Primer Nombre"
              name="primerNombre"
              value={formularioEmpleados.primerNombre}
              onChange={manejadorEmpleados}
            />
            {errorPrimerNombre && (
              <div className="invalid-feedback">
                El primer nombre debe tener al menos 3 caracteres.
              </div>
            )}
          </div>
        </div>

        <div className="col-lg-3 col-sm-6">
          <div className="form-group">
            <label htmlFor="segundoNombre">Segundo Nombre</label>
            <input
              type="text"
              className={`form-control ${
                errorSegundoNombre ? "is-invalid" : ""
              }`}
              id="text"
              placeholder="Segundo Nombre"
              name="segundoNombre"
              value={formularioEmpleados.segundoNombre}
              onChange={manejadorEmpleados}
            />
            {errorSegundoNombre && (
              <div className="invalid-feedback">
                El segundo nombre debe tener al menos 3 caracteres.
              </div>
            )}
          </div>
        </div>
        <div className="col-lg-3 col-sm-6">
          <div className="form-group">
            <label htmlFor="primerApellido">Primer Apellido</label>
            <input
              type="text"
              className={`form-control ${
                errorPrimerApellido ? "is-invalid" : ""
              }`}
              id="text"
              placeholder="Primer Apellido"
              name="primerApellido"
              value={formularioEmpleados.primerApellido}
              onChange={manejadorEmpleados}
            />
            {errorPrimerApellido && (
              <div className="invalid-feedback">
                El primer apellido debe tener al menos 3 caracteres.
              </div>
            )}
          </div>
        </div>
        <div className="col-lg-3 col-sm-6">
          <div className="form-group">
            <label htmlFor="segundoApellido">Segundo Apellido</label>
            <input
              type="text"
              className={`form-control ${
                errorSegundoApellido ? "is-invalid" : ""
              }`}
              id="text"
              placeholder="Segundo Apellido"
              name="segundoApellido"
              value={formularioEmpleados.segundoApellido}
              onChange={manejadorEmpleados}
            />
            {errorSegundoApellido && (
              <div className="invalid-feedback">
                El segundo apellido debe tener al menos 3 caracteres.
              </div>
            )}
          </div>
        </div>
      </div>
      {/*Numeros de telefonos */}
      <div className="row">
        <div className="col-sm-12 col-md-6">
          <label>Teléfonos</label>
          <div className="row">
            <div className="col-sm-9">
              <div className="form-group">
                {formularioEmpleados.telefonos.map((numero, index) => (
                  <div key={index} className="input-group mb-3">
                    <input
                      type="text"
                      className={`form-control ${errorTelefonos[index] ? "is-invalid" : ""}`}
                      placeholder="Ej: 98908767"
                      name="telefono"
                      value={numero.telefono}
                      onChange={(event) =>
                        manejarCambioNumeros(index, event.target.value)
                      }
                    />
                    {formularioEmpleados.telefonos.length > 1 && (
                      <button
                        type="button"
                        className="btn btn-danger mx-2"
                        onClick={() => eliminarNumero(index)}
                        width="20px"
                      >
                        <i className="fa fa-minus" aria-hidden="true"></i>
                      </button>
                    )}
                    {errorTelefonos[index] && (
                      <div className="invalid-feedback">
                        Número inválido. Debe tener entre 8 y 12 dígitos.
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
            <div className="col-sm-3">
              <button
                type="button"
                className="btn btn-primary"
                onClick={agregarNumero}
              >
                <i className="fa fa-plus" aria-hidden="true"></i>
              </button>
            </div>
          </div>
        </div>
        <div className="col-sm-12 col-md-6">
          <div className="form-group">
            <label htmlFor="exampleInputEmail1">Cargo</label>
            <select
              className="form-control select2bs4"
              style={{ width: "100%" }}
              value={cargoId || ""}
              onChange={(e) => {
                setCargoId(e.target.value);
              }}
            >
              <option value="">Seleccione un cargo</option>
              {cargos.map((cargo) => (
                <option key={cargo.value} value={cargo.value}>
                  {cargo.label}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>
      {/*Direcciones */}
      <div className="row">
        <div className="col-12">
          <label>Direcciones</label>
          <div className="pb-3">
            <GestionUbicacion
              direccion={nuevaDireccion}
              setDireccion={setNuevaDireccion}
              isModalOpen={isModalOpen}
              setIsModalOpen={setIsModalOpen}
              setSeleccionarDireccion={setSeleccionarDireccion}
              textoBoton={"Agregar Ubicación"}
              verdireccion={false}
            />
          </div>
        </div>
      </div>
      <div className="row">
        <div className="col-12">
          <div className="form-group">
            {formularioEmpleados.direcciones.map((f, index) => (
              <div key={index} className="row">
                <div className="col-9">
                  <p className="text-muted">{f.direccion}</p>
                </div>
                <div className="col-3">
                  <VerUbicacion key={index} direccion={f} />
                  <button
                    type="button"
                    className="btn btn-danger"
                    onClick={() => eliminarDireccion(index)}
                  >
                    <i className="fa fa-minus" aria-hidden="true"></i>
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
      <div className="row">
        <div className="col-sm-4">
          <div className="form-group">
            <label htmlFor="exampleInputEmail1">Genero</label>
            <select
              className="form-control select2bs4"
              style={{ width: "100%" }}
              value={generoId || ""}
              onChange={(e) => {
                setGeneroId(e.target.value);
              }}
            >
              <option value="">Seleccione un género</option>
              {generos.map((genero) => (
                <option key={genero.value} value={genero.value}>
                  {genero.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="col-sm-2">
          <div className="form-group">
            <label htmlFor="exampleInputEmail1">Estado</label>
            <div className="custom-control custom-switch custom-switch-off-danger custom-switch-on-success">
              <input
                type="checkbox"
                className="custom-control-input"
                id="customSwitch3"
                name="activo"
                checked={formularioEmpleados.activo}
                onChange={(event) => {
                  setFormularioEmpleados({
                    ...formularioEmpleados,
                    activo: event.target.checked,
                  });
                }}
              />
              <label className="custom-control-label" htmlFor="customSwitch3">
                {formularioEmpleados.activo ? "Activo" : "Inactivo"}
              </label>
            </div>
          </div>
        </div>
      </div>
    </ModalBootstrap>
  );
};
export default ModalEmpleado;
