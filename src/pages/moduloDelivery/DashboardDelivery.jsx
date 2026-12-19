import React, { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { Globe, Store } from "lucide-react";
import { getVentas } from "../../service/ObtenerVentasDetalle";
import { GraficoVentasDelivery } from "../../components/componenteDelivery/GraficoVentaDelivery";
import { Card, CardContent } from "../../components/ui/card";

export function DashboardDelivery() {
  const {
    data: ventasList = [],
    isLoading: loadingVentas,
    isError: errorVentas,
  } = useQuery({
    queryKey: ["ventas"],
    queryFn: getVentas,
    retry: 1,
    refetchOnWindowFocus: false,
  });

  // Calculamos los totales generales para los KPIs
  const { totalWeb, totalLocal } = useMemo(() => {
    if (!ventasList || ventasList.length === 0)
      return { totalWeb: 0, totalLocal: 0 };

    let web = 0;
    let local = 0;

    ventasList.forEach((venta) => {
      if (venta.idPedidoWeb !== null && venta.idPedidoWeb !== undefined) {
        web += 1;
      } else {
        local += 1;
      }
    });

    return { totalWeb: web, totalLocal: local };
  }, [ventasList]);

  return (
    <div className="flex w-full flex-col gap-4">
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <Card className="flex-row items-center gap-4 border-border/70 p-5 shadow-sm">
          <div className="flex size-14 shrink-0 items-center justify-center rounded-xl bg-amber-100 text-amber-700">
            <Globe size={28} aria-hidden="true" />
          </div>
          <CardContent className="flex min-w-0 flex-col gap-1 p-0">
            <span className="text-sm font-medium text-muted-foreground">
              Ventas Delivery (Web)
            </span>
            <h3 className="text-2xl font-semibold tracking-tight">
              {loadingVentas ? "-" : totalWeb}
            </h3>
          </CardContent>
        </Card>

        <Card className="flex-row items-center gap-4 border-border/70 p-5 shadow-sm">
          <div className="flex size-14 shrink-0 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700">
            <Store size={28} aria-hidden="true" />
          </div>
          <CardContent className="flex min-w-0 flex-col gap-1 p-0">
            <span className="text-sm font-medium text-muted-foreground">
              Ventas Local (Mesa/Llevar)
            </span>
            <h3 className="text-2xl font-semibold tracking-tight">
              {loadingVentas ? "-" : totalLocal}
            </h3>
          </CardContent>
        </Card>
      </div>

      <div className="w-full">
        <GraficoVentasDelivery
          ventasList={ventasList}
          load={loadingVentas}
          errorLoad={errorVentas}
        />
      </div>
    </div>
  );
}
