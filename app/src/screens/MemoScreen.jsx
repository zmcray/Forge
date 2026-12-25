import { useParams } from "react-router-dom";
import MemoList from "../components/memo/MemoList";
import MemoSession from "../components/memo/MemoSession";
import { COMPANIES } from "../data/companies";

/** IC memo: the company list at /memo, one memo at /memo/:companyId. */
export default function MemoScreen() {
  const { companyId } = useParams();
  const company = COMPANIES.find((c) => c.id === companyId);
  if (!company) return <MemoList notFound={Boolean(companyId)} />;
  return <MemoSession key={company.id} company={company} />;
}
