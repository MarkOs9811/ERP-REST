import { useQuery } from "@tanstack/react-query";
import { CardIngresoEgresos } from "../../components/componentesFinanzas/CardIngresoEgresos";
import { Card, CardContent } from "@/components/ui/card";
import { formatMoneda } from "../../utils/currency";
import { GraficoCuentasPorCobrar } from "../../graficosChar/GraficoCuentasPorCobrar";
import { GraficoIngresosEgresos } from "../../graficosChar/GraficoIngresosEgresos";
import { GraficoPagoEmpleados } from "../../graficosChar/GraficoPagoEmpleados";
import GraficoEgresosMensuales from "../../graficosChar/GraficoEgresosMensuales";
import GraficoVentasContado from "../../graficosChar/GraficoVentasContado";
import { GetInformesFinancieros } from "../../service/serviceFinanzas/GetInformesFinancieros";

export function InformesFinancieros() {
  const { data: dataInformes = [] } = useQuery({
    queryKey: ["finanzas"],
    queryFn: GetInformesFinancieros,
    retry: 1,
    refetchOnWindowFocus: false,
  });

  const datosIngresosEgresos = dataInformes.datosIngresosEgresos || {};
  const ingresos = datosIngresosEgresos.ingresos || [];
  const egresos = datosIngresosEgresos.egresos || [];

  const sumaIngresos = ingresos.reduce(
    (acc, val) => acc + parseFloat(val || 0),
    0,
  );
  const sumaEgresos = egresos.reduce(
    (acc, val) => acc + parseFloat(val || 0),
    0,
  );

  const motoPagadoDeudas = dataInformes.montoPagado || {};
  const totalDeudas = dataInformes.totalPrestamos || {};

  const montoPagado = parseFloat(motoPagadoDeudas) || 0;
  const montoRestante = Math.max(
    parseFloat(totalDeudas) - parseFloat(montoPagado),
    0,
  );

  return (
    <section
      className="w-full space-y-5"
      aria-labelledby="financial-reports-heading"
    >
      <header className="space-y-1">
        <p className="text-sm font-medium text-muted-foreground">Finanzas</p>
        <h1
          id="financial-reports-heading"
          className="text-2xl font-semibold tracking-tight"
        >
          Informes financieros
        </h1>
        <p className="text-sm text-muted-foreground">
          Resumen de ingresos, egresos, ventas y cuentas por cobrar.
        </p>
      </header>

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-12">
        <div className="min-w-0 xl:col-span-12">
          <CardIngresoEgresos
            sumaIngresos={sumaIngresos}
            sumaEgresos={sumaEgresos}
          />
        </div>

        <div className="min-w-0 xl:col-span-8">
          <Card className="h-full min-w-0">
            <CardContent className="min-w-0 px-4">
              <GraficoIngresosEgresos />
            </CardContent>
          </Card>
        </div>

        <div className="min-w-0 xl:col-span-4">
          <Card className="h-full min-w-0">
            <CardContent className="flex min-w-0 flex-col gap-4 px-4">
              <GraficoCuentasPorCobrar />
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div className="min-w-0 rounded-lg border bg-muted/30 p-3">
                  <p className="text-xs font-medium text-muted-foreground">
                    Deudas cobradas
                  </p>
                  <p className="mt-1 break-words text-base font-semibold tabular-nums sm:text-lg">
                    {formatMoneda(montoPagado)}
                  </p>
                </div>
                <div className="min-w-0 rounded-lg border bg-muted/30 p-3">
                  <p className="text-xs font-medium text-muted-foreground">
                    Saldo pendiente
                  </p>
                  <p className="mt-1 break-words text-base font-semibold tabular-nums sm:text-lg">
                    {formatMoneda(montoRestante)}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="min-w-0 xl:col-span-6">
          <Card className="h-full min-w-0">
            <CardContent className="min-w-0 px-4">
              <GraficoVentasContado />
            </CardContent>
          </Card>
        </div>

        <div className="min-w-0 xl:col-span-3">
          <Card className="h-full min-w-0">
            <CardContent className="min-w-0 px-4">
              <GraficoPagoEmpleados />
            </CardContent>
          </Card>
        </div>

        <div className="min-w-0 xl:col-span-3">
          <Card className="h-full min-w-0">
            <CardContent className="min-w-0 px-4">
              <GraficoEgresosMensuales />
            </CardContent>
          </Card>
        </div>
      </div>
    </section>
  );
}
