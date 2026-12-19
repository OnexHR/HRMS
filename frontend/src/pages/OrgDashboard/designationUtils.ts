export const ADMIN_DESIGNATIONS = [
  "Co-Founder",
  "CEO",
  "Managing Director",
  "Director",
  "Chairman",
  "Proprietor",
  "Partner",
  "Principal",
  "Trustee",
  "Other",
];

const KNOWN_DESIGNATIONS = ["Founder", ...ADMIN_DESIGNATIONS];
const OTHER_COLORS = ["cream", "graphite", "chocolate", "chartreuse", "coral", "mauve", "sage"] as const;
export type OtherDesignationColor = typeof OTHER_COLORS[number];

export function getDesignationColorMap(designations: string[]) {
  const customDesignations = Array.from(new Set(designations
    .map((designation) => designation.trim())
    .filter((designation) => designation && !KNOWN_DESIGNATIONS.some((known) => known.toLowerCase() === designation.toLowerCase()))))
    .sort((first, second) => first.localeCompare(second));
  const colors = new Map<string, OtherDesignationColor>();
  customDesignations.forEach((designation, index) => {
    colors.set(designation, OTHER_COLORS[index % OTHER_COLORS.length]);
  });
  return colors;
}

export function getFounderDesignation(title: string, role: string) {
  const normalizedTitle = title.trim().toLowerCase();
  if (role.toLowerCase() === "founder" && ["founder & ceo", "founder and ceo"].includes(normalizedTitle)) {
    return "Founder";
  }
  return title;
}

export function getOtherDesignationColor(index: number) {
  return OTHER_COLORS[index % OTHER_COLORS.length];
}
