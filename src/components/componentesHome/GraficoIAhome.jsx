import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  Area,
  AreaChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  XAxis,
  YAxis,
} from "recharts";
import { ChartNoAxesCombined, CreditCard } from "lucide-react";

import { getVentas } from "../../service/ObtenerVentasDetalle";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "../ui/card";
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "../ui/chart";

const CHART_COLORS = [
  "var(--chart-1)",
  "var(--chart-2)",
  "var(--chart-3)",
  "var(--chart-4)",
  "var(--chart-5)",
];

const SALES_CHART_CONFIG = {
  actual: {
    label: "Ventas reales",
    color: "var(--chart-2)",
  },
};

const PAYMENT_CHART_CONFIG = {
  total: {
    label: "Ingresos",
    color: "var(--chart-1)",
  },
};

const formatCurrency = (value) =>
  new Intl.NumberFormat("es-PE", {
    style: "currency",
    currency: "PEN",
    maximumFractionDigits: 0,
  }).format(Number(value || 0));

const getDateKey = (value) => {
  if (!value) return null;
  const dateValue = String(value);
  return /^\d{4}-\d{2}-\d{2}/.test(dateValue) ? dateValue.slice(0, 10) : null;
};

const getDateOffset = (date, offset) => {
  const shifted = new Date(date);
  shifted.setDate(shifted.getDate() + offset);
  return shifted;
};

