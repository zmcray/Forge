import { useParams } from "react-router-dom";
import { COMPANIES } from "../data/companies";
import { buildAddBackCase } from "../data/addBackCases";
import AddBackList from "../components/addbacks/AddBackList";
import AddBackSession from "../components/addbacks/AddBackSession";

/** `/add-backs` lists the companies; `/add-backs/:companyId` runs the exercise on one. */
export default function AddBackScreen() {
  const { companyId } = useParams();
  const company = COMPANIES.find((c) => c.id === companyId);
  const schedule = buildAddBackCase(company);
  if (!schedule) return <AddBackList unknown={Boolean(companyId)} />;
  return <AddBackSession key={companyId} company={company} schedule={schedule} />;
}
