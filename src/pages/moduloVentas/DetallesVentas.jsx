import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { getVentas } from "../../service/ObtenerVentasDetalle";
import {
  CalendarRange,
  FileText,
  Search,
  ShoppingBag,
  WalletCards,
} from "lucide-react";
import { GetReporteExcel } from "../../service/accionesReutilizables/GetReporteExcel";
import { ListVentas } from "../../components/componentesVentas/ListaVentas";

import { formatMoneda } from "../../utils/currency";
import { Button } from "../../components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Skeleton } from "../../components/ui/skeleton";

export function DetallesVentas() {
  const [search, setSearch] = useState("");
  const [selectedDate, setSelectedDate] = useState("");
  const [period, setPeriod] = useState("all");
  const {
    data: ventasData,
    isLoading,
    isError,
  } = useQuery({
    queryKey: ["ventas"],
    queryFn: getVentas,
  });
  const ventasFiltradas = useMemo(() => {
    const ventas = Array.isArray(ventasData) ? ventasData : [];
    const now = new Date();
    const startOfToday = new Date(
      now.getFullYear(),
      now.getMonth(),
      now.getDate(),
    );
    const startOfWeek = new Date(startOfToday);
    const dayOfWeek = startOfWeek.getDay() || 7;
    startOfWeek.setDate(startOfWeek.getDate() - dayOfWeek + 1);
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

    return ventas.filter((venta) => {
      const fecha = new Date(venta.created_at);
      if (Number.isNaN(fecha.getTime())) return false;
      if (selectedDate) {
        const fechaLocal = [
          fecha.getFullYear(),
          String(fecha.getMonth() + 1).padStart(2, "0"),
          String(fecha.getDate()).padStart(2, "0"),
        ].join("-");
        return fechaLocal === selectedDate;
      }
      if (period === "today") return fecha >= startOfToday;
      if (period === "week") return fecha >= startOfWeek;
      if (period === "month") return fecha >= startOfMonth;
      return true;
    });
  }, [period, selectedDate, ventasData]);

  const metricas = useMemo(() => {
    const total = ventasFiltradas.reduce(
      (sum, venta) => sum + Number.parseFloat(venta.total || 0),
      0,
    );
    const cantidad = ventasFiltradas.length;
    return {
      total,
      cantidad,
      promedio: cantidad ? total / cantidad : 0,
    };
  }, [ventasFiltradas]);

  if (isLoading) {
    return (
      <div aria-busy="true" className="w-full min-w-0 space-y-4">
        <span className="sr-only" role="status">
          Cargando ventas...
        </span>
        <Card className="overflow-hidden rounded-2xl border-border/70 py-0 shadow-sm">
          <CardHeader className="flex flex-col gap-4 border-b px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-5">
            <Skeleton className="h-6 w-40" />
            <div className="grid w-full grid-cols-1 gap-2 sm:w-auto sm:grid-cols-4">
              <Skeleton className="h-9 w-full sm:w-36" />
              <Skeleton className="h-9 w-full sm:w-40" />
              <Skeleton className="h-9 w-full sm:w-64" />
              <Skeleton className="h-9 w-full sm:w-24" />
            </div>
          </CardHeader>
          <div className="grid grid-cols-1 gap-3 border-b bg-muted/20 p-4 sm:grid-cols-3">
            {[0, 1, 2].map((item) => (
              <div key={item} className="flex items-center justify-between rounded-xl border bg-card p-4">
                <Skeleton className="h-5 w-28" />
                <Skeleton className="h-7 w-24" />
              </div>
            ))}
          </div>
          <CardContent className="space-y-3 p-4">
            {[0, 1, 2, 3, 4].map((item) => (
              <div key={item} className="flex items-center gap-4">
                <Skeleton className="h-4 w-10" />
                <Skeleton className="h-4 flex-1" />
                <Skeleton className="h-4 w-20" />
                <Skeleton className="h-4 w-24" />
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    );
  }

  if (isError) {
    return (
      <div
        role="alert"
        className="w-full rounded-xl border border-destructive/20 bg-destructive/10 px-4 py-3 text-sm text-destructive"
      >
        No se pudieron cargar las ventas.
      </div>
    );
  }

  return (
    <div className="w-full min-w-0 space-y-4">
      {/* Lista de ventas */}
      <div className="w-full min-w-0">
        <Card className="w-full min-w-0 overflow-hidden rounded-2xl border border-border/70 bg-card py-0 shadow-sm">
            <CardHeader className="flex flex-col items-stretch gap-4 border-b border-border/70 px-4 py-4 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between sm:px-5">
              <div className="flex min-w-0 items-center">
                <CardTitle asChild>
                  <h1 className="mb-0 text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
                    Panel de Ventas
                  </h1>
                </CardTitle>
                <span className="ml-2 inline-flex items-center rounded-full bg-muted px-2.5 py-0.5 text-xs font-medium text-muted-foreground">
                  Registros
                </span>
              </div>

              <div className="grid w-full min-w-0 grid-cols-1 gap-2 sm:flex sm:w-auto sm:flex-wrap sm:items-center">
                <select
                  className="h-9 w-full rounded-md border border-input bg-background px-3 text-sm text-foreground shadow-sm outline-none transition-colors focus-visible:ring-2 focus-visible:ring-ring/50 sm:w-44"
                  value={period}
                  onChange={(e) => {
                    setPeriod(e.target.value);
                    setSelectedDate("");
                  }}
                  aria-label="Filtrar ventas por período"
                >
                  <option value="all">Todas las ventas</option>
                  <option value="today">Hoy</option>
                  <option value="week">Esta semana</option>
                  <option value="month">Este mes</option>
                </select>

                <div className="relative w-full min-w-0 sm:w-64">
                  <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    type="text"
                    placeholder="Buscar venta..."
                    className="h-9 pl-9"
                    value={search}
                    onChange={(e) => {
                      setSearch(e.target.value);
                      setSelectedDate("");
                    }}
                  />
                </div>

                {/* Filtro por fecha */}
                <input
                  type="date"
                  aria-label="Filtrar ventas por fecha"
                  className="h-9 w-full rounded-md border border-input bg-background px-3 text-sm text-foreground shadow-sm outline-none transition-colors focus-visible:ring-2 focus-visible:ring-ring/50 sm:w-40"
                  value={selectedDate}
                  onChange={(e) => {
                    const rawDate = e.target.value;
                    setSelectedDate(rawDate);
                    setPeriod("all");
                    setSearch("");
                  }}
                />
                <Button
                  size="lg"
                  type="button"
                  className="w-full gap-2 px-3 sm:w-auto"
                  onClick={() => {
                    const urlReporte = selectedDate
                      ? `/reporteVentasTodo?fecha=${selectedDate}`
                      : "/reporteVentasTodo";

                    // Pasamos null a las fechas y "Ventas" al parámetro 'tipo'
                    GetReporteExcel(urlReporte, null, null, "Ventas");
                  }}
                  variant="ghostOutline"
                >
                  <FileText size={18} />
                  Reporte
                </Button>
              </div>
            </CardHeader>
            <div className="grid grid-cols-1 gap-3 border-b border-border/60 bg-muted/20 p-4 sm:grid-cols-3">
              <div className="flex min-w-0 items-center justify-between gap-3 rounded-xl border   from-emerald-500/10 via-teal-500/5 to-card p-4 shadow-sm shadow-emerald-500/5">
                <span className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
                  <WalletCards className="size-6 shrink-0 text-emerald-600 dark:text-emerald-400 sm:size-7" />
                  <span className="text-sm font-medium text-foreground sm:text-base">Recaudación</span>
                </span>
                <strong className="truncate text-lg font-semibold tabular-nums text-foreground sm:text-xl">
                  {formatMoneda(metricas.total)}
                </strong>
              </div>
              <div className="flex min-w-0 items-center justify-between gap-3 rounded-xl border border-indigo-500/15  from-indigo-500/10 via-violet-500/5 to-card p-4 shadow-sm shadow-indigo-500/5">
                <span className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
                  <ShoppingBag className="size-6 shrink-0 text-indigo-600 dark:text-indigo-400 sm:size-7" />
                  <span className="text-sm font-medium text-foreground sm:text-base">Ventas</span>
                </span>
                <strong className="text-lg font-semibold tabular-nums text-foreground sm:text-xl">
                  {metricas.cantidad}
                </strong>
              </div>
              <div className="flex min-w-0 items-center justify-between gap-3 rounded-xl border border-amber-500/15  from-amber-500/10 via-orange-500/5 to-card p-4 shadow-sm shadow-amber-500/5">
                <span className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
                  <CalendarRange className="size-6 shrink-0 text-amber-600 dark:text-amber-400 sm:size-7" />
                  <span className="text-sm font-medium text-foreground sm:text-base">Ticket promedio</span>
                </span>
                <strong className="truncate text-lg font-semibold tabular-nums text-foreground sm:text-xl">
                  {formatMoneda(metricas.promedio)}
                </strong>
              </div>
            </div>
            <CardContent className="p-0">
              <ListVentas search={search} ventas={ventasFiltradas} />
            </CardContent>
        </Card>
      </div>
    </div>
  );
}
