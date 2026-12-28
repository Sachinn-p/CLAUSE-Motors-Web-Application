import type { Category, ToastType, Vehicle, VehiclePayload } from "../../types/index.js";
import { VehicleForm } from "./VehicleForm.js";

interface VehiclesManagerProps {
  vehicles: Vehicle[];
  categories: Category[];
  onSave: (id: string, payload: VehiclePayload) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
  onNotify: (message: string, type?: ToastType) => void;
}

export function VehiclesManager({
  vehicles,
  categories,
  onSave,
  onDelete,
  onNotify,
}: VehiclesManagerProps) {
  return (
    <section aria-labelledby="models-heading" className="mt-7">
      <h3 id="models-heading" className="mb-3 text-xl font-bold tracking-tight text-navy">
        Models
      </h3>
      <VehicleForm
        vehicle={null}
        categories={categories}
        onSave={onSave}
        onNotify={onNotify}
      />
      {vehicles.map((vehicle) => (
        <VehicleForm
          key={vehicle.id}
          vehicle={vehicle}
          categories={categories}
          onSave={onSave}
          onDelete={onDelete}
          onNotify={onNotify}
        />
      ))}
    </section>
  );
}
