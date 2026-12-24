import { useEffect, useState } from "react";
import { TablasGenerales } from "../componentesReutilizables/TablasGenerales";
import { useQuery } from "@tanstack/react-query";
import { GetRegistrosCajas } from "../../service/accionesVentas/GetRegistrosCajas";

// 🔥 IMPORTAMOS EL HELPER DE MONEDA
import { formatMoneda } from "../../utils/currency";
import { Skeleton } from "../ui/skeleton";

export function RegistrosCajasList({ search }) {
  const [registrosCajasFilter, setRegistrosCajasFilter] = useState([]);

  const {
    data: registrosCajasData = [],
    isLoading: loadingRegistrosCajas,
    error: errorRegistrosCajas,
  } = useQuery({
    queryKey: ["registrosCajas"],
    queryFn: GetRegistrosCajas,
    refetchOnWindowFocus: false,
    retry: false,
  });

  useEffect(() => {
    if (!registrosCajasData) return;
    const searchLower = search?.toLowerCase() || "";
    const resultado = registrosCajasData.filter((items) => {
      const { usuario, caja, fechaApertura } = items;
      const usuarioNombreCompleto = `${
        usuario?.empleado?.persona?.nombre || ""
      } ${usuario?.empleado?.persona?.apellidos || ""}`.toLowerCase();

      const cajaNombre = caja?.nombreCaja?.toLowerCase() || "";
      const fechaAperturaStr = fechaApertura
        ? fechaApertura.toString().toLowerCase()
        : "";

      return (
        usuarioNombreCompleto.includes(searchLower) ||
        cajaNombre.includes(searchLower) ||
        fechaAperturaStr.includes(searchLower)
      );
    });

    setRegistrosCajasFilter(resultado);
  }, [search, registrosCajasData]);

  const column = [
    {
      name: "ID",
      selector: (row) => row.id,
      sortable: true,
      wrap: true,
      center: false,
    },
    {
      name: "Estado",
      cell: (row) => {
        const abierta = row.fechaCierre === null && row.horaCierre === null;
        return (
          <span
            style={{
              // 🔥 Alineado al Sistema de Diseño Fire Wok
              backgroundColor: abierta ? "var(--bg-emerald-soft)" : "#f3f4f6",
              color: abierta ? "var(--fw-emerald)" : "var(--brand-secondary)",
              fontWeight: "600",
              padding: "6px 12px",
              borderRadius: "var(--radius-pill)", // Borde redondeado del sistema
              display: "inline-block",
              textTransform: "capitalize",
            }}
          >
            {abierta ? "En venta" : "Cerrada"}
          </span>
        );
      },
    },
    {
      name: "Usuario",
      selector: (row) =>
        `${row.usuario?.empleado?.persona?.nombre || ""} ${
          row.usuario?.empleado?.persona?.apellidos || ""
        }`,
      sortable: true,
      wrap: true,
      center: false,
    },
    {
      name: "Caja",
      selector: (row) => row.caja?.nombreCaja || "",
      sortable: true,
      wrap: true,
      center: true,
    },
    {
      name: "Monto Inicial",
      // 🔥 USO DEL HELPER
      selector: (row) => formatMoneda(row.montoInicial),
      sortable: true,
      wrap: true,
      center: true,
    },
    {
      name: "Monto Final",
      // 🔥 USO DEL HELPER
      selector: (row) => formatMoneda(row.montoFinal),
      sortable: true,
      wrap: true,
      center: true,
    },
    {
      name: "Monto Dejado",
      // 🔥 USO DEL HELPER
      selector: (row) => formatMoneda(row.montoDejado),
      sortable: true,
      wrap: true,
      center: true,
    },
    {
      name: "Fecha Apertura",
      selector: (row) => row.fechaApertura ?? "",
      sortable: true,
      wrap: true,
      center: true,
    },
    {
      name: "Hora Apertura",
      selector: (row) => row.horaApertura ?? "",
      sortable: true,
      wrap: true,
      center: true,
    },
    {
      name: "Fecha Cierre",
      selector: (row) => row.fechaCierre ?? "",
      sortable: true,
      wrap: true,
      center: true,
    },
    {
      name: "Hora Cierre",
      selector: (row) => row.horaCierre ?? "",
      sortable: true,
      wrap: true,
      center: true,
    },
  ];

  const conditionalRowStyles = [
    {
      when: (row) => row.fechaCierre === null && row.horaCierre === null,
      style: {
        color: "var(--fw-emerald)", // Alineado al diseño
        fontWeight: "bold",
      },
    },
    {
      when: (row) => row.fechaCierre !== null && row.horaCierre !== null,
      style: {
        backgroundColor: "#f9fafb",
        color: "var(--text-muted)", // Alineado al diseño
      },
    },
  ];

  if (loadingRegistrosCajas) {
    return (
      <div aria-busy="true" className="space-y-3 p-4">
        <span className="sr-only" role="status">
          Cargando registros de caja...
        </span>
        <div className="flex gap-3 border-b pb-3">
          {[0, 1, 2, 3, 4, 5].map((item) => (
            <Skeleton key={item} className="h-4 flex-1" />
          ))}
        </div>
        {[0, 1, 2, 3, 4, 5].map((item) => (
          <div key={item} className="flex items-center gap-3 py-2">
            {[0, 1, 2, 3, 4, 5].map((cell) => (
              <Skeleton key={cell} className="h-4 flex-1" />
            ))}
          </div>
        ))}
      </div>
    );
  }

  if (errorRegistrosCajas) {
    return (
      <p
        role="alert"
        className="m-4 rounded-lg border border-destructive/30 bg-destructive/10 p-3 text-sm text-destructive"
      >
        No se pudieron cargar los registros de caja.
      </p>
    );
  }

  return (
    <div>
      <TablasGenerales
        datos={registrosCajasFilter}
        columnas={column}
        conditionalRowStyles={conditionalRowStyles}
      />
    </div>
  );
}
