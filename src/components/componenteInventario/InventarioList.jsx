import { useState, useEffect, useCallback, useMemo } from "react";
import { useEstadoAsyn } from "../../hooks/EstadoAsync";
import { GetInventario } from "../../service/GetInventario";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faEyeSlash } from "@fortawesome/free-regular-svg-icons";

import { useQuery, useQueryClient } from "@tanstack/react-query";
import { TablasGenerales } from "../componentesReutilizables/TablasGenerales";
import ModalAlertQuestion from "../componenteToast/ModalAlertQuestion";
import {
  BtnEditar,
  BtnEliminar,
} from "../componentesReutilizables/BotonesAccion";
import axiosInstance from "../../api/AxiosInstance";
import ToastAlert from "../componenteToast/ToastAlert";
import ModalAlertActivar from "../componenteToast/ModalAlertActivar";
import ModalRight from "../componentesReutilizables/ModalRight";
import { FormEditarInventario } from "./FormEditarInventario";
import { AlertCircle, Eye, EyeIcon } from "lucide-react";
import { Button } from "../ui/button";
import { Skeleton } from "../ui/skeleton";

export function InventarioList({ search }) {
  const [inventario, setInvetario] = useState([]);
  const [filterInventario, setFilterInventario] = useState([]);
  const queryClient = useQueryClient();

  const [modalEdit, setModalEdit] = useState(false);
  const [questionEliminar, setQuestionEliminar] = useState(false);
  const [questionActivar, setQuestionActivar] = useState(false);
  const [dataProducto, setdataProducto] = useState([]);

  const fetchInventario = useCallback(async () => {
    const result = await GetInventario();
    if (result.success) {
      setInvetario(result.data);
      setFilterInventario(result.data);
    } else {
      setHasError(true); // Si ocurre un error, lo manejamos aquí
    }
  }, []);

  const {
    data: inventarioData,
    isLoading,
    isError,
  } = useQuery({
    queryKey: ["inventario"],
    queryFn: GetInventario,
  });
  const { loading, error, execute } = useEstadoAsyn(fetchInventario);
  const [hasError, setHasError] = useState(false); // Para manejar el estado de error

  // useEffect para ejecutar la función asíncrona cuando sea necesario
  useEffect(() => {
    if (!hasError) {
      execute();
    }
  }, []);

  // Filtro de búsqueda
  const filteredInventario = useMemo(() => {
    if (!inventarioData) return [];

    return inventarioData.filter((item) => {
      const { nombre, marca, presentacion, descripcion, codigoProd } = item;
      const searchLower = search.toLowerCase();

      return (
        (nombre && nombre.toLowerCase().includes(searchLower)) ||
        (marca && marca.toLowerCase().includes(searchLower)) ||
        (presentacion && presentacion.toLowerCase().includes(searchLower)) ||
        (descripcion && descripcion.toLowerCase().includes(searchLower)) ||
        (codigoProd && codigoProd.toLowerCase().includes(searchLower))
      );
    });
  }, [search, inventarioData]);

  const handleOcultarProducto = async (id) => {
    try {
      const response = await axiosInstance.put(`/inventario/desactivar/${id}`);

      if (response.data.success) {
        ToastAlert("success", "Producto desactivado correctamente");
        queryClient.invalidateQueries(["inventario"]);
      } else {
        ToastAlert("error", "Ocurrió un error al desactivar");
      }
    } catch (error) {
      ToastAlert("Error", "Error de conexión" + error);
    }
  };
  const handleActivarProducto = async (id) => {
    try {
      const response = await axiosInstance.put(`/inventario/activar/${id}`);

      if (response.data.success) {
        ToastAlert("success", "Producto activado correctamente");
        queryClient.invalidateQueries(["inventario"]);
      } else {
        ToastAlert("error", "Ocurrió un error al activar");
      }
    } catch (error) {
      ToastAlert("Error", "Error de conexión" + error);
    }
  };

  const handleEliminarProducto = async (idProd) => {
    try {
      const response = await axiosInstance.delete(`/inventario/${idProd}`);

      if (response.data.success) {
        ToastAlert("success", "Producto eliminado correctamente");

        // Invalida la consulta para que se vuelva a cargar la tabla
        queryClient.invalidateQueries(["inventario"]);
      } else {
        ToastAlert("error", "Error al eliminar el producto");
      }
    } catch (error) {
      ToastAlert("error", "Error de conexión", error.message);
    }
  };

  const handleActualizarProducto = async (idProd) => {
    try {
      const response = await axiosInstance.delete(`/inventario/${idProd}`);

      if (response.data.success) {
        ToastAlert("success", "Producto eliminado correctamente");

        // Invalida la consulta para que se vuelva a cargar la tabla
        queryClient.invalidateQueries(["inventario"]);
      } else {
        ToastAlert("error", "Error al eliminar el producto");
      }
    } catch (error) {
      ToastAlert("error", "Error de conexión", error.message);
    }
  };

  // Definimos las columnas de la tabla
  const columns = [
    {
      name: "ID",
      selector: (row) => row.id,
      sortable: true,
      wrap: true,
      center: false,
    },
    {
      name: "Acciones",
      cell: (row) => {
        const { estado } = row;
        return (
          <div className="flex justify-around flex-wrap p-2">
            {estado == 1 ? (
              <>
                <BtnEditar
                  onClick={() => {
                    setModalEdit(true);
                    setdataProducto(row);
                  }}
                  title="Editar Producto"
                />

                <BtnEliminar
                  onClick={() => {
                    setQuestionEliminar(true);
                    setdataProducto(row);
                  }}
                  title="Eliminar Producto"
                />
              </>
            ) : (
              <Button
                className="inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50 bg-primary text-primary-foreground shadow hover:bg-primary/90 btn-activar"
                title="Activar el producto"
                onClick={() => {
                  setQuestionActivar(true);
                  setdataProducto(row);
                }}
                variant="default"
              >
                <EyeIcon />
              </Button>
            )}
          </div>
        );
      },
      sortable: true,
      wrap: true,
      center: false,
    },
    {
      name: "Codigo",
      selector: (row) => row.codigoProd,
      sortable: true,
      wrap: true,
    },
    {
      name: "Nombre",
      selector: (row) => row.nombre,
      sortable: true,
      wrap: true,
      center: false,
    },
    {
      name: "Descripcion",
      selector: (row) => row.descripcion,
      sortable: true,
      wrap: true,
      center: false,
    },
    {
      name: "Stock",
      selector: (row) => row.stock,
      sortable: true,
      wrap: true,
      center: false,
    },

    {
      name: "F.Venc",
      selector: (row) => {
        const today = new Date();
        const oneMonthAhead = new Date(today);
        oneMonthAhead.setMonth(today.getMonth() + 1); // Fecha dentro de 1 mes
        const fechaVencimiento = new Date(row.fecha_vencimiento);

        // Determina si está por vencer, vencido o no
        const isNearExpiry =
          fechaVencimiento > today && fechaVencimiento <= oneMonthAhead;
        const isExpired = fechaVencimiento < today;

        return (
          <div>
            {isNearExpiry ? (
              <>
                <span className="flex flex-col items-start text-muted-foreground">
                  <span>{row.fecha_vencimiento}</span>
                  <div className="flex items-center">
                    <small>
                      <AlertCircle className="text-auto me-2" size={20} />
                    </small>
                    <span>Por Vencer</span>
                  </div>
                </span>
              </>
            ) : isExpired ? (
              <>
                <span className="flex flex-col items-start text-destructive">
                  <span>{row.fecha_vencimiento}</span>
                  <div className="flex items-center">
                    <small>
                      <AlertCircle className="me-2 text-auto" size={20} />
                    </small>
                    <span>Vencido</span>
                  </div>
                </span>
              </>
            ) : (
              <span className="text-emerald-600 dark:text-emerald-400">
                {row.fecha_vencimiento}
              </span>
            )}
          </div>
        );
      },
      sortable: true,
      wrap: true,
      center: false,
    },

    {
      name: "Categoria",
      selector: (row) => row.categoria?.nombre,
      sortable: true,
      wrap: true,
      center: false,
    },

    {
      name: "U. Medida",
      selector: (row) => row.unidad?.nombre,
      sortable: true,
      wrap: true,
      center: true,
    },
    {
      name: "Precio",
      selector: (row) => row.precio,
      center: true,
      sortable: true,
      wrap: true,
    },
    // Aquí puedes agregar más columnas si lo necesitas
  ];
  // Paso 3: Renderizado
  if (isLoading) {
    return (
      <div aria-busy="true" className="space-y-3 p-4">
        <span className="sr-only" role="status">
          Cargando inventario...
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
  if (isError) {
    return (
      <p
        role="alert"
        className="m-4 rounded-lg border border-destructive/30 bg-destructive/10 p-3 text-sm text-destructive"
      >
        No se pudo cargar el inventario.
      </p>
    );
  }

  // Renderizamos la tabla cuando todo está correcto
  return (
    <div>
      <TablasGenerales datos={filteredInventario} columnas={columns} />

      <ModalAlertQuestion
        show={questionEliminar}
        tipo={"Producto"}
        nombre={dataProducto.nombre}
        pregunta="¿Estas seguro de eliminar "
        idEliminar={dataProducto.id}
        handleCloseModal={() => setQuestionEliminar(false)}
        handleEliminar={handleEliminarProducto}
      />
      <ModalAlertQuestion
        show={questionEliminar}
        tipo={"Producto"}
        pregunta="¿Estas seguro de desactivar "
        nombre={dataProducto.nombre}
        idEliminar={dataProducto.id}
        handleCloseModal={() => setQuestionEliminar(false)}
        handleEliminar={handleOcultarProducto}
      />

      <ModalAlertActivar
        show={questionActivar}
        tipo={"Producto"}
        nombre={dataProducto.nombre}
        idActivar={dataProducto.id}
        handleCloseModal={() => setQuestionActivar(false)}
        handleActivar={handleActivarProducto}
      />

      <ModalRight
        isOpen={modalEdit}
        onClose={() => setModalEdit(false)}
        title="Editar Producto"
        hideFooter={true}
      >
        {({ handleClose }) => (
          <FormEditarInventario data={dataProducto} onCancel={handleClose} />
        )}
      </ModalRight>
    </div>
  );
}
