import { useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import useCompanyGeneration from "../hooks/useCompanyGeneration";
import { dismissGeneration } from "../utils/generationRunner";

/** Says, on whatever screen the user moved to, that the case they asked for is done. */
export default function GenerationNotice() {
  const { status, company } = useCompanyGeneration();
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const route = company && `/practice/${company.id}`;
  const isOpened = status === "ready" && pathname === route;

  useEffect(() => {
    if (isOpened) dismissGeneration();
  }, [isOpened]);

  // The Practice list shows its own error next to the button.
  const failed = status === "error" && pathname !== "/practice";
  if (isOpened || (status !== "ready" && !failed)) return null;

  return (
    <div
      role="status"
      className="fixed bottom-20 lg:bottom-4 left-4 right-4 md:left-auto md:max-w-sm z-40 bg-surface-container-lowest text-on-surface border border-outline-variant rounded-xl shadow-lg p-4 text-sm"
    >
      <p className="font-semibold">
        {failed ? "The new case could not be generated" : `${company.name} is ready`}
      </p>
      <p className="mt-1 text-on-surface-variant">
        {failed ? "Try again from Practice." : "Your generated case is saved under Practice."}
      </p>
      <div className="mt-2 flex gap-4">
        <button
          onClick={() => navigate(failed ? "/practice" : route)}
          className="min-h-10 font-semibold text-primary hover:underline"
        >
          {failed ? "Go to Practice" : "Open the new case"}
        </button>
        <button onClick={dismissGeneration} className="min-h-10 font-semibold text-on-surface-variant hover:underline">
          Dismiss
        </button>
      </div>
    </div>
  );
}
