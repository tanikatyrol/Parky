/**
 * Malaysian-market car catalogue for the My Garage picker.
 *
 * Current models come first, followed by popular models that are out of the
 * showroom but still common on the road — a garage needs both. Everything here
 * is a *suggestion*: the form always accepts free text so grey imports,
 * coachbuilt variants and future models are never blocked.
 */
export type CarBrand = {
  name: string;
  /** Current showroom models. */
  current: string[];
  /** Discontinued but still frequently seen in Malaysian car parks. */
  legacy: string[];
};

export const CAR_BRANDS: CarBrand[] = [
  {
    name: "Perodua",
    current: ["Axia", "Bezza", "Myvi", "Ativa", "Alza", "Aruz", "Traz", "QV-E"],
    legacy: [
      "Kancil",
      "Kelisa",
      "Kenari",
      "Viva",
      "Kembara",
      "Rusa",
      "Nautica",
    ],
  },
  {
    name: "Proton",
    current: [
      "Saga",
      "S70",
      "Persona",
      "Iriz",
      "Exora",
      "X50",
      "X70",
      "X90",
      "e.MAS 5",
      "e.MAS 7",
      "e.MAS 7 PHEV",
    ],
    legacy: [
      "Wira",
      "Waja",
      "Gen-2",
      "Satria",
      "Satria Neo",
      "Putra",
      "Arena",
      "Juara",
      "Tiara",
      "Savvy",
      "Perdana",
      "Inspira",
      "Prevé",
      "Suprima S",
      "Ertiga",
    ],
  },
  {
    name: "Honda",
    current: [
      "City",
      "City Hatchback",
      "Civic",
      "Civic Type R",
      "WR-V",
      "HR-V",
      "CR-V",
      "Prelude",
      "e:N1",
    ],
    legacy: ["Jazz", "Accord", "BR-V", "Odyssey", "CR-Z", "Stream", "Insight"],
  },
  {
    name: "Mazda",
    current: [
      "Mazda 3",
      "Mazda 3 Liftback",
      "CX-3",
      "CX-30",
      "CX-5",
      "CX-8",
      "CX-60",
      "CX-80",
      "MX-5 RF",
    ],
    legacy: ["Mazda 2", "Mazda 6", "CX-7", "CX-9", "BT-50", "RX-8"],
  },
];

export const BRAND_NAMES = CAR_BRANDS.map((brand) => brand.name);

/** Case-insensitive brand lookup, so "perodua" and "PERODUA" both work. */
export function findBrand(name: string): CarBrand | undefined {
  const needle = name.trim().toLowerCase();
  if (!needle) return undefined;
  return CAR_BRANDS.find(
    (brand) =>
      brand.name.toLowerCase() === needle ||
      brand.name.toLowerCase().startsWith(needle),
  );
}

/** Model suggestions for whatever brand text is currently in the field. */
export function modelsForBrand(name: string): string[] {
  const brand = findBrand(name);
  if (!brand) return [];
  return [...brand.current, ...brand.legacy];
}
