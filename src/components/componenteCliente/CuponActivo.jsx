import { useQuery } from "@tanstack/react-query";
import {
  AlertCircle,
  ArrowRight,
  CalendarDays,
  Tag,
  TicketCheck,
} from "lucide-react";
import { Link } from "react-router-dom";

import { GetCampañaPromos } from "../../service/accionesClientes/GetCampañaPromos";
import { Badge } from "../ui/badge";
import { Button } from "../ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "../ui/card";

const formatDate = (dateValue) => {
  if (!dateValue) return "Sin fecha";
  const dateString = String(dateValue);
  const date = new Date(
    /^\d{4}-\d{2}-\d{2}$/.test(dateString)
      ? `${dateString}T12:00:00`
      : dateString,
  );
  if (Number.isNaN(date.getTime())) return "Sin fecha";

  return date.toLocaleDateString("es-PE", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

function CampaignCardContent({ children }) {
  return (
    <CardContent className="flex flex-1 flex-col items-center justify-center gap-3 px-5 pb-5 text-center sm:px-6 sm:pb-6">
      {children}
    </CardContent>
  );
}

export function CuponActivoHome() {
  const {
    data: response = [],
    isLoading,
    isError,
  } = useQuery({
    queryKey: ["campanasPromos"],
    queryFn: GetCampañaPromos,
    refetchOnWindowFocus: false,
    retry: 1,
  });

  const campaigns = Array.isArray(response)
    ? response
    : Array.isArray(response?.data)
      ? response.data
      : [];
  const activeCampaign = campaigns[0];

  if (isLoading || isError) {
    return (
      <Card className="flex h-full min-h-[280px] py-0">
        <CardHeader className="px-5 pt-5 sm:px-6 sm:pt-6">
          <CardTitle className="text-base">Cupones y promociones</CardTitle>
          <CardDescription>
            Beneficios vigentes para tus clientes.
          </CardDescription>
        </CardHeader>
        <CampaignCardContent>
          {isLoading ? (
            <div
              className="size-6 animate-spin rounded-full border-2 border-muted-foreground/20 border-t-primary"
              role="status"
              aria-label="Cargando campañas"
            />
          ) : (
            <AlertCircle
              className="size-6 text-destructive"
              aria-hidden="true"
            />
          )}
          <p className="text-sm text-muted-foreground">
            {isLoading
              ? "Cargando promociones..."
              : "No se pudieron cargar las promociones."}
          </p>
        </CampaignCardContent>
      </Card>
    );
  }

  return (
    <Card className="flex h-full min-h-[280px] py-0">
      <CardHeader className="flex flex-row items-start justify-between gap-3 px-5 pt-5 sm:px-6 sm:pt-6">
        <div className="space-y-1">
          <CardTitle className="text-base">Cupones y promociones</CardTitle>
          <CardDescription>Beneficios vigentes para tus clientes.</CardDescription>
        </div>
        <span className="flex size-9 shrink-0 items-center justify-center rounded-lg border bg-muted/40 text-muted-foreground">
          <Tag className="size-4" aria-hidden="true" />
        </span>
      </CardHeader>

      {activeCampaign ? (
        <CardContent className="flex flex-1 flex-col px-5 pb-5 sm:px-6 sm:pb-6">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <Badge variant="secondary" className="gap-1.5">
              <TicketCheck className="size-3.5" aria-hidden="true" />
              Promoción activa
            </Badge>
            <span className="text-xs text-muted-foreground">
              {campaigns.length} {campaigns.length === 1 ? "campaña" : "campañas"}
            </span>
          </div>

          <h3 className="line-clamp-1 text-lg font-semibold tracking-tight">
            {activeCampaign.nombre || "Promoción especial"}
          </h3>
          <p className="mt-1 text-sm text-muted-foreground">
            {activeCampaign.descuento
              ? `${activeCampaign.descuento}% de descuento`
              : "Beneficio especial"}
          </p>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-lg border bg-muted/30 px-3 py-2.5">
            <span className="text-xs font-medium text-muted-foreground">
              Código del cupón
            </span>
            <span className="font-mono text-sm font-semibold tracking-wide">
              {activeCampaign.codigo_cupon || "CUPON"}
            </span>
          </div>

          <div className="mt-auto flex flex-wrap items-center justify-between gap-3 border-t pt-4">
            <p className="flex items-center gap-2 text-sm text-muted-foreground">
              <CalendarDays className="size-4" aria-hidden="true" />
              Hasta {formatDate(activeCampaign.fecha_fin)}
            </p>
            <Button asChild size="sm" variant="outline" className="gap-2">
              <Link to="/clientes/fidelizacion">
                Administrar
                <ArrowRight className="size-4" aria-hidden="true" />
              </Link>
            </Button>
          </div>
        </CardContent>
      ) : (
        <CampaignCardContent>
          <span className="flex size-10 items-center justify-center rounded-lg border bg-muted/40 text-muted-foreground">
            <Tag className="size-5" aria-hidden="true" />
          </span>
          <div className="space-y-1">
            <h3 className="font-medium">Aún no hay promociones</h3>
            <p className="text-sm text-muted-foreground">
              Crea un cupón para ofrecer beneficios a tus clientes.
            </p>
          </div>
          <Button asChild size="sm" className="gap-2">
            <Link to="/clientes/fidelizacion">
              Ver campañas
              <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
          </Button>
        </CampaignCardContent>
      )}
    </Card>
  );
}
