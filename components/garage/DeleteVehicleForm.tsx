"use client";

import { Icon } from "@/components/icons/Icon";
import { deleteVehicle } from "@/lib/actions/vehicles";
import { useLanguage } from "@/components/i18n/LanguageProvider";

const baseClass =
  "inline-flex w-full items-center justify-center gap-1 rounded-md bg-canvas px-2 font-sans text-label-sm text-error transition-colors duration-[120ms] hover:bg-error/10 lg:min-h-11 lg:gap-1.5 lg:px-3";

const pageClass =
  "inline-flex min-h-12 w-full items-center justify-center gap-1.5 rounded-lg bg-surface px-gutter-md font-sans text-label-lg text-error shadow-card transition-colors duration-[120ms] hover:bg-error/10 lg:px-gutter-lg";

export function DeleteVehicleForm({
  vehicleId,
  vehicleName,
  size = "compact",
}: {
  vehicleId: string;
  vehicleName: string;
  size?: "compact" | "page";
}) {
  const { t } = useLanguage();

  return (
    <form
      action={deleteVehicle.bind(null, vehicleId)}
      onSubmit={(event) => {
        const confirmed = window.confirm(
          t("garage.deleteConfirm", { name: vehicleName }),
        );
        if (!confirmed) event.preventDefault();
      }}
      className={size === "page" ? "w-auto" : undefined}
    >
      <button
        type="submit"
        className={size === "page" ? pageClass : `${baseClass} min-h-10`}
      >
        <Icon
          name="trash"
          className={size === "page" ? "h-[18px] w-[18px]" : "h-4 w-4"}
        />
        <span>{t("garage.delete")}</span>
      </button>
    </form>
  );
}
