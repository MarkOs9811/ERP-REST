import { Plus, Trash2 } from "lucide-react";
import { useState } from "react";
import ModalRight from "../../componentesReutilizables/ModalRight";
import ToastAlert from "../../componenteToast/ToastAlert";
import axiosInstance from "../../../api/AxiosInstance";
import { useQueryClient } from "@tanstack/react-query";
import ModalAlertQuestion from "../../componenteToast/ModalAlertQuestion";
import { FormularioAddMetodo } from "../formularios/FormularioAddMetodo";
import { Button } from "../../ui/button";
import { Card, CardContent, CardTitle } from "@/components/ui/card";


const MetodoPago = ({ metodos, onToggle }) => {
  const [modalAddMetodoPago, setModalAddMetodoPago] = useState(false);
  const queryClient = useQueryClient();

  const [metodoQuestion, setModalQuestion] = useState(false);
  const [dataMetodo, setDataMetodo] = useState([]);

  const handleSubmitMetodo = async (data) => {
    try {
      const response = await axiosInstance.post("/metodos-pagos", {
        nombre: data.nombre,
      });
      if (response.data.success) {
        ToastAlert("success", "Método de pago agregado");
        setModalAddMetodoPago(false);
        queryClient.invalidateQueries(["metodosPago"]);
        return true;
      } else {
        ToastAlert("error", "No se pudo agregar el método de pago");
        return false;
      }
    } catch (error) {
      ToastAlert("error", "Error al agregar el método de pago");
      console.error("Error al agregar el método de pago:", error);
      return false;
    }
  };

  // METODO PAR ELIMINAR EL METODO

  const handleEliminarMetodo = async (id) => {
    try {
      const response = await axiosInstance.delete(`/metodos-pagos/${id}`);
      queryClient.invalidateQueries(["metodosPago"]);
      ToastAlert("success", response.data.message);
      return true;
    } catch (error) {
      const responseError = error.response?.data?.message || error.message;
      ToastAlert("error", "Error al eliminar el método: " + responseError);
      return false;
    }
  };
  return (
    <div className="col-span-full md:col-span-4">
      <Card className="">
        <CardContent className="">
          <div className="flex justify-between items-center">
            <CardTitle asChild>
              <h2 className="mb-0 text-base font-semibold">
                Métodos de pago
              </h2>
            </CardTitle>
            <Button
              type="button"
              className="btn-principal btn-icon inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md font-medium transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50 h-8 px-3 text-xs"
              title="Agregar Método"
              onClick={() => setModalAddMetodoPago(true)}
             variant="default">
              <Plus className="text-auto" />
            </Button>
          </div>
          <ul className="m-0 list-none p-0 mt-3">
            {metodos.map((metodo) => (
              <li
                key={metodo.id}
                className="flex items-center justify-between mb-3 py-2 px-2 rounded"
              >
                <div>
                  <h3 className="mb-1 text-sm font-medium">{metodo.nombre}</h3>
                  <small className="text-muted-foreground">Nº {metodo.id}</small>
                </div>
                <div className="flex gap-2">
                  <Button
                    type="button"
                    className="btn-eliminar btn-icon rounded-xl"
                    onClick={() => {
                      setModalQuestion(true);
                      setDataMetodo(metodo);
                    }}
                   variant="destructive">
                    <Trash2 size={18} />
                  </Button>
                  <div
                    className="flex items-center gap-2 m-0"
                    style={{ minWidth: 40 }}
                  >
                    <input
                      className="size-4 shrink-0 rounded border-input accent-primary"
                      type="checkbox"
                      id={`switch-metodo-${metodo.id}`}
                      checked={metodo.estado === 1}
                      onChange={() => onToggle(metodo.id)}
                    />
                  </div>
                </div>
              </li>
            ))}
          </ul>
        </CardContent>
      </Card>

      <ModalAlertQuestion
        show={metodoQuestion}
        idEliminar={dataMetodo.id}
        nombre={dataMetodo.nombre}
        handleEliminar={handleEliminarMetodo}
        handleCloseModal={() => setModalQuestion(false)}
        tipo={"Metodo"}
        pregunta="¿Estás seguro de eliminar este"
      />
      <ModalRight
        isOpen={modalAddMetodoPago}
        onClose={() => setModalAddMetodoPago(false)}
        title="Agregar Método de Pago"
        hideFooter={true}
      >
        {({ handleClose }) => (
          <FormularioAddMetodo
            onClose={handleClose}
            onSubmit={handleSubmitMetodo}
          />
        )}
      </ModalRight>
    </div>
  );
};

export default MetodoPago;
