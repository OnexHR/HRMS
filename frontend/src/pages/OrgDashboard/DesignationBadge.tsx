import { BriefcaseBusiness, Crown, Landmark, Scale } from "lucide-react";
import { getOtherDesignationColor, type OtherDesignationColor } from "./designationUtils";
import { useSynchronizedBadgeShine } from "./useSynchronizedBadgeShine";

function badgeVariant(designation: string, customColor?: OtherDesignationColor) {
  const listedVariants: Record<string, string> = {
    "Co-Founder": "cofounder",
    "No designation": "empty",
    CEO: "ceo",
    "Managing Director": "managing-director",
    Director: "director",
    Chairman: "chairman",
    Proprietor: "proprietor",
    Partner: "partner",
    Principal: "principal",
    Trustee: "trustee",
  };
  if (listedVariants[designation]) return listedVariants[designation];
  if (designation === "Other") return "other-magenta";
  if (customColor) return `other-${customColor}`;
  const hash = [...designation].reduce((sum, character) => sum + character.charCodeAt(0), 0);
  return `other-${getOtherDesignationColor(hash)}`;
}

export function DesignationBadge({
  designation,
  customColor,
  compactText = false,
}: {
  designation: string;
  customColor?: OtherDesignationColor;
  compactText?: boolean;
}) {
  const value = designation.toLowerCase();
  const isFounder = value === "founder";
  const shineStyle = useSynchronizedBadgeShine();
  const icon = value.includes("chief") || value === "ceo"
    ? <BriefcaseBusiness size={12} strokeWidth={2.4} />
    : value.includes("director") || value.includes("chair")
      ? <Landmark size={12} strokeWidth={2.4} />
      : value.includes("partner") || value.includes("trustee")
        ? <Scale size={12} strokeWidth={2.4} />
        : <Crown size={12} strokeWidth={2.4} />;
  const badgeClass = isFounder
    ? "org-founder-badge ring-amber-100/90"
    : `org-admin-designation-badge org-admin-designation-${badgeVariant(designation, customColor)}`;
  const iconClass = isFounder ? "org-founder-badge-icon" : "org-admin-designation-icon";

  return (
    <span
      style={shineStyle}
      className={`relative inline-flex items-center gap-1.5 overflow-hidden rounded-full px-3 py-1 text-[10px] font-extrabold uppercase tracking-[0.12em] ring-1 ${badgeClass}`}
    >
      <span className={`relative z-[1] flex h-5 w-5 items-center justify-center rounded-full ${iconClass}`}>{icon}</span>
      <span className={`relative z-[1] whitespace-nowrap ${compactText ? "text-[9px] tracking-[0.06em]" : ""}`}>{designation}</span>
    </span>
  );
}

export function NoAdditionalDesignationBadge() {
  return <DesignationBadge designation="No designation" />;
}
