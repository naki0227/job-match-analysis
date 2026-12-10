import { useEffect, useRef } from "react";
import { JobFinder } from "../job-resolver/JobFinder";
import { MatchSection } from "../result/MatchSection";
import type { AnalysisState } from "./analysis-state";
import { AnalysisStatus } from "./AnalysisStatus";
import { AnalyzeForm } from "./AnalyzeForm";
import "./analysis.css";

// CSS の reduced-motion 指定は JS の scrollIntoView には効かないので、ここで見る。
function prefersReducedMotion() {
  return (
    typeof window.matchMedia === "function" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}

type Props = {
  state: AnalysisState;
  onSubmit: (url: string) => void;
  getAccessToken: () => Promise<string>;
  onEditProfile: () => void;
};

export function AnalyzeScreen({
  state,
  onSubmit,
  getAccessToken,
  onEditProfile,
}: Props) {
  const url = state.kind === "idle" ? "" : state.url;
  const statusRef = useRef<HTMLDivElement>(null);
  const revealedUrlRef = useRef<string | null>(null);

  function revealStatus() {
    requestAnimationFrame(() => {
      const target = statusRef.current;
      if (target && typeof target.scrollIntoView === "function") {
        target.scrollIntoView({
          behavior: prefersReducedMotion() ? "auto" : "smooth",
          block: "start",
        });
      }
    });
  }

  function submitAndReveal(urlToAnalyze: string) {
    revealedUrlRef.current = urlToAnalyze;
    onSubmit(urlToAnalyze);
    revealStatus();
  }

  useEffect(() => {
    if (state.kind === "idle" || revealedUrlRef.current === state.url) return;
    revealedUrlRef.current = state.url;
    revealStatus();
  }, [state]);

  return (
    <section className="narrow page-head" aria-labelledby="analyze-heading">
      <div className="eyebrow">ANALYZE</div>
      <h1 id="analyze-heading">求人を分析</h1>
      <p className="sub">
        公開されている求人ページと、あなたの希望条件を照らし合わせます。結果は採否や能力の判定ではありません。
      </p>
      <div className="analyze-body">
        <p className="muted">
          企業名と職種から、その企業が公開している求人を探します。おすすめの企業を提案するものではありません。
        </p>
        <JobFinder
          getAccessToken={getAccessToken}
          onAnalyze={submitAndReveal}
        />
        <details className="direct-url" open={url !== ""}>
          <summary>求人URLを直接入力</summary>
          <AnalyzeForm
            key={url}
            initialUrl={url}
            busy={state.kind === "submitting"}
            invalid={state.kind === "error" && state.reason === "invalid_url"}
            onSubmit={submitAndReveal}
          />
        </details>
        <div ref={statusRef} className="analysis-scroll-target">
          <AnalysisStatus
            state={state}
            onRetry={submitAndReveal}
            renderResult={(evaluationId) => (
              <MatchSection
                key={evaluationId}
                evaluationId={evaluationId}
                getAccessToken={getAccessToken}
                onEditProfile={onEditProfile}
              />
            )}
          />
        </div>
      </div>
    </section>
  );
}
