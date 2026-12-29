"use client";

import { Icon } from "@/components/icons/Icon";
import { deleteVehicle } from "@/lib/actions/vehicles";

export function DeleteVehicleForm({
  vehicleId,
  vehicleName,
  className,
}: {
  vehicleId: string;
  vehicleName: string;
  className?: string;
}) {
  return (
    <form
      action={deleteVehicle.bind(null, vehicleId)}
      onSubmit={(event) => {
        const confirmed = window.confirm(
          `Delete ${vehicleName}? Past parking sessions stay in your history.`,
        );
        if (!confirmed) event.preventDefault();
      }}
      className={className}
    >
      <button
        type="submit"
        className="inline-flex min-h-10 w-full items-center justify-center gap-1 rounded-md bg-canvas px-2 font-sans text-label-sm text-error transition-colors duration-[120ms] hover:bg-error/10 lg:min-h-11 lg:gap-1.5 lg:px-3"
      >
<Icon name="trash" className="h-4 w-4" />
        <span>Delete</span>
      </button>
    </form>
  );
}
