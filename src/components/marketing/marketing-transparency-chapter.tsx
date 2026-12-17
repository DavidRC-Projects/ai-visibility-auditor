import { TransparencyAboutSection } from "./transparency-about-section";
import { TransparencyAuditPipelineSection } from "./transparency-audit-pipeline-section";
import { TransparencyDeliverablesSection } from "./transparency-deliverables-section";
import { TransparencyLimitationsSection } from "./transparency-limitations-section";
import { TransparencyMethodologySection } from "./transparency-methodology-section";
import { SampleReportShowcase } from "./sample-report-showcase";

export function MarketingTransparencyChapter() {
  return (
    <div className="relative overflow-hidden bg-gradient-to-br from-[#eef2ff] via-[#f5f3ff] to-[#e9d5ff] text-[#0f172a]">
      <div
        className="pointer-events-none absolute -left-32 top-24 h-64 w-64 rounded-full bg-[#c4b5fd]/30 blur-3xl"
        aria-hidden
      />
      <TransparencyAboutSection />
      <TransparencyAuditPipelineSection />
      <TransparencyDeliverablesSection />
      <TransparencyMethodologySection />
      <SampleReportShowcase />
      <TransparencyLimitationsSection />
    </div>
  );
}