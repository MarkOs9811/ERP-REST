import {
  CalendarDays,
  CreditCard,
  Printer,
  ReceiptText,
  ShoppingBag,
  UserRound,
} from "lucide-react";
import { TicketImpresion } from "../componenteVender/TiketsType/TicketImpresion";
import { useReactToPrint } from "react-to-print";
import { useRef } from "react";

import { formatearFecha } from "../../utils/formatearFechas";
import { Badge } from "../ui/badge";
import { Button } from "../ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "../ui/card";

const formatMoney = (value) => {
  const amount = Number(value);
  return `S/ ${(Number.isFinite(amount) ? amount : 0).toFixed(2)}`;
};

export function ModalDetallesVentas({ dataVentas }) {
  const venta = dataVentas ?? {};
  const {
    id,
    created_at,
    usuario,
    idMetodo,
    subTotal,
    igv,
    descuento,
    total,
    boleta,
    factura,
    pedido = {},
  } = venta;

  const detallePedidos =
    pedido?.detalle_pedidos ||
    venta?.pedido_web?.detalles_pedido ||
    venta?.detalle_pedidos_web ||
    [];

  const documento = boleta
    ? `Boleta B001-${boleta.numero}`
    : factura
      ? `Factura F001-${factura.numero}`
      : "Boleta Simple";

  const componentRef = useRef();
  const handlePrint = useReactToPrint({
    contentRef: componentRef,
  });

  const cliente = pedido?.cliente || venta?.cliente || {};
  const personaVendedor = usuario?.empleado?.persona;
  const nombreVendedor = personaVendedor
    ? `${personaVendedor.nombre || ""} ${personaVendedor.apellidos || ""}`.trim()
    : "No disponible";

  const ventaParaImpresion = {
    tipo_comprobante: boleta
      ? "BOLETA DE VENTA"
      : factura
        ? "FACTURA"
        : "TICKET DE VENTA",
    serie_correlativo: documento,
    fecha: created_at,
    cliente: {
      nombre: cliente?.nombre || "Público General",
      documento: cliente?.documento || "---",
    },
    productos: detallePedidos.map((item) => ({
      cantidad: item.cantidad,
      descripcion: item.producto?.nombre || item.plato?.nombre || "Desconocido",
      precio_unitario:
        parseFloat(item.precio_unitario) || parseFloat(item.plato?.precio) || 0,
    })),
    subtotal: subTotal,
    igv,
    total,
    idMetodo: idMetodo || "N/A",
    observacion: pedido?.observaciones || venta?.observacion || "",
  };

  if (!dataVentas) {
    return (
      <div
        role="status"
        className="flex items-center justify-center gap-2 py-12 text-sm text-muted-foreground"
      >
        <span className="size-4 animate-spin rounded-full border-2 border-current border-r-transparent" />
        Cargando detalles de la venta...
      </div>
    );
  }

  const informacion = [
    {
      label: "Fecha",
      value: created_at ? formatearFecha(created_at) : "No disponible",
      icon: CalendarDays,
    },
    { label: "Vendedor", value: nombreVendedor, icon: UserRound },
    { label: "Método de pago", value: idMetodo || "No disponible", icon: CreditCard },
    {
      label: "Tipo de venta",
      value: pedido?.tipoVenta || "No disponible",
      icon: ReceiptText,
    },
    {
      label: "Cliente",
      value: cliente?.nombre || "Público General",
      description: cliente?.documento || "Sin documento",
      icon: UserRound,
    },
  ];

  return (
    <div className="mx-auto w-full max-w-4xl space-y-5">
      <header className="flex items-start gap-3">
        <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
          <ReceiptText className="size-5" aria-hidden="true" />
        </span>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-xl font-semibold tracking-tight">
              Venta #{id}
            </h2>
            <Badge variant="outline">{documento}</Badge>
          </div>
          <p className="mt-1 text-sm text-muted-foreground">
            Resumen de productos y pago de esta venta.
          </p>
        </div>
      </header>

      <section
        aria-label="Información de la venta"
        className="grid gap-3 sm:grid-cols-2"
      >
        {informacion.map(({ label, value, description, icon: Icon }) => (
          <Card key={label} className="min-w-0 shadow-none">
            <CardContent className="flex items-start gap-3 p-3.5">
              <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-muted text-muted-foreground">
                <Icon className="size-4" aria-hidden="true" />
              </span>
              <div className="min-w-0">
                <p className="text-xs font-medium text-muted-foreground">
                  {label}
                </p>
                <p className="mt-1 truncate text-sm font-medium">{value}</p>
                {description && (
                  <p className="mt-0.5 truncate text-xs text-muted-foreground">
                    {description}
                  </p>
                )}
              </div>
            </CardContent>
          </Card>
        ))}
      </section>

      <Card className="shadow-none">
        <CardHeader className="border-b bg-muted/20 px-4 py-3">
          <CardTitle className="text-base">Detalle de productos</CardTitle>
          <CardDescription>
            {detallePedidos.length}{" "}
            {detallePedidos.length === 1 ? "producto" : "productos"}
          </CardDescription>
        </CardHeader>
        <CardContent className="p-0">
          {detallePedidos.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full table-fixed text-xs sm:text-sm">
                <caption className="sr-only">
                  Productos incluidos en la venta #{id}
                </caption>
                <thead className="bg-muted/30 text-xs text-muted-foreground">
                  <tr className="border-b">
                    <th
                      scope="col"
                      className="px-2 py-3 text-left font-medium"
                    >
                      Producto
                    </th>
                    <th
                      scope="col"
                      className="w-16 px-1 py-3 text-center font-medium"
                    >
                      Cantidad
                    </th>
                    <th
                      scope="col"
                      className="w-20 px-1 py-3 text-right font-medium"
                    >
                      Precio unitario
                    </th>
                    <th
                      scope="col"
                      className="w-20 px-2 py-3 text-right font-medium"
                    >
                      Subtotal
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {detallePedidos.map((item, index) => {
                    const precio =
                      parseFloat(item.precio_unitario) ||
                      parseFloat(item.plato?.precio) ||
                      0;
                    const cantidad = Number(item.cantidad) || 0;
                    const nombre =
                      item.producto?.nombre ||
                      item.plato?.nombre ||
                      "Desconocido";

                    return (
                      <tr
                        key={item.id ?? `${nombre}-${index}`}
                        className="transition-colors hover:bg-muted/30"
                      >
                        <th
                          scope="row"
                          className="break-words px-2 py-3 text-left font-medium"
                        >
                          {nombre}
                        </th>
                        <td className="px-1 py-3 text-center text-muted-foreground">
                          {cantidad}
                        </td>
                        <td className="whitespace-nowrap px-1 py-3 text-right tabular-nums">
                          {formatMoney(precio)}
                        </td>
                        <td className="whitespace-nowrap px-2 py-3 text-right font-medium tabular-nums">
                          {formatMoney(cantidad * precio)}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="flex flex-col items-center gap-2 px-4 py-9 text-center">
              <span className="flex size-10 items-center justify-center rounded-full bg-muted text-muted-foreground">
                <ShoppingBag className="size-5" aria-hidden="true" />
              </span>
              <p className="text-sm font-medium">Sin productos registrados</p>
              <p className="text-xs text-muted-foreground">
                Esta venta no tiene productos para mostrar.
              </p>
            </div>
          )}
        </CardContent>
      </Card>

      <Card className="border-primary/15 bg-gradient-to-br from-card to-muted/30 shadow-none">
        <CardHeader className="px-4 pb-2 pt-4">
          <CardTitle className="text-base">Resumen de pago</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3 px-4 pb-4">
          <div className="flex items-center justify-between gap-4 text-sm">
            <span className="text-muted-foreground">Subtotal</span>
            <span className="tabular-nums">{formatMoney(subTotal)}</span>
          </div>
          <div className="flex items-center justify-between gap-4 text-sm">
            <span className="text-muted-foreground">IGV</span>
            <span className="tabular-nums">{formatMoney(igv)}</span>
          </div>
          <div className="flex items-center justify-between gap-4 text-sm">
            <span className="text-muted-foreground">Descuento</span>
            <span className="tabular-nums">{formatMoney(descuento)}</span>
          </div>
          <div className="flex items-center justify-between gap-4 border-t pt-3">
            <span className="font-semibold">Total</span>
            <span className="text-xl font-bold tabular-nums">
              {formatMoney(total)}
            </span>
          </div>
        </CardContent>
      </Card>

      <div className="flex justify-end pb-1">
        <Button type="button" onClick={handlePrint} className="w-full sm:w-auto">
          <Printer className="size-4" aria-hidden="true" />
          Imprimir ticket
        </Button>
        <div className="hidden">
          <TicketImpresion ref={componentRef} venta={ventaParaImpresion} />
        </div>
      </div>
    </div>
  );
}
