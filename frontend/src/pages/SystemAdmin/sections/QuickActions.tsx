import { Building2, ChevronRight, FileText, Megaphone, Users, Zap } from "lucide-react";
import type { PageSlug } from "../types";

const actions = [
  ["Review registrations", "organization-requests", FileText],
  ["Manage organizations", "organization-management", Building2],
  ["View platform users", "user-management", Users],
  ["Create announcement", "system-announcements", Megaphone],
] as const;

export default function QuickActions({ onNavigate }: { onNavigate: (page: PageSlug) => void }) {
  return (
    <section className="sa-panel sa-quick-links">
      <h2><Zap className="sa-page-heading-icon sa-insight-icon-orange" size={20} />Quick actions</h2>
      {actions.map(([label, slug, Icon]) => (
        <button key={slug} className="sa-quick-link" onClick={() => onNavigate(slug)}>
          <Icon size={17} /><span>{label}</span><ChevronRight size={15} />
        </button>
      ))}
    </section>
  );
}
