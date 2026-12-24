import React, { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { getVentas } from "../service/ObtenerVentasDetalle";
import { Crown, PieChart } from "lucide-react";
import { Skeleton } from "../components/ui/skeleton";

const GraficoMetodoPago = () => {
  const {
    data: listVentas = [],
    isLoading,
    isError,
  } = useQuery({
    queryKey: ["ventas"],
    queryFn: getVentas,
  });
  console.log(listVentas);
  // Procesar ventas por método de pago (Optimizado con useMemo)
  const metodos = useMemo(() => {
    if (!listVentas.length) return [];

    const resumen = {};
    let total = 0;

    listVentas.forEach((venta) => {
      const metodo = venta?.idMetodo || "Sin método";
      resumen[metodo] = (resumen[metodo] || 0) + 1;
      total += 1;
    });

    // Convertir a array y calcular porcentaje
    return Object.entries(resumen)
      .map(([metodo, cantidad]) => ({
        metodo,
        cantidad,
        percent: total ? Math.round((cantidad / total) * 100) : 0,
      }))
      .sort((a, b) => b.cantidad - a.cantidad);
  }, [listVentas]);

  if (isLoading) {
    return (
      <div aria-busy="true" className="space-y-3">
        <span className="sr-only" role="status">
          Cargando métodos de pago...
        </span>
        <Skeleton className="h-5 w-2/3" />
        <Skeleton className="mx-auto my-5 size-28 rounded-full" />
        {[0, 1, 2].map((item) => (
          <div key={item} className="flex justify-between gap-3">
            <Skeleton className="h-4 w-1/2" />
            <Skeleton className="h-4 w-10" />
          </div>
        ))}
      </div>
    );
  }
  if (isError) return <p className="text-destructive p-3">Error al cargar datos</p>;

  const metodoTop = metodos[0];

  return (
    <div className="flex flex-col h-full">
      {/* Cabecera Limpia (Estilo Fire Wok) */}
      <div className="mb-4 flex gap-3 items-center">
        <span
          className="rounded-full p-2 flex justify-center items-center"
          style={{
            backgroundColor: "var(--bg-emerald-soft)",
            color: "var(--fw-emerald)",
            minWidth: "48px",
            minHeight: "48px",
          }}
        >
          <PieChart size={24} />
        </span>

        <div className="flex flex-col grow">
          <h3 className="text-base font-semibold tracking-tight text-foreground">
            Métodos de Pago
          </h3>
          <span className="text-sm text-muted-foreground">
            Porcentaje de uso en ventas
          </span>
        </div>
      </div>

      {/* Lista de Barras */}
      <div className="grow">
        {metodos.map(({ metodo, cantidad, percent }) => (
          <div
            key={metodo}
            className="flex items-center mb-3"
            style={{ fontSize: "0.95rem" }}
          >
            {/* Nombre del método */}
            <div
              style={{
                width: 80,
                textAlign: "right",
                marginRight: 12,
                color: "var(--text-main)",
                fontWeight: "500",
              }}
            >
              {metodo}
            </div>

            {/* Contenedor de la barra (Fondo dinámico claro/oscuro) */}
            <div
              style={{
                flex: 1,
                backgroundColor: "var(--bg-main)", // En modo oscuro se pone oscuro automáticamente
                borderRadius: 20,
                height: 28,
                position: "relative",
                overflow: "hidden",
                marginRight: 12,
              }}
            >
              {/* Relleno de la barra (Emerald) */}
              <div
                style={{
                  width: `${percent}%`,
                  backgroundColor: "var(--fw-emerald)",
                  height: "100%",
                  borderRadius: 20,
                  transition: "width 0.8s cubic-bezier(0.4, 0, 0.2, 1)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "flex-end",
                  paddingRight: 10,
                  fontWeight: "bold",
                  color: "#FFFFFF",
                  fontSize: "0.85rem",
                }}
              >
                {cantidad > 0 ? cantidad : ""}
              </div>
            </div>

            {/* Porcentaje numérico */}
            <div
              style={{
                width: 45,
                textAlign: "left",
                fontWeight: "bold",
                color: "var(--text-main)", // Antes era verde fijo, ahora es neutro y elegante
              }}
            >
              {percent}%
            </div>
          </div>
        ))}
      </div>

      {/* Footer del componente (El Método Top) */}
      {metodoTop && (
        <div
          className="mt-auto pt-3 border-t"
          style={{ borderColor: "var(--bg-main) !important" }}
        >
          <span
            className="flex items-center gap-2"
            style={{ color: "var(--text-muted)", fontSize: "0.9rem" }}
          >
            <Crown size={20} style={{ color: "var(--fw-saffron)" }} />{" "}
            {/* Coronita Naranja Premium */}
            Método más usado:{" "}
            <span className="font-bold" style={{ color: "var(--fw-emerald)" }}>
              {metodoTop.metodo}
            </span>
          </span>
        </div>
      )}
    </div>
  );
};

export default GraficoMetodoPago;
