import { Link, useParams } from "react-router-dom";
import { COMPANIES } from "../data/companies";
import LboList from "../components/lbo/LboList";
import LboSession from "../components/lbo/LboSession";
import { SECONDARY } from "../components/lbo/styles";

/** Paper LBO: the list of deals, or one deal. */
export default function LboScreen() {
  const { companyId } = useParams();
  if (!companyId) return <LboList />;
  const company = COMPANIES.find((c) => c.id === companyId);
  if (company) return <LboSession key={company.id} company={company} />;
  return (
    <div className="max-w-xl">
      <h2 className="text-2xl font-extrabold text-on-surface">There is no paper LBO at this address</h2>
      <p className="text-sm text-on-surface-variant mt-2 mb-5">
        The link may be old, or the company may be one that was generated. Your progress is safe.
      </p>
      <Link to="/lbo" className={SECONDARY}>See all paper LBOs</Link>
    </div>
  );
}
