import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Clock3, Utensils } from "lucide-react";
import { Link } from "react-router-dom";

import { GetMesasVender } from "../../service/accionesVender/GetMesasVender";
import { Badge } from "../ui/badge";
import { Button } from "../ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "../ui/card";

function TableOccupancyTime({ openedAt }) {
  const [minutes, setMinutes] = useState(0);

  useEffect(() => {
    if (!openedAt) return undefined;

    const updateTime = () => {
      const elapsedMinutes = Math.floor(
        (Date.now() - new Date(openedAt).getTime()) / 60000,
      );
      setMinutes(Math.max(0, elapsedMinutes));
    };

    updateTime();
    const intervalId = window.setInterval(updateTime, 60000);
    return () => window.clearInterval(intervalId);
  }, [openedAt]);

  const duration =
    minutes >= 60
      ? `${Math.floor(minutes / 60)} h ${minutes % 60} min`
      : `${minutes} min`;

  return (
    <span
      className={`inline-flex items-center gap-1 text-xs ${
        minutes >= 60 ? "text-destructive" : "text-muted-foreground"
      }`}
    >
      <Clock3 className="size-3.5" aria-hidden="true" />
      {duration}
    </span>
  );
}

export function DashboardMesas() {
  const {
    data: tablesResponse,
    isLoading,
    isError,
  } = useQuery({
    queryKey: ["mesasVender"],
    queryFn: GetMesasVender,
    refetchOnWindowFocus: true,
  });

  const tables = Array.isArray(tablesResponse)
    ? tablesResponse
    : Array.isArray(tablesResponse?.data)
      ? tablesResponse.data
      : [];
  const occupied = tables.filter((table) => Number(table.estado) === 0).length;
  const available = tables.filter((table) => Number(table.estado) === 1).length;
  const reserved = tables.filter((table) => Number(table.estado) > 1).length;
  const occupancy = tables.length
    ? Math.round((occupied / tables.length) * 100)
    : 0;

  return (
    <Card className="h-full overflow-hidden border-border/70 bg-card shadow-sm">
      <CardHeader className="flex flex-col gap-4 border-b p-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-3">
          <span className="flex size-10 shrink-0 items-center justify-center rounded-lg border bg-background text-foreground">
            <Utensils className="size-5" aria-hidden="true" />
          </span>
          <div className="space-y-1">
            <CardTitle className="text-base">Salón y mesas</CardTitle>
            <CardDescription>
              {isLoading
                ? "Actualizando el estado del salón..."
                : `${occupied} de ${tables.length} mesas ocupadas`}
            </CardDescription>
          </div>
        </div>

        <Button asChild size="sm" variant="outline" className="w-fit gap-2">
          <Link to="/ventas/mesas">
            Gestionar mesas
            <Utensils className="size-3.5" aria-hidden="true" />
          </Link>
        </Button>
      </CardHeader>

      <CardContent className="space-y-4 p-5">
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="outline" className="gap-1.5 font-normal">
            <span className="size-1.5 rounded-full bg-emerald-600" />
            {available} libres
          </Badge>
          <Badge variant="outline" className="gap-1.5 font-normal">
            <span className="size-1.5 rounded-full bg-amber-500" />
            {occupied} ocupadas
          </Badge>
          {reserved > 0 && (
            <Badge variant="outline" className="gap-1.5 font-normal">
              <span className="size-1.5 rounded-full bg-sky-600" />
              {reserved} reservadas
            </Badge>
          )}
          <div
            className="ml-auto flex min-w-32 items-center gap-2"
            role="progressbar"
            aria-label="Ocupación del salón"
            aria-valuenow={occupancy}
            aria-valuemin={0}
            aria-valuemax={100}
          >
            <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-muted">
              <div
                className="h-full rounded-full bg-primary transition-[width] duration-500"
                style={{ width: `${occupancy}%` }}
              />
            </div>
            <span className="text-xs tabular-nums text-muted-foreground">
              {occupancy}%
            </span>
          </div>
        </div>

        {isLoading ? (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 2xl:grid-cols-3">
            {[1, 2, 3].map((item) => (
              <div
                key={item}
                className="h-32 animate-pulse rounded-lg border bg-muted/50"
              />
            ))}
          </div>
        ) : isError ? (
          <p className="rounded-lg border border-destructive/20 bg-destructive/5 p-4 text-sm text-destructive" role="alert">
            No se pudo cargar el estado de las mesas.
          </p>
        ) : tables.length === 0 ? (
          <div className="flex min-h-44 flex-col items-center justify-center gap-2 rounded-lg border border-dashed bg-muted/20 p-6 text-center">
            <Utensils className="size-6 text-muted-foreground" aria-hidden="true" />
            <p className="text-sm font-medium">Aún no hay mesas registradas</p>
            <p className="text-xs text-muted-foreground">
              Configura el salón para ver su actividad aquí.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 2xl:grid-cols-3">
            {tables.map((table) => {
              const isAvailable = Number(table.estado) === 1;
              const isReserved = Number(table.estado) > 1;

              return (
                <Card
                  key={table.id}
                  className={`gap-3 rounded-lg p-4 shadow-none transition-colors ${
                    isAvailable
                      ? "border-border bg-background hover:bg-muted/30"
                      : isReserved
                        ? "border-sky-500/30 bg-sky-500/5"
                        : "border-amber-500/30 bg-amber-500/5"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs text-muted-foreground">
                      Capacidad · {table.capacidad} personas
                    </span>
                    <Badge
                      variant="outline"
                      className={
                        isAvailable
                          ? "border-emerald-600/20 text-emerald-700 dark:text-emerald-400"
                          : isReserved
                            ? "border-sky-600/20 text-sky-700 dark:text-sky-400"
                            : "border-amber-600/20 text-amber-700 dark:text-amber-400"
                      }
                    >
                      {isAvailable
                        ? "Libre"
                        : isReserved
                          ? "Reservada"
                          : "Ocupada"}
                    </Badge>
                  </div>

                  <div className="flex items-end justify-between gap-3">
                    <div>
                      <p className="text-lg font-semibold tracking-tight">
                        Mesa {table.numero}
                      </p>
                      {!isAvailable && !isReserved && table.tiempo_apertura && (
                        <TableOccupancyTime openedAt={table.tiempo_apertura} />
                      )}
                    </div>
                    {!isAvailable && !isReserved && (
                      <span className="text-sm font-semibold tabular-nums">
                        S/ {Number(table.total || 0).toFixed(2)}
                      </span>
                    )}
                  </div>
                </Card>
              );
            })}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
