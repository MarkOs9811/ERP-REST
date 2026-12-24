import { useMemo, useState } from "react";
import { GetMisSolicitudes } from "../../service/GetMisSolicitudes";
import { TablasGenerales } from "../componentesReutilizables/TablasGenerales";
import { CheckCheck } from "lucide-react";
import ModalAlertQuestion from "../componenteToast/ModalAlertQuestion";
import axiosInstance from "../../api/AxiosInstance";
import ToastAlert from "../componenteToast/ToastAlert";
import ModalRight from "../componentesReutilizables/ModalRight";
import {
  BtnEditar,
  BtnEliminar,
} from "../componentesReutilizables/BotonesAccion";
import { FormEditarSolicitud } from "./FormEditarSolicitud";
import { useQuery } from "@tanstack/react-query";
import { BadgeComponent } from "../componentesReutilizables/BadgeComponent";
import { Button } from "../ui/button";
import { Skeleton } from "../ui/skeleton";

export function SolicitudesList({ search }) {
  const [alertEliminar, setAlertEliminar] = useState(false);
  const [dataSolicitud, setDatoSolicitud] = useState([]);
  const [modalEditarSoli, setModalEditarSoli] = useState(false);
  const {
    data: misSolicitudes = [],
    isLoading,
    isError,
    error,
  } = useQuery({
    queryKey: ["misSolicitudes"],
    queryFn: GetMisSolicitudes,
  });

  const filterSolicitudes = useMemo(() => {
    if (!misSolicitudes) return [];

    const searchLower = search?.toLowerCase() || "";

    if (!searchLower) {
      return misSolicitudes;
    }

    return misSolicitudes.filter((items) => {
      const { usuario, categoria, nombre_producto } = items;

      const usuarioNombreCompleto = `${
        usuario?.empleado?.persona?.nombre || ""
      } ${usuario?.empleado?.persona?.apellidos || ""}`.toLowerCase();

      const productoName = (nombre_producto || "").toLowerCase();
      const cat = (categoria?.nombre || "").toLowerCase();

      return (
        usuarioNombreCompleto.includes(searchLower) ||
        productoName.includes(searchLower) ||
        cat.includes(searchLower)
      );
    });
  }, [search, misSolicitudes]);

  const hanldeEliminarSoli = async (id) => {
    try {
      const response = await axiosInstance.delete(`/solicitudes/${id}`);
      if (response.data.success) {
        ToastAlert("success", "Solicitud eliminada con exito");
        return true;
      } else {
        ToastAlert("error", "Ocurrió un error al eliminar la solicitud");
        return false;
      }
    } catch (error) {
      ToastAlert("error", "Error de conexión", error);
      console.error("Error al eliminar la solicitud:", error);
      return false;
    }
  };

  if (isLoading) {
    return (
      <div aria-busy="true" className="space-y-3 p-4">
        <span className="sr-only" role="status">
          Cargando solicitudes...
        </span>
        <div className="flex gap-3 border-b pb-3">
          {[0, 1, 2, 3, 4].map((item) => (
            <Skeleton key={item} className="h-4 flex-1" />
          ))}
        </div>
        {[0, 1, 2, 3, 4, 5].map((item) => (
          <div key={item} className="flex items-center gap-3 py-2">
            {[0, 1, 2, 3, 4].map((cell) => (
              <Skeleton key={cell} className="h-4 flex-1" />
            ))}
          </div>
        ))}
      </div>
    );
  }
  if (error) {
    return (
      <div
        role="alert"
        className="m-4 rounded-lg border border-destructive/30 bg-destructive/10 p-3 text-sm text-destructive"
      >
        {error.message || "No se pudieron cargar las solicitudes."}
      </div>
    );
  }

  const columns = [
    {
      name: "ID",
      selector: (row) => row.id,
      sortable: true,
      width: "60px",
    },
    {
      name: "Acciones",
      cell: (row) => {
        const { estado } = row;
        return (
          <div className="flex justify-around py-2">
            {estado == 0 ? (
              <>
                <BtnEditar
                  onClick={() => {
                    setModalEditarSoli(true);
                    setDatoSolicitud(row);
                  }}
                  title="Editar Solicitud"
                />
                <BtnEliminar
                  onClick={() => {
                    setAlertEliminar(true);
                    setDatoSolicitud(row);
                  }}
                  title="Eliminar Solicitud"
                />
              </>
            ) : (
              <Button className="inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50 bg-primary text-primary-foreground shadow hover:bg-primary/90 btn-guardar w-full" variant="default">
                <CheckCheck className="text-auto" />
                Revisada
              </Button>
            )}
          </div>
        );
      },
      sortable: true,
      wrap: true,
    },
    {
      name: "estado",
      cell: (row) => {
        const { estado } = row;
        return (
          <BadgeComponent
            label={estado == 1 ? "Resuelta" : "Pendiente"}
            variant={estado == 1 ? "success" : "warning"}
            className="m-2"
          />
        );
      },
      sortable: true,
      wrap: true,
    },
    {
      name: "Producto",
      selector: (row) => row.nombre_producto,
      sortable: true,
      wrap: true,
    },
    {
      name: "Cantidad",
      selector: (row) => row.cantidad,
      sortable: true,
      wrap: true,
    },
    {
      name: "Medida",
      selector: (row) => row.unidad?.nombre,
      sortable: true,
    },
    {
      name: "Categoria",
      selector: (row) => row.categoria?.nombre,
      sortable: true,
      wrap: true,
    },
    {
      name: "Marca",
      selector: (row) => row.marcaProd,
      sortable: true,
      wrap: true,
    },
    {
      name: "Solicitante",
      selector: (row) =>
        row.usuario?.empleado?.persona?.nombre +
        " " +
        row.usuario?.empleado?.persona?.apellidos,
      sortable: true,
      wrap: true,
    },
    {
      name: "Area",
      selector: (row) => row.area.nombre,
      sortable: true,
      wrap: true,
    },
    {
      name: "Fecha",
      selector: (row) => row.created_at,
      sortable: true,
      wrap: true,
      format: (row) => {
        if (!row.created_at) {
          return "";
        }
        const date = new Date(row.created_at);
        if (isNaN(date.getTime())) {
          return "Fecha Inválida";
        }
        return `${date.toLocaleDateString()} ${date.toLocaleTimeString()}`;
      },
    },
  ];
  return (
    <div>
      <TablasGenerales datos={filterSolicitudes} columnas={columns} />

      <ModalAlertQuestion
        show={alertEliminar}
        idEliminar={dataSolicitud?.id}
        handleCloseModal={() => setAlertEliminar(false)}
        handleEliminar={hanldeEliminarSoli}
        tipo={"solicitud"}
        nombre={dataSolicitud?.nombre_producto}
      />
      <ModalRight
        isOpen={modalEditarSoli}
        onClose={() => setModalEditarSoli(false)}
        title={"Editar Solicitud"}
        hideFooter={true}
        width={"650px"}
      >
        {({ handleClose }) => (
          <FormEditarSolicitud
            dataSolicitud={dataSolicitud}
            onClose={handleClose}
          />
        )}
      </ModalRight>
    </div>
  );
}
