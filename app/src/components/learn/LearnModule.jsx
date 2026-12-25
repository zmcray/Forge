import { useEffect } from "react";
import { matchPath, useLocation, useNavigationType } from "react-router-dom";
import useLearnProgress from "../../hooks/useLearnProgress";
import LearnHub from "./LearnHub";
import LessonView from "./LessonView";
import ComparisonList from "./ComparisonList";
import ComparisonView from "./ComparisonView";
import ConceptList from "./ConceptList";
import ConceptCard from "./ConceptCard";
import LeverList from "./LeverList";
import LeverCard from "./LeverCard";
import BridgeList from "./BridgeList";
import BridgeCalculator from "./BridgeCalculator";
import PlaybookList from "./PlaybookList";
import PlaybookDetail from "./PlaybookDetail";

const MODULE_PAGES = [
  ["/learn/concepts", ConceptList],
  ["/learn/concepts/:cardId", ConceptCard],
  ["/learn/levers", LeverList],
  ["/learn/levers/:leverId", LeverCard],
  ["/learn/bridge", BridgeList],
  ["/learn/bridge/:scenarioId", BridgeCalculator],
  ["/learn/playbooks", PlaybookList],
  ["/learn/playbooks/:playbookId", PlaybookDetail],
  ["/learn/compare", ComparisonList],
  ["/learn/compare/:comparisonId", ComparisonView],
];

/** Everything under /learn. The URL alone decides what is on screen. */
export default function LearnModule() {
  const { pathname } = useLocation();
  const navigationType = useNavigationType();
  const learnProgress = useLearnProgress();

  // Links open a page at its top. Back, Forward and reload keep the browser's position.
  useEffect(() => {
    if (navigationType !== "POP") window.scrollTo(0, 0);
  }, [pathname, navigationType]);

  const lesson = matchPath("/learn/lesson/:subsectionId", pathname);
  if (lesson) {
    const { subsectionId } = lesson.params;
    return (
      <LessonView key={subsectionId} subsectionId={subsectionId} learnProgress={learnProgress} />
    );
  }

  const Page = MODULE_PAGES.find(([pattern]) => matchPath(pattern, pathname))?.[1];
  if (Page) {
    return (
      <div className="bg-surface-container-lowest ghost-border rounded-xl p-4 sm:p-6">
        <Page />
      </div>
    );
  }

  return <LearnHub learnProgress={learnProgress} />;
}
