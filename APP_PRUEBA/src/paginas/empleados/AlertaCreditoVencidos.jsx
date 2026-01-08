import { useContextEmpleado } from "../../contexto/empleado/EmpleadoContext";

const AlertaCreditosVencidos = () => {
    const { alertas = [] } = useContextEmpleado();

    if (alertas.length === 0) {
        return (
            <span className="dropdown-item text-center text-muted">
                No hay créditos vencidos
            </span>
        );
    }

    return (
        <>
            {alertas.map(({ title, subtitle, message, type }, index) => (
                <a
                    key={index}
                    href={type === "creditoVenta" ? "/app/admin/ventas/credito" : "/app/admin/compras/credito"}
                    className={`dropdown-item ${type === "creditoVenta" ? "text-warning" : "text-danger"}`}
                >
                    <i className={`fas fa-exclamation-triangle mr-2`} />
                    <strong>{title}</strong> — {subtitle}
                    <br />
                    {message}
                </a>
            ))}
        </>
    );
};

export default AlertaCreditosVencidos;
