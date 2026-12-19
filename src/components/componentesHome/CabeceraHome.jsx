import { Activity, ArrowRight, CalendarDays, Store } from "lucide-react";
import { Link } from "react-router-dom";
import { useAuth } from "../../AuthContext";
import { Badge } from "../ui/badge";
import { Button } from "../ui/button";
import { Card } from "../ui/card";

export function CabeceraHome({ cajaAbierta = false, esRestaurante = false }) {
  const { user } = useAuth();
  const nombre = user?.empleado?.persona?.nombre || "Usuario";
  const fecha = new Date().toLocaleDateString("es-PE", {
    weekday: "long",
    day: "numeric",
    month: "long",
  });
  const rutaVenta = cajaAbierta
    ? esRestaurante
      ? "/vender/mesas"
      : "/vender/ventasLlevar"
    : "/abrirCaja";

  return (
    <Card className="flex h-full min-h-52 flex-col justify-between gap-6 rounded-2xl border-border/70 bg-card p-5 shadow-sm sm:p-6">
      <div className="flex items-start justify-between gap-4">
        <div className="space-y-3">
          <Badge variant="outline" className="gap-1.5 font-normal">
            <Store className="size-3.5" aria-hidden="true" />
            Panel de gestión
          </Badge>
          <div className="space-y-1.5">
            <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">
              Hola, {nombre}
            </h1>
            <p className="max-w-xl text-sm leading-6 text-muted-foreground">
              {esRestaurante
                ? "Un resumen claro de las ventas, el salón y la operación de tu restaurante."
                : "Un resumen de las ventas y el inventario de tu negocio."}
            </p>
          </div>
        </div>
        <div className="hidden size-12 shrink-0 items-center justify-center rounded-xl border bg-muted/40 text-muted-foreground sm:flex">
          <Activity className="size-5" aria-hidden="true" />
        </div>
      </div>

      <div className="flex flex-col gap-3 border-t pt-4 sm:flex-row sm:items-center sm:justify-between">
        <Button asChild className="w-fit gap-2">
          <Link to={rutaVenta}>
            {cajaAbierta ? "Continuar venta" : "Abrir caja"}
            <ArrowRight className="size-4" aria-hidden="true" />
          </Link>
        </Button>
        <div className="inline-flex items-center gap-2 text-sm capitalize text-muted-foreground">
          <CalendarDays className="size-4" aria-hidden="true" />
          <span>{fecha}</span>
        </div>
      </div>
    </Card>
  );
}
