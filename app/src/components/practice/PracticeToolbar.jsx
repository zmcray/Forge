import Icon from "./Icon";

const BUTTON =
  "min-h-11 flex-1 lg:flex-none px-4 inline-flex items-center justify-center gap-1.5 text-sm font-semibold rounded-lg transition-colors whitespace-nowrap";
const QUIET = "bg-surface-container-high text-on-surface hover:bg-outline-variant/60";

function ToolbarButton({ icon, className, children, ...props }) {
  return (
    <button {...props} className={`${BUTTON} ${className}`}>
      <Icon name={icon} />
      {children}
    </button>
  );
}

/**
 * Case actions. One set of buttons: a bar stuck to the bottom of the screen
 * below lg, part of the page header above it.
 */
export default function PracticeToolbar({ onStatements, onAsk, onFinish }) {
  return (
    <div className="max-lg:sticky max-lg:bottom-0 max-lg:z-20 max-lg:-mx-4 md:max-lg:-mx-8 max-lg:mt-4 max-lg:px-4 max-lg:py-2 max-lg:bg-surface max-lg:border-t max-lg:border-outline-variant/50 max-lg:pb-[max(0.5rem,env(safe-area-inset-bottom))] flex gap-2 lg:col-start-2 lg:row-start-1 lg:self-start">
      <ToolbarButton icon="table_chart" onClick={onStatements} className={`lg:hidden ${QUIET}`}>
        Statements
      </ToolbarButton>
      <ToolbarButton icon="chat" onClick={onAsk} className={QUIET}>
        Ask AI
      </ToolbarButton>
      <ToolbarButton icon="flag" onClick={onFinish} className="bg-primary text-on-primary hover:opacity-90">
        Finish
      </ToolbarButton>
    </div>
  );
}
