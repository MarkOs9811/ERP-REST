import { useQuery } from "@tanstack/react-query";
import { GetAsistencia } from "../../service/GetAsistencia";
import { capitalizeFirstLetter } from "../../hooks/FirstLetterUp";
import { Link } from "react-router-dom";
import { ArrowUpRight, UsersRound } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "../ui/avatar";
import { Badge } from "../ui/badge";
import { Button } from "../ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "../ui/card";

export function UsuariosActivosHome() {
  const {
    data: asistenciaResponse,
    isLoading,
    isError,
  } = useQuery({
    queryKey: ["usuariosActivos"],
    queryFn: GetAsistencia,
    retry: 1,
    refetchOnWindowFocus: false,
  });

  const listaAsistenciaHoy = Array.isArray(
    asistenciaResponse?.listaAsistenciaHoy,
  )
    ? asistenciaResponse.listaAsistenciaHoy
    : [];

  return (
    <Card className="h-full overflow-hidden border-border/70 bg-card shadow-sm">
      <CardHeader className="flex flex-row items-start justify-between gap-3 border-b p-5">
        <div className="flex items-start gap-3">
          <span className="flex size-10 shrink-0 items-center justify-center rounded-lg border bg-background text-muted-foreground">
            <UsersRound className="size-5" aria-hidden="true" />
          </span>
          <div className="space-y-1">
            <CardTitle className="text-base">Equipo en turno</CardTitle>
            <CardDescription>Asistencia registrada para hoy.</CardDescription>
          </div>
        </div>
        <Badge variant="secondary" className="tabular-nums">
          {isLoading ? "—" : listaAsistenciaHoy.length}
        </Badge>
      </CardHeader>

      <CardContent className="p-5">
        {isLoading ? (
          <div className="space-y-3" role="status" aria-label="Cargando equipo">
            {[1, 2, 3].map((item) => (
              <div key={item} className="flex items-center gap-3">
                <div className="size-9 animate-pulse rounded-full bg-muted" />
                <div className="h-4 w-36 animate-pulse rounded bg-muted" />
              </div>
            ))}
          </div>
        ) : isError ? (
          <p className="text-sm text-destructive" role="alert">
            No se pudo cargar la asistencia.
          </p>
        ) : listaAsistenciaHoy.length === 0 ? (
          <div className="flex min-h-28 flex-col items-center justify-center gap-2 text-center">
            <p className="text-sm font-medium">Sin asistencias registradas</p>
            <p className="text-xs text-muted-foreground">
              El equipo aparecerá aquí cuando inicie su turno.
            </p>
          </div>
        ) : (
          <>
            <ul className="divide-y">
              {listaAsistenciaHoy.slice(0, 4).map((usuario) => {
                const nombre =
                  capitalizeFirstLetter(
                    (usuario?.empleado?.nombre || "").toLowerCase(),
                  ) || "Usuario";
                const apellidos = capitalizeFirstLetter(
                  (usuario?.empleado?.apellidos || "").toLowerCase(),
                );
                const iniciales = `${nombre.charAt(0)}${apellidos.charAt(0) || ""}`;
                const foto =
                  usuario.empleado?.empleado?.usuario?.foto_url || undefined;

                return (
                  <li
                    key={usuario.id}
                    className="flex items-center gap-3 py-3 first:pt-0 last:pb-0"
                  >
                    <Avatar className="size-9 border">
                      <AvatarImage src={foto} alt="" />
                      <AvatarFallback className="text-xs font-medium">
                        {iniciales}
                      </AvatarFallback>
                    </Avatar>
                    <span className="min-w-0 flex-1 truncate text-sm font-medium">
                      {nombre} {apellidos}
                    </span>
                    <span className="size-2 rounded-full bg-emerald-500" aria-label="En turno" />
                  </li>
                );
              })}
            </ul>
            <div className="mt-4 border-t pt-3">
              <Button asChild variant="link" size="sm" className="h-auto gap-1 p-0">
                <Link to="/rr.hh/asistencia">
                  Ver asistencia
                  <ArrowUpRight className="size-3.5" aria-hidden="true" />
                </Link>
              </Button>
            </div>
          </>
        )}
      </CardContent>
    </Card>
  );
}
