import { useQuery } from "@tanstack/react-query";
import { PackageOpen, Store } from "lucide-react";
import { Link } from "react-router-dom";
import { useSelector } from "react-redux";

import { GetConfi } from "../service/accionesConfiguracion/GetConfi";
import { getVentas } from "../service/ObtenerVentasDetalle";
import { isRestaurantBusiness } from "../utils/modulePermissions";
import { CabeceraHome } from "../components/componentesHome/CabeceraHome";
import { CarouselMarketingHome } from "../components/componentesHome/CarouselMarketingHome";
import { DashboardMesas } from "../components/componentesHome/DashboardMesas";
import { GraficoIAhome } from "../components/componentesHome/GraficoIAhome";
import { InformacionRapidaHome } from "../components/componentesHome/InformacionRapidaHome";
import { PlatoMasVendido } from "../components/componentesHome/PlatosMasVendidos";
import { UsuariosActivosHome } from "../components/componentesHome/UsuariosActivosHome";
import { VentasTipo } from "../components/componentesHome/VentasTipo";
import { Badge } from "../components/ui/badge";
import { Button } from "../components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "../components/ui/card";

function HomeDashboard({ esRestaurante }) {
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

  const caja = useSelector((state) => state.caja.caja);
  const cajaAbierta = caja?.estado === "abierto" && caja?.id;
  const nombreCaja = caja?.nombre || caja?.nombreCaja || "Sin caja asignada";
  const rutaVenta = esRestaurante ? "/vender/mesas" : "/vender/ventasLlevar";

  return (
    <main className="mx-auto w-full max-w-[1600px] space-y-6 px-4 py-5 sm:px-6 lg:py-7">
      <section
        aria-label="Bienvenida y estado de caja"
        className="grid grid-cols-1 gap-4 xl:grid-cols-12"
      >
        <div className="min-w-0 xl:col-span-8">
          <CabeceraHome
            cajaAbierta={Boolean(cajaAbierta)}
            esRestaurante={esRestaurante}
          />
        </div>
        <div className="min-w-0 xl:col-span-4">
          <Card className="h-full justify-between gap-5 rounded-2xl border-border/70 bg-card p-5 shadow-sm sm:p-6">
            <CardHeader className="p-0">
              <Badge
                variant="outline"
                className={
                  cajaAbierta
                    ? "w-fit gap-1.5 border-emerald-600/25 bg-emerald-500/5 text-emerald-700 dark:text-emerald-400"
                    : "w-fit gap-1.5 text-muted-foreground"
                }
              >
                <span
                  className={`size-1.5 rounded-full ${
                    cajaAbierta ? "bg-emerald-600" : "bg-muted-foreground"
                  }`}
                  aria-hidden="true"
                />
                {cajaAbierta ? "Turno activo" : "Caja cerrada"}
              </Badge>
              <CardTitle className="mt-3 truncate text-lg">
                {nombreCaja}
              </CardTitle>
              <CardDescription>
                {cajaAbierta
                  ? "La caja está lista para registrar ventas."
                  : "Abre una caja para iniciar la operación."}
              </CardDescription>
            </CardHeader>
            <CardContent className="flex flex-wrap gap-2 p-0">
              <Button asChild size="sm" className="gap-2">
                <Link to={cajaAbierta ? rutaVenta : "/abrirCaja"}>
                  <Store className="size-4" aria-hidden="true" />
                  {cajaAbierta ? "Ir a vender" : "Abrir caja"}
                </Link>
              </Button>
              <Button asChild size="sm" variant="outline" className="gap-2">
                <Link to="/ventas/cajas">
                  <PackageOpen className="size-4" aria-hidden="true" />
                  Ver cajas
                </Link>
              </Button>
            </CardContent>
          </Card>
        </div>
      </section>

      <section aria-label="Indicadores del negocio">
        <InformacionRapidaHome esRestaurante={esRestaurante} />
      </section>

      <section
        aria-label="Productos más vendidos y rendimiento de ventas"
        className="grid grid-cols-1 items-stretch gap-4 xl:grid-cols-12"
      >
        {esRestaurante && (
          <div className="min-w-0 xl:col-span-4">
            <PlatoMasVendido />
          </div>
        )}
        <div
          className={`min-w-0 ${
            esRestaurante ? "xl:col-span-8" : "xl:col-span-12"
          }`}
        >
          <GraficoIAhome />
        </div>
      </section>

      <section
        aria-label={
          esRestaurante ? "Operación del restaurante" : "Canales de venta"
        }
        className="grid grid-cols-1 gap-4 xl:grid-cols-12"
      >
        {esRestaurante && (
          <div className="min-w-0 xl:col-span-8">
            <DashboardMesas />
          </div>
        )}
        <div
          className={`min-w-0 ${
            esRestaurante ? "xl:col-span-4" : "xl:col-span-12"
          }`}
        >
          <VentasTipo
            ventasList={Array.isArray(ventasList) ? ventasList : []}
            load={loadingVentas}
            errorLoad={errorVentas}
            esRestaurante={esRestaurante}
          />
        </div>
      </section>

      <section
        aria-label="Campañas y equipo"
        className="grid grid-cols-1 gap-4 xl:grid-cols-12"
      >
        <div className="min-w-0 xl:col-span-7">
          <CarouselMarketingHome />
        </div>
        <div className="min-w-0 xl:col-span-5">
          <UsuariosActivosHome />
        </div>
      </section>
    </main>
  );
}

export function Home() {
  const {
    data: configuraciones = [],
    isLoading: loadingConfiguracion,
    isError: errorConfiguracion,
  } = useQuery({
    queryKey: ["confiEmpresa"],
    queryFn: GetConfi,
    retry: 1,
    refetchOnWindowFocus: false,
  });

  if (loadingConfiguracion) {
    return (
      <main className="mx-auto flex min-h-64 w-full max-w-[1600px] items-center justify-center px-4">
        <p className="text-sm text-muted-foreground" role="status">
          Cargando el panel de tu negocio...
        </p>
      </main>
    );
  }

  if (errorConfiguracion) {
    return (
      <main className="mx-auto w-full max-w-[1600px] px-4 py-6">
        <Card
          role="alert"
          className="border-destructive/30 bg-destructive/5 p-4 text-sm text-destructive"
        >
          No se pudo cargar el tipo de venta de la empresa. Recarga la página
          para volver a intentar.
        </Card>
      </main>
    );
  }

  return <HomeDashboard esRestaurante={isRestaurantBusiness(configuraciones)} />;
}
