import { Globe, ShoppingBag, Utensils } from "lucide-react";

import { formatMoneda } from "../../utils/currency";
import { Badge } from "../ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "../ui/card";

const getDateKey = (value) => {
  if (!value) return null;
  const dateValue = String(value);
  return /^\d{4}-\d{2}-\d{2}/.test(dateValue)
    ? dateValue.slice(0, 10)
    : null;
};

export function VentasTipo({
  load,
  error,
  errorLoad,
  ventasList,
  esRestaurante = false,
}) {
  const isError = error ?? errorLoad;
  const now = new Date();
  const monthPrefix = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
  const totals = (Array.isArray(ventasList) ? ventasList : []).reduce(
    (result, sale) => {
      const dateKey = getDateKey(
        sale.fechaVenta || sale.pedido?.fechaPedido || sale.created_at,
      );
      if (!dateKey || !dateKey.startsWith(monthPrefix)) return result;

      const channel =
        sale.idPedidoWeb !== null && sale.idPedidoWeb !== undefined
          ? "web"
          : sale.pedido?.tipoVenta === "mesa"
            ? "mesa"
            : sale.pedido?.tipoVenta === "llevar"
              ? "takeaway"
              : null;

      if (!channel || !result[channel]) return result;
      result[channel].orders += 1;
      result[channel].revenue += Number(sale.total) || 0;
      return result;
    },
    {
      web: { orders: 0, revenue: 0 },
      takeaway: { orders: 0, revenue: 0 },
      mesa: { orders: 0, revenue: 0 },
    },
  );

  const channels = [
    {
      id: "web",
      title: "Pedidos web",
      description: "Delivery",
      icon: Globe,
    },
    {
      id: "takeaway",
      title: "Para llevar",
      description: "Mostrador",
      icon: ShoppingBag,
    },
    ...(esRestaurante
      ? [
          {
            id: "mesa",
            title: "En mesa",
            description: "Salón",
            icon: Utensils,
          },
        ]
      : []),
  ];
  const totalOrders = channels.reduce(
    (sum, channel) => sum + totals[channel.id].orders,
    0,
  );

  return (
    <Card className="h-full border-border/70 bg-card shadow-sm">
      <CardHeader className="border-b p-5">
        <CardTitle className="text-base">Canales de venta</CardTitle>
        <CardDescription>
          Pedidos e ingresos registrados este mes.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4 p-5">
        {load ? (
          <div className="space-y-3" role="status" aria-label="Cargando canales">
            {channels.map((channel) => (
              <div
                key={channel.id}
                className="h-16 animate-pulse rounded-lg border bg-muted/50"
              />
            ))}
          </div>
        ) : isError ? (
          <p className="text-sm text-destructive" role="alert">
            No se pudieron cargar las ventas por canal.
          </p>
        ) : (
          <>
            <div className="flex items-center justify-between gap-3">
              <p className="text-sm text-muted-foreground">
                Total de pedidos
              </p>
              <Badge variant="secondary" className="tabular-nums">
                {totalOrders}
              </Badge>
            </div>
            <div className="space-y-3">
              {channels.map((channel) => {
                const Icon = channel.icon;
                const channelData = totals[channel.id];
                const share = totalOrders
                  ? (channelData.orders / totalOrders) * 100
                  : 0;

                return (
                  <div
                    key={channel.id}
                    className="rounded-lg border bg-background p-3.5"
                  >
                    <div className="flex items-center gap-3">
                      <span className="flex size-9 shrink-0 items-center justify-center rounded-md bg-muted text-muted-foreground">
                        <Icon className="size-4" aria-hidden="true" />
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-medium">{channel.title}</p>
                        <p className="text-xs text-muted-foreground">
                          {channel.description}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="text-sm font-semibold tabular-nums">
                          {channelData.orders}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {formatMoneda(channelData.revenue)}
                        </p>
                      </div>
                    </div>
                    <div
                      className="mt-3 h-1.5 overflow-hidden rounded-full bg-muted"
                      role="progressbar"
                      aria-label={`Participación de ${channel.title}`}
                      aria-valuenow={Math.round(share)}
                      aria-valuemin={0}
                      aria-valuemax={100}
                    >
                      <div
                        className="h-full rounded-full bg-primary/70 transition-[width] duration-500"
                        style={{ width: `${share}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </>
        )}
      </CardContent>
    </Card>
  );
}
