import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { Award, Utensils } from "lucide-react";

import { getVentas } from "../../service/ObtenerVentasDetalle";
import { formatMoneda } from "../../utils/currency";
import { Badge } from "../ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "../ui/card";
import { Skeleton } from "../ui/skeleton";

const getDateKey = (value) => {
  if (!value) return null;
  const dateValue = String(value);
  return /^\d{4}-\d{2}-\d{2}/.test(dateValue)
    ? dateValue.slice(0, 10)
    : null;
};

export function PlatoMasVendido() {
  const {
    data: salesResponse = [],
    isLoading,
    isError,
  } = useQuery({
    queryKey: ["ventas"],
    queryFn: getVentas,
    refetchOnWindowFocus: false,
    retry: 1,
  });

  const topProducts = useMemo(() => {
    const sales = Array.isArray(salesResponse) ? salesResponse : [];
    const now = new Date();
    const monthStart = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-01`;
    const productsByName = new Map();

    sales.forEach((sale) => {
      const dateKey = getDateKey(sale.created_at || sale.fechaVenta);
      if (!dateKey || dateKey < monthStart) return;

      const orderDetails = sale.pedido?.detalle_pedidos || sale.pedido?.detallePedidos || [];
      const webDetails =
        sale.pedido_web?.detalles_pedido ||
        sale.pedidoWeb?.detallesPedido ||
        sale.pedidoWeb?.detalles_pedido ||
        [];

      [...orderDetails, ...webDetails].forEach((detail) => {
        const product = detail.producto || detail.plato || {};
        const name = product.nombre || "Producto";
        const quantity = Number(detail.cantidad) || 0;
        const price = Number(detail.precio || product.precio) || 0;
        const existing = productsByName.get(name) || {
          name,
          category: product.categoria?.nombre || "Sin categoría",
          image: product.foto_url || null,
          quantity: 0,
          revenue: 0,
        };

        existing.quantity += quantity;
        existing.revenue += quantity * price;
        productsByName.set(name, existing);
      });
    });

    return [...productsByName.values()]
      .sort((first, second) => second.quantity - first.quantity)
      .slice(0, 5);
  }, [salesResponse]);

  return (
    <Card className="overflow-hidden border-border/70 bg-card shadow-sm">
      <CardHeader className="flex flex-row items-start justify-between gap-3 border-b p-4">
        <div className="flex items-start gap-3">
          <span className="flex size-10 shrink-0 items-center justify-center rounded-lg border bg-background text-muted-foreground">
            <Award className="size-5" aria-hidden="true" />
          </span>
          <div className="space-y-1">
            <CardTitle asChild>
              <h2 className="text-base font-semibold">
                Platos más vendidos
              </h2>
            </CardTitle>
            <CardDescription>
              Los favoritos de este mes.
            </CardDescription>
          </div>
        </div>
        <Badge variant="secondary">Este mes</Badge>
      </CardHeader>

      <CardContent className="p-5">
        {isLoading ? (
          <div className="space-y-2" role="status" aria-label="Cargando platos vendidos">
            {[1, 2, 3, 4].map((item) => (
              <div key={item} className="flex items-center gap-3 py-2">
                <Skeleton className="size-7 rounded-full" />
                <Skeleton className="size-10 rounded-md" />
                <Skeleton className="h-4 flex-1" />
              </div>
            ))}
          </div>
        ) : isError ? (
          <p className="text-sm text-destructive" role="alert">
            No se pudieron cargar los productos vendidos.
          </p>
        ) : topProducts.length === 0 ? (
          <div className="flex min-h-32 flex-col items-center justify-center gap-2 text-center">
            <Utensils className="size-6 text-muted-foreground" aria-hidden="true" />
            <p className="text-sm font-medium">Aún no hay ventas este mes</p>
            <p className="text-xs text-muted-foreground">
              Los productos más solicitados aparecerán aquí.
            </p>
          </div>
        ) : (
          <ol className="space-y-1.5">
            {topProducts.map((product, index) => (
              <li
                key={product.name}
                className={`flex min-w-0 items-center gap-2.5 rounded-lg transition-colors ${
                  index === 0
                    ? "border bg-muted/30 p-3"
                    : "px-2 py-2 hover:bg-muted/30"
                }`}
              >
                <Badge
                  variant={index === 0 ? "secondary" : "outline"}
                  className={`size-7 shrink-0 justify-center rounded-full p-0 tabular-nums ${
                    index === 0 ? "font-semibold" : "text-muted-foreground"
                  }`}
                >
                  {index + 1}
                </Badge>
                {product.image ? (
                  <img
                    src={product.image}
                    alt=""
                    className="size-10 shrink-0 rounded-md border object-cover"
                    loading="lazy"
                  />
                ) : (
                  <span className="flex size-10 shrink-0 items-center justify-center rounded-md border bg-muted/40 text-muted-foreground">
                    <Utensils className="size-4" aria-hidden="true" />
                  </span>
                )}
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium">{product.name}</p>
                  <p className="truncate text-xs text-muted-foreground">
                    {product.category}
                  </p>
                </div>
                <div className="shrink-0 text-right">
                  <p className="text-sm font-semibold tabular-nums">
                    {product.quantity} un.
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {formatMoneda(product.revenue)}
                  </p>
                </div>
              </li>
            ))}
          </ol>
        )}
      </CardContent>
    </Card>
  );
}
