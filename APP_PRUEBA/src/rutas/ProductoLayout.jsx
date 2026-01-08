import { Navigate, useOutlet } from "react-router-dom";
import { mostraAlertaError } from "../componentes/alerts/sweetAlert";
import { ProductoState } from "../contexto/producto/ProductoState";
import { useContextUsuario } from "../contexto/usuario/UsuarioContext";

export const ProductoLayout = () => {
  const outlet = useOutlet();
  const { usuario } = useContextUsuario();
  if(usuario.tipo != "Empleado"){
    mostraAlertaError("No tienes pertmitido acceder a este sitio");
    return <Navigate to="/login" />;
  }
  return (
    <ProductoState >{outlet}</ProductoState>
  );
}