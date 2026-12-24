import { useState } from "react";
// Importa los componentes
import ModalRight from "../../components/componentesReutilizables/ModalRight";
import { FormularioMesa } from "../../components/componentesVentas/formularios/FormularioMesa";
// Importa los iconos
import {
  Plus,
  Edit2,
  Trash2,
  Table,
  Users,
  Building,
  CheckCircle,
  AlertCircle,
  AlertTriangle, // <-- Para el error
} from "lucide-react";
import ToastAlert from "../../components/componenteToast/ToastAlert";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { GetMesasAll } from "../../service/accionesVentas/GetMesasAll";
import ModalAlertQuestion from "../../components/componenteToast/ModalAlertQuestion";
import { DeleteData } from "../../service/CRUD/DeleteData";
import { Button } from "../../components/ui/button";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Skeleton } from "../../components/ui/skeleton";

export function Mesas() {
  const [modalOpen, setModalOpen] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);
  const [selectedMesa, setSelectedMesa] = useState(null);

  const [questionModalDelete, setQuestionModalDelete] = useState(false);
  const [dataMesa, setDataMesa] = useState(false);
  const queryClient = useQueryClient();
  const {
    data: dummyMesas = [],
    isLoading,
    isError,
  } = useQuery({
    queryKey: ["mesas"],
    queryFn: GetMesasAll, // Esta función ahora devuelve { success: true, data: [...] }
    retry: 1,
    refetchOnWindowFocus: false,
    select: (data) => {
      if (Array.isArray(data)) {
        return data;
      }
      if (data && data.data && Array.isArray(data.data)) {
        return data.data; // Extraemos el array de adentro
      }
      return [];
    },
  });

  const handleEliminar = async (idEliminar) => {
    const exito = await DeleteData("mesas", idEliminar);

    setQuestionModalDelete(false);

    if (exito) {
      queryClient.invalidateQueries(["mesas"]);
    }
  };

  return (
    <div className="grid grid-cols-12 gap-3">
      <div className="col-span-full md:col-span-12">
        <Card className="">
          <CardHeader className="flex flex-col items-start justify-between gap-3 border-0 sm:flex-row sm:items-center">
            <h1 className="mb-0 text-2xl font-semibold tracking-tight sm:text-3xl">
              Gestión de mesas
            </h1>
            <Button
              className="btn-principal"
              title="Agregar nueva mesa"
              onClick={() => {
                setIsEditMode(false);
                setSelectedMesa(null);
                setModalOpen(true);
              }}
              variant="default"
            >
              <Plus size={18} />
              Agregar Mesa
            </Button>
          </CardHeader>

          <CardContent className="p-4">
            {isLoading && (
              <div
                aria-busy="true"
                className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
              >
                <span className="sr-only" role="status">
                  Cargando mesas...
                </span>
                {[0, 1, 2, 3, 4, 5, 6, 7].map((item) => (
                  <Card key={item} className="p-4">
                    <Skeleton className="mx-auto size-9 rounded-full" />
                    <Skeleton className="mx-auto mt-3 h-5 w-28" />
                    <Skeleton className="mx-auto mt-2 h-5 w-20" />
                    <Skeleton className="mt-4 h-px w-full" />
                    <Skeleton className="mt-3 h-4 w-2/3" />
                    <Skeleton className="mt-2 h-4 w-1/2" />
                    <div className="mt-4 flex justify-center gap-2">
                      <Skeleton className="h-8 w-8" />
                      <Skeleton className="h-8 w-8" />
                    </div>
                  </Card>
                ))}
              </div>
            )}

            {isError && (
              <div
                role="alert"
                className="rounded-lg border border-destructive/30 bg-destructive/10 p-4 text-sm text-destructive"
              >
                <div className="flex items-center gap-2 font-semibold">
                  <AlertTriangle size={18} />
                  No se pudieron cargar las mesas
                </div>
                <p className="mb-0 mt-1">
                  Intenta actualizar la vista nuevamente.
                </p>
              </div>
            )}

            {!isLoading && !isError && (
              <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
                {/* Mensaje si no hay mesas */}
                {dummyMesas.length === 0 ? (
                  <div className="col-span-full text-center p-5">
                    <Table
                      size={40}
                      className="text-muted-foreground mx-auto mb-2"
                    />
                    <h2 className="text-base font-semibold">
                      No hay mesas registradas
                    </h2>
                    <p className="text-sm text-muted-foreground">
                      Comienza agregando una nueva mesa.
                    </p>
                  </div>
                ) : (
                  // Ahora 'dummyMesas' SÍ es un array y .map() funcionará
                  dummyMesas.map((mesa) => (
                    <div
                      key={mesa.id}
                      className="col-span-full md:col-span-3 lg:col-span-2"
                    >
                      <Card className="h-full border">
                        <CardContent className="text-center flex flex-col p-3">
                          {/* Icono de Estado */}
                          {mesa?.estado == 1 ? (
                            <CheckCircle
                              size={36}
                              className="text-emerald-600 dark:text-emerald-400 mx-auto"
                              title="Disponible"
                            />
                          ) : (
                            <AlertCircle
                              size={36}
                              className="text-destructive mx-auto"
                              title="Ocupada"
                            />
                          )}

                          {/* Info */}
                          <CardTitle asChild>
                            <h3 className="mb-1 mt-2 text-base font-semibold">
                              Mesa N° {mesa?.numero}
                            </h3>
                          </CardTitle>
                          <div>
                            <span
                              className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold transition-colors w-auto ${
                                mesa?.estado == 1
                                  ? "bg-emerald-600"
                                  : "bg-destructive"
                              }`}
                            >
                              {mesa?.estado == 1 ? "Disponible" : "Ocupada"}
                            </span>
                          </div>
                          <hr className="my-2" />
                          <div className="text-left">
                            <small className="text-muted-foreground flex items-center">
                              <Users size={14} className="me-2" />
                              Capacidad: {mesa?.capacidad}
                            </small>
                            <small className="text-muted-foreground flex items-center mt-1">
                              <Building size={14} className="me-2" />
                              Piso: {mesa?.piso}
                            </small>
                          </div>
                        </CardContent>
                        {/* Footer de Acciones */}
                        <CardFooter className="flex justify-center gap-2">
                          <Button
                            className="btn-editar btn-icon inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md font-medium transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50 h-8 px-3 text-xs"
                            title={
                              mesa?.estado == 0
                                ? "No se puede editar (mesa ocupada)"
                                : "Editar mesa"
                            }
                            disabled={mesa?.estado == 0}
                            onClick={() => {
                              if (mesa?.estado == 0) {
                                ToastAlert(
                                  "error",
                                  "No se puede editar una mesa que está en uso.",
                                );
                                return;
                              }
                              setIsEditMode(true);
                              setSelectedMesa(mesa);
                              setModalOpen(true);
                            }}
                            variant="secondary"
                          >
                            <Edit2 size={16} />
                          </Button>
                          <Button
                            className="btn-eliminar btn-icon inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md font-medium transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50 h-8 px-3 text-xs"
                            title={
                              mesa?.estado == 0
                                ? "No se puede eliminar (mesa ocupada)"
                                : "Eliminar mesa"
                            }
                            disabled={mesa?.estado == 0}
                            onClick={() => {
                              if (mesa?.estado == 0) {
                                ToastAlert(
                                  "error",
                                  "No se puede eliminar una mesa que está en uso.",
                                );
                                return;
                              }
                              setQuestionModalDelete(true);
                              setDataMesa(mesa);
                            }}
                            variant="destructive"
                          >
                            <Trash2 size={16} />
                          </Button>
                        </CardFooter>
                      </Card>
                    </div>
                  ))
                )}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* --- Renderizado del Modal (Sin cambios) --- */}
      <ModalRight
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={isEditMode ? "Editar Mesa" : "Agregar Nueva Mesa"}
        hideFooter={true}
      >
        {({ handleClose }) => (
          <FormularioMesa
            onClose={handleClose}
            isEdit={isEditMode}
            dataEdit={selectedMesa}
          />
        )}
      </ModalRight>

      <ModalAlertQuestion
        show={questionModalDelete}
        idEliminar={dataMesa.id}
        nombre={"Número " + dataMesa.numero}
        handleEliminar={handleEliminar}
        handleCloseModal={() => setQuestionModalDelete(false)}
        pregunta={"¿Estas seguro de eliminar la mesa"}
      />
    </div>
  );
}