const getLocalDateKey = (date) =>
  `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;

export function GraficoIAhome() {
  const {
    data: salesResponse = [],
    isLoading: isLoadingSales,
    isError: isErrorSales,
  } = useQuery({
    queryKey: ["ventas"],
    queryFn: getVentas,
    refetchOnWindowFocus: false,
    retry: 1,
  });
  const sales = Array.isArray(salesResponse) ? salesResponse : [];
  const today = new Date();
  const todayKey = getLocalDateKey(today);

  const chartData = useMemo(() => {
    const salesByDate = new Map();
    sales.forEach((sale) => {
      const dateKey = getDateKey(sale.fechaVenta || sale.created_at);
      if (!dateKey) return;
      salesByDate.set(
        dateKey,
        (salesByDate.get(dateKey) || 0) + Number(sale.total || 0),
      );
    });

    return Array.from({ length: 7 }, (_, index) => {
      const offset = index - 6;
      const date = getDateOffset(today, offset);
      const dateKey = getLocalDateKey(date);

      return {
        label: date.toLocaleDateString("es-PE", {
          day: "numeric",
          month: "short",
        }),
        actual: salesByDate.get(dateKey) ?? 0,
      };
    });
  }, [sales, todayKey]);

  const paymentData = useMemo(() => {
    const monthStart = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}-01`;
    const payments = new Map();

    sales.forEach((sale) => {
      const dateKey = getDateKey(sale.fechaVenta || sale.created_at);
      if (!dateKey || dateKey < monthStart) return;

      const rawMethod =
        sale.idMetodo ||
        sale.metodo_pago?.nombre ||
        sale.metodo_pago ||
        sale.pago?.metodoPago ||
        "Sin especificar";
      const method =
        typeof rawMethod === "string" ? rawMethod.trim() : "Sin especificar";
      const entry = payments.get(method) || {
        name: method,
        total: 0,
        count: 0,
      };
      entry.total += Number(sale.total || 0);
      entry.count += 1;
      payments.set(method, entry);
    });

    return [...payments.values()].sort(
      (first, second) => second.total - first.total,
    );
  }, [sales, todayKey]);
  return (
    <div className="grid min-w-0 grid-cols-1 gap-4 xl:grid-cols-2">
      <Card className="min-w-0 overflow-hidden border-border/70 bg-card shadow-sm">
        <CardHeader className="flex flex-row items-start gap-3 border-b p-4">
          <span className="flex size-10 shrink-0 items-center justify-center rounded-lg border bg-muted/40 text-muted-foreground">
            <ChartNoAxesCombined className="size-5" aria-hidden="true" />
          </span>
          <div className="space-y-1">
            <CardTitle className="text-sm">Ventas por día</CardTitle>
            <CardDescription>Ventas reales · últimos 7 días.</CardDescription>
          </div>
        </CardHeader>
        <CardContent className="p-3 sm:p-4">
          {isLoadingSales ? (
            <div className="h-72 animate-pulse rounded-md bg-muted" />
          ) : isErrorSales ? (
            <div
              className="flex h-72 items-center justify-center text-sm text-destructive"
              role="alert"
            >
              No se pudieron cargar las ventas.
            </div>
          ) : (
            <ChartContainer config={SALES_CHART_CONFIG} className="h-72 w-full">
              <AreaChart
                data={chartData}
                margin={{ top: 8, right: 12, bottom: 0, left: 0 }}
              >
                <defs>
                  <linearGradient
                    id="salesActualFill"
                    x1="0"
                    y1="0"
                    x2="0"
                    y2="1"
                  >
                    <stop
                      offset="0%"
                      stopColor="var(--chart-2)"
                      stopOpacity={0.18}
                    />
                    <stop
                      offset="100%"
                      stopColor="var(--chart-2)"
                      stopOpacity={0}
                    />
                  </linearGradient>
                </defs>
                <CartesianGrid
                  vertical={false}
                  stroke="var(--border)"
                  strokeDasharray="3 3"
                />
                <XAxis
                  dataKey="label"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: "var(--muted-foreground)", fontSize: 12 }}
                  minTickGap={18}
                />
                <YAxis
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: "var(--muted-foreground)", fontSize: 12 }}
                  tickFormatter={(value) =>
                    value >= 1000
                      ? `S/ ${(value / 1000).toFixed(1)}k`
                      : `S/ ${value}`
                  }
                  width={64}
                />
                <ChartTooltip
                  content={
                    <ChartTooltipContent
                      formatter={(value, name) => (
                        <>
                          <span className="text-muted-foreground">{name}</span>
                          <span className="font-medium">
                            {formatCurrency(value)}
                          </span>
                        </>
                      )}
                    />
                  }
                />
                <Area
                  type="monotone"
                  dataKey="actual"
                  name="Ventas reales"
                  stroke="var(--chart-2)"
                  strokeWidth={2}
                  fill="url(#salesActualFill)"
                  connectNulls={false}
                  activeDot={{ r: 4 }}
                />
              </AreaChart>
            </ChartContainer>
          )}
        </CardContent>
      </Card>

      <Card className="min-w-0 overflow-hidden border-border/70 bg-card shadow-sm">
        <CardHeader className="flex flex-row items-start gap-3 border-b p-4">
          <span className="flex size-10 shrink-0 items-center justify-center rounded-lg border bg-muted/40 text-muted-foreground">
            <CreditCard className="size-5" aria-hidden="true" />
          </span>
          <div className="space-y-1">
            <CardTitle className="text-sm">Métodos de pago</CardTitle>
            <CardDescription>Distribución de ingresos del mes.</CardDescription>
          </div>
        </CardHeader>
        <CardContent className="p-3 sm:p-4">
          {isLoadingSales ? (
            <div className="h-72 animate-pulse rounded-md bg-muted" />
          ) : isErrorSales ? (
            <div
              className="flex h-72 items-center justify-center text-sm text-destructive"
              role="alert"
            >
              No se pudieron cargar los métodos de pago.
            </div>
          ) : paymentData.length === 0 ? (
            <div className="flex h-72 flex-col items-center justify-center gap-2 text-center">
              <p className="text-sm font-medium">
                Aún no se han registrado pagos en el periodo.
              </p>
            </div>
          ) : (
            <>
              <ChartContainer
                config={PAYMENT_CHART_CONFIG}
                className="h-60 w-full"
              >
                <PieChart>
                  <Pie
                    data={paymentData}
                    dataKey="total"
                    nameKey="name"
                    innerRadius="57%"
                    outerRadius="78%"
                    paddingAngle={3}
                    stroke="var(--card)"
                    strokeWidth={3}
                  >
                    {paymentData.map((payment, index) => (
                      <Cell
                        key={payment.name}
                        fill={CHART_COLORS[index % CHART_COLORS.length]}
                      />
                    ))}
                  </Pie>
                  <ChartTooltip
                    content={
                      <ChartTooltipContent
                        hideLabel
                        formatter={(value, _name, item) => (
                          <div className="flex flex-col gap-1">
                            <span className="font-medium">
                              {item.payload.name}
                            </span>
                            <span className="text-muted-foreground">
                              {formatCurrency(value)} · {item.payload.count}{" "}
                              ventas
                            </span>
                          </div>
                        )}
                      />
                    }
                  />
                </PieChart>
              </ChartContainer>
              <div className="mt-3 flex flex-wrap justify-center gap-x-4 gap-y-2">
                {paymentData.map((payment, index) => (
                  <span
                    key={payment.name}
                    className="inline-flex items-center gap-1.5 text-xs text-muted-foreground"
                  >
                    <span
                      className="size-2 rounded-full"
                      style={{
                        backgroundColor:
                          CHART_COLORS[index % CHART_COLORS.length],
                      }}
                      aria-hidden="true"
                    />
                    {payment.name}
                  </span>
                ))}
              </div>
            </>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
