import { LoaderCircleIcon } from "lucide-react";

export function Cargando({ textColor = null }) {
  return (
    <LoaderCircleIcon
      className="size-4 motion-safe:animate-spin"
      style={{ color: textColor }}
      role="status"
      aria-label="Cargando"
    />
  );
}
