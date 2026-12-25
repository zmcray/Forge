export function buildCompanyContext(company) {
  if (!company) return "";
  return `${company.name} (${company.industry}, $${company.revenue}M revenue)`;
}

/**
 * What the grader needs to look up the company's financials. Built-in companies
 * go by id; generated ones exist only in this browser, so send their statements.
 */
export function buildGradeRef(company) {
  if (!company) return {};
  if (company._generated) {
    const { incomeStatement, balanceSheet, cashFlow, keyMetrics } = company;
    return { companyFacts: { incomeStatement, balanceSheet, cashFlow, keyMetrics } };
  }
  return company._scenarioId
    ? { companyId: company._baseCompanyId, scenarioId: company._scenarioId }
    : { companyId: company.id };
}
