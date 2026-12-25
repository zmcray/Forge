import { restartLbo } from "../../hooks/useLboProgress";
import ConfirmRestart from "../practice/ConfirmRestart";

export default function RestartLbo({ companyId }) {
  return (
    <ConfirmRestart
      label="Start this deal again"
      question="Clear these figures? Past scores are kept, and the new run counts as a retry."
      yes="Yes, start again"
      no="Keep them"
      onConfirm={() => restartLbo(companyId)}
    />
  );
}
