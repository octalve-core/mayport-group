import { HealthSafety } from "./health-safety";
import { Environment } from "./environment";
import { CommunityImpact } from "./community-impact";
import { LocalContent } from "./local-content";
import { EsgCommitments } from "./esg";

export function EditorialContent() {
  return (
    <div data-sustainability-overview>
      <HealthSafety />
      <Environment />
      <CommunityImpact />
      <LocalContent />
      <EsgCommitments />
    </div>
  );
}
