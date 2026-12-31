"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Icon } from "@/components/icons/Icon";
import { setDefaultCar } from "@/lib/actions/settings";

export type CarOption = {
  id: string;
  label: string;
  plate: string;
};

export function DefaultCarPicker({
  cars,
  initialId,
}: {
  cars: CarOption[];
  initialId: string | null;
}) {
  const router = useRouter();
  const [value, setValue] = useState(initialId ?? cars[0]?.id ?? "");
  const [pending, startTransition] = useTransition();
  const [failed, setFailed] = useState(false);

  if (cars.length === 0) {
    return (
      <p className="font-sans text-body-md text-ink-variant">
        No cars in your garage yet — add one and PARKY will default to it.
      </p>
    );
  }

  const change = (next: string) => {
    const previous = value;
    setValue(next);
    setFailed(false);
    startTransition(async () => {
      const result = await setDefaultCar(next);
      if (!result.ok) {
        setValue(previous);
        setFailed(true);
        return;
      }
      router.refresh();
    });
  };

  return (
    <div className="flex flex-col gap-gutter-xs">
      <label
        htmlFor="settings-default-car"
        className="font-sans text-label-sm text-ink-secondary"
      >
        Car PARKY pre-selects when you save a spot
      </label>
      <div className="relative">
        <select
          id="settings-default-car"
          value={value}
          disabled={pending || cars.length === 1}
          onChange={(event) => change(event.target.value)}
          className="w-full min-h-12 appearance-none rounded-md border border-line bg-surface px-gutter-md py-3 pr-12 font-sans text-body-md text-ink focus:border-berry focus:outline-none disabled:opacity-70"
        >
          {cars.map((car) => (
            <option key={car.id} value={car.id}>
              {car.label} · {car.plate}
            </option>
          ))}
        </select>
        <Icon
          name={pending ? "clock" : "chevron-right"}
          className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 rotate-90 text-ink-secondary"
          strokeWidth={2}
        />
      </div>
      {failed ? (
        <span className="font-sans text-label-sm text-error">
          That didn&rsquo;t stick. Try again.
        </span>
      ) : null}
    </div>
  );
}
