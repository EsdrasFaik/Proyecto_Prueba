import React, { useEffect, useState } from "react";
import { mostraAlertaError, mostraAlertaOk } from "../../../componentes/alerts/sweetAlert";
import { AxiosImagen } from "../../../componentes/axios/Axios";
import Dropzone from "../../../componentes/imagenes/Dropzone";
import { ImagenProducto, ProductosEditarImagenes } from "../../../configuracion/apiUrls";

const MAX_IMAGENES = 5;

const EditarImagenesProducto = ({ producto, token, onImagenesActualizadas }) => {
  const [imagenesPrevias, setImagenesPrevias] = useState([]);
  const [nuevasImagenes, setNuevasImagenes] = useState([]);
  const [imagenesEliminadas, setImagenesEliminadas] = useState([]);

  useEffect(() => {
    if (producto && producto.productoImagens) {
      setImagenesPrevias(
        producto.productoImagens.map((img) => ({
          id: img.id,
          url: `${ImagenProducto}${img.imagen}`,
          imagen: img.imagen, 
        }))
      );
    }
  }, [producto]);

  const handleEliminarImagen = (idImg) => {
    const imagenAEliminar = imagenesPrevias.find((img) => img.id === idImg);
    if (imagenAEliminar) {
      setImagenesEliminadas([...imagenesEliminadas, imagenAEliminar]);
      setImagenesPrevias(imagenesPrevias.filter((img) => img.id !== idImg));
    }
  };

  const handleGuardarImagenes = async () => {
    if (totalImagenes > MAX_IMAGENES) {
      mostraAlertaError(`No puedes subir más de ${MAX_IMAGENES} imágenes.`);
      return;
    }

    try {
      const formData = new FormData();
      nuevasImagenes.forEach((file) => {
        formData.append("imagenes", file);
      });
      formData.append("imagenesEliminadas", JSON.stringify(imagenesEliminadas));
      formData.append("productoId", producto.id);

      AxiosImagen.defaults.headers.common["Authorization"] = `Bearer ${token}`;
      const respuesta = await AxiosImagen.put(
        `${ProductosEditarImagenes}${producto.id}`,
        formData
      );
      mostraAlertaOk("Imágenes actualizadas correctamente");
      if (onImagenesActualizadas) onImagenesActualizadas(respuesta.data);

      setNuevasImagenes([]);
      setImagenesEliminadas([]);
    } catch (error) {
      const { response } = error;
      const msjError =
        response?.data?.msj ||
        response?.data?.error?.message ||
        "Error al actualizar imágenes";
      mostraAlertaError(msjError, "error");
    }
  };

  const totalImagenes = imagenesPrevias.length + nuevasImagenes.length;
  const excedeLimite = totalImagenes > MAX_IMAGENES;

  return (
    <>
      {/* Imágenes Actuales */}
      <div className="mb-3">
        <h6>Imágenes Actuales</h6>
        <div className="d-flex flex-wrap gap-2">
          {imagenesPrevias.length > 0 ? (
            imagenesPrevias.map((img) => (
              <div key={img.id} className="position-relative" style={{ width: "100px" }}>
                <img
                  src={img.url}
                  alt="Imagen actual"
                  className="img-thumbnail"
                  style={{ cursor: "pointer", transition: "all 0.3s ease-in-out" }}
                  onClick={() => handleEliminarImagen(img.id)}
                />
                <button
                  type="button"
                  className="btn btn-danger btn-sm position-absolute"
                  style={{ top: "5px", right: "5px", borderRadius: "50%" }}
                  onClick={() => handleEliminarImagen(img.id)}
                >
                  ✖
                </button>
              </div>
            ))
          ) : (
            <p>No hay imágenes actuales.</p>
          )}
        </div>
      </div>

      {/* Dropzone */}
      <div className="mb-3">
        <h6>Agregar Nuevas Imágenes</h6>
        <Dropzone max={MAX_IMAGENES} files={nuevasImagenes} setFiles={setNuevasImagenes} />
      </div>

      {/* Contador de imágenes */}
      <p className="mt-2">
        Tienes {totalImagenes} de {MAX_IMAGENES} imágenes.
      </p>

      {excedeLimite && (
        <p className="text-danger">No puedes subir más de {MAX_IMAGENES} imágenes.</p>
      )}

      {/* Botón de guardar */}
      <button className="btn btn-success" onClick={handleGuardarImagenes} disabled={excedeLimite}>
        Guardar Cambios
      </button>
    </>
  );
};

export default EditarImagenesProducto;