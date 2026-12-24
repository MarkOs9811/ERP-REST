import { capitalizeFirstLetter } from "../../hooks/FirstLetterUp";
import ModalAlertQuestion from "../componenteToast/ModalAlertQuestion";
import axiosInstance from "../../api/AxiosInstance";
import ToastAlert from "../componenteToast/ToastAlert";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { GetCajas } from "../../service/accionesVentas/GetCajas";
import ModalAlertActivar from "../componenteToast/ModalAlertActivar";
import ModalRight from "../componentesReutilizables/ModalRight";
import { useForm } from "react-hook-form";
import { FormEditCaja } from "./accionesCaja/FormEditCaja";
import { useState } from "react";
import { EllipsisVertical } from "lucide-react";
import { BadgeComponent } from "../componentesReutilizables/BadgeComponent";
import { Button } from "../ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "../ui/dropdown-menu";
import { Skeleton } from "../ui/skeleton";


export function CajasList({ search }) {
  const [modalEliminarCaja, setModalEliminarCaja] = useState(false);
  const [modalAlertActivarCaja, setModalActivarCaja] = useState(false);
  const [modalEditarCaja, setModalEditarCaja] = useState(false);

  const [dataCaja, setDataCaja] = useState([]);
  const queryClient = useQueryClient();
  const {
    register,
    handleSubmit,
    formState: { errors },
    watch,
    setValue,
  } = useForm();
  const {
    data: cajas = [],
    isLoading,
    isError,
    error,
  } = useQuery({
    queryKey: ["cajas"],
    queryFn: GetCajas,
    retry: 1,
    refetchOnWindowFocus: false,
  });

  if (isLoading) {
    return (
      <div
        aria-busy="true"
        className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3"
      >
        <span className="sr-only" role="status">
          Cargando cajas...
        </span>
        {[0, 1, 2, 3].map((item) => (
          <Card key={item} className="space-y-4 p-4">
            <Skeleton className="h-5 w-2/3" />
            <div className="flex items-center justify-between">
              <Skeleton className="h-5 w-24 rounded-full" />
              <Skeleton className="h-4 w-20" />
            </div>
          </Card>
        ))}
      </div>
    );
  }

  if (isError) {
    return (
      <div
        role="alert"
        className="rounded-lg border border-destructive/30 bg-destructive/10 p-3 text-sm text-destructive"
      >
        {error?.message || "No se pudieron cargar las cajas."}
      </div>
    );
  }

  const handleCloseModal = () => {
    setModalEliminarCaja(false);
    setModalActivarCaja(false);
    setDataCaja([]);
  };

  const handleEliminarCaja = async (id) => {
    try {
      const response = await axiosInstance.put(`/cajas/${id}`);
      if (response.data.success) {
        ToastAlert("success", "Caja suspendida correctamente");
        queryClient.invalidateQueries({ queryKey: ["cajas"] });
      } else {
        ToastAlert("error", response.data.message);
      }
    } catch (error) {
      ToastAlert("error", "Error de conexión");
    }
  };

  const handleActivarCaja = async (id) => {
    try {
      const response = await axiosInstance.put(`/cajasActivar/${id}`);
      if (response.data.success) {
        ToastAlert("success", "Caja activada correctamente");
        queryClient.invalidateQueries({ queryKey: ["cajas"] });
      } else {
        ToastAlert("error", response.data.message);
      }
    } catch (error) {
      ToastAlert("error", "Error de conexión");
    }
  };

  const onSubmitEdit = async (formData) => {
    try {
      const response = await axiosInstance.put(
        `/cajasUpdate/${dataCaja.id}`,
        formData,
      );
      if (response.data.success) {
        ToastAlert("success", "Caja actualizada correctamente");
        queryClient.invalidateQueries({ queryKey: ["cajas"] });
        handleCloseModal(); // Cierra modal si es necesario
      } else {
        ToastAlert("error", response.data.message);
      }
    } catch (error) {
      if (error.response && error.response.status === 422) {
        const msg = error.response.data.message || "Error de validación";
        ToastAlert("error", msg);
      } else {
        ToastAlert("error", "Error al actualizar la caja");
      }
    }
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-12 gap-3 m-0 w-full">
      {Array.isArray(cajas) && cajas.length > 0 ? (
        cajas.map((item) => (
          <div key={item.id} className="lg:col-span-3 md:col-span-4 col-span-full">
            <Card className="w-full">
              <CardHeader className="relative">
                <h3 className="pr-10 text-base font-semibold">
                  {capitalizeFirstLetter(item.nombreCaja)}
                </h3>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="absolute top-2 right-2"
                      aria-label={`Acciones de ${item.nombreCaja}`}
                    >
                      <EllipsisVertical size={18} />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuItem
                      onSelect={() => {
                        setModalEditarCaja(true);
                        setDataCaja(item);
                      }}
                    >
                      Editar
                    </DropdownMenuItem>
                    {item.estado === 1 ? (
                      <DropdownMenuItem
                        onSelect={() => {
                          setModalEliminarCaja(true);
                          setDataCaja(item);
                        }}
                      >
                        Desactivar
                      </DropdownMenuItem>
                    ) : (
                      <DropdownMenuItem
                        onSelect={() => {
                          setModalActivarCaja(true);
                          setDataCaja(item);
                        }}
                      >
                        Activar
                      </DropdownMenuItem>
                    )}
                  </DropdownMenuContent>
                </DropdownMenu>
              </CardHeader>
              <CardContent className="flex">
                <BadgeComponent
                  label={
                    item.estado === 1
                      ? item.estadoCaja === 1
                        ? "Abierta"
                        : "Cerrado"
                      : "Deshabilitado"
                  }
                  variant={
                    item.estado === 1
                      ? item.estadoCaja === 1
                        ? "success"
                        : "danger"
                      : "secondary"
                  }
                />
                <span className="ms-auto">{item.sedes?.nombre}</span>
              </CardContent>
            </Card>
          </div>
        ))
      ) : (
        <p>No hay cajas disponibles</p>
      )}

      <ModalAlertQuestion
        show={modalEliminarCaja}
        handleCloseModal={handleCloseModal}
        handleEliminar={handleEliminarCaja}
        nombre={dataCaja.nombreCaja}
        tipo={"caja"}
        idEliminar={dataCaja.id}
      />

      <ModalRight
        isOpen={modalEditarCaja}
        onClose={() => setModalEditarCaja(false)}
        title={"Editar " + dataCaja.nombreCaja}
        submitText="Actualizar"
        onSubmit={handleSubmit(onSubmitEdit)}
      >
        <FormEditCaja
          watch={watch}
          setValue={setValue}
          data={dataCaja}
          errors={errors}
          register={register}
          onSubmit={handleSubmit(onSubmitEdit)}
        />
      </ModalRight>

      <ModalAlertActivar
        show={modalAlertActivarCaja}
        handleCloseModal={handleCloseModal}
        handleActivar={handleActivarCaja}
        nombre={dataCaja.nombreCaja}
        tipo={"caja"}
        idActivar={dataCaja.id}
      />
    </div>
  );
}
