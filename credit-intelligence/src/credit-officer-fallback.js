// Demo-mode fallback for Credit Officer when no API key is configured.
// Generates context-aware responses based on the case file.

import { fmtFull } from './utils.js'

export function generateDemoResponse(question, c) {
  const q = question.toLowerCase()
  const cls = c.classification
  const ask = (...words) => words.some((w) => q.includes(w))

  const situation = {
    Prime: `${c.name} is a Prime counterparty. Score of ${c.score.toFixed(0)} and weighted DSO of ${Math.round(c.dso)} days place this account in the top decile of the book.`,
    Standard: `${c.name} is performing within terms. Score of ${c.score.toFixed(0)}, DSO of ${Math.round(c.dso)} days. Consistent settlement pattern, no remedial action required.`,
    Extended: `${c.name} is classified as Extended. Pays without escalation but consistently beyond terms. Score of ${c.score.toFixed(0)}, DSO of ${Math.round(c.dso)} days. The exposure is a working-capital drag rather than a credit concern.`,
    Watch: `${c.name} carries AED ${fmtFull(c.outstanding)} on the book — ${c.concentration_pct.toFixed(2)}% of total receivables. The aging profile is mixed and trending older. This is the account that warrants senior attention.`,
    Disputed: `${c.name} sits in Disputed classification with score of ${c.score.toFixed(0)}. The aging concentration suggests an underlying commercial dispute rather than insolvency. Resolution requires commercial intervention.`,
    Impaired: `${c.name} is non-performing. Balance of AED ${fmtFull(c.outstanding)} sits in 1–5 year buckets with no recent activity. Recovery probability declines materially with each month of inactivity.`,
    Loss: `${c.name} carries AED ${fmtFull(c.outstanding)} aged beyond five years with zero movement. The exposure is not commercially recoverable. Continued recognition distorts the gross receivables figure.`,
    Terminated: `${c.name} is a Terminated single-engagement counterparty. Modest individual exposure, but accumulative when aggregated across the segment.`,
  }[cls]

  if (ask('read', 'view', 'think', 'assessment', 'summary', 'summarize', 'situation')) {
    const directives = {
      Prime: 'Maintain the relationship. Account qualifies for term extensions and volume incentives where strategically justified.',
      Standard: 'Maintain standard terms. No intervention required. Monitor for graduation candidates.',
      Extended: 'Tighten reminder cadence and consider milestone billing on new engagements. Track payment shifts over the next two quarters.',
      Watch: 'Engage senior credit and finance leadership. Schedule a formal meeting with the counterparty CFO within ten working days. Suspend new credit until aged balances clear.',
      Disputed: 'Retrieve the project file and identify the disputed items. Bring the relationship manager and project lead into the resolution process — not finance alone.',
      Impaired: 'Verify counterparty legal status, issue a formal demand letter via legal counsel, and recognize full IFRS 9 expected credit loss provision.',
      Loss: 'Engage legal counsel to assess the statutory limitation period, then process write-off in the next reporting period.',
      Terminated: 'Batch into the next quarterly recovery campaign with a standardized demand letter. No bespoke negotiation warranted.',
    }[cls]
    return situation + '\n\n' + directives
  }

  if (ask('extend', 'more credit', 'credit limit', 'increase', 'underwrite', 'should we')) {
    return {
      Prime: `Yes. ${c.name} qualifies for term extension. Proposed structure: net-60 on the existing limit, with a discretionary 25% facility increase if a strategic case is made by the relationship manager. No additional security required at the current exposure level.`,
      Standard: `Yes, on existing terms. There is no analytical basis for tightening, nor an urgent case for expansion. Treat any expansion request as a standard underwriting question with current financials.`,
      Extended: `Conditionally. Hold the existing limit. Any expansion should require either a 15–25% advance payment or milestone-based billing. Do not extend additional unsecured terms at this stage.`,
      Watch: `Not at this time. Concentration is already ${c.concentration_pct.toFixed(2)}% of the book. Any further extension should be tied to a letter of credit, parent guarantee, or completion of milestone payments on the existing aged balance.`,
      Disputed: `Hold all credit decisions until the underlying dispute is resolved. Once cleared, reassess on a standard underwriting basis with current documentation.`,
      Impaired: `No. The counterparty has effectively defaulted. Any further exposure would compound an existing recovery problem.`,
      Loss: `No. The commercial relationship has concluded. The focus should be on closing the file, not extending it.`,
      Terminated: `No. Single-project history with poor outcome. If the counterparty returns for new work, treat as a fresh credit application with full security requirements.`,
    }[cls]
  }

  if (ask('draft', 'email', 'letter', 'write', 'compose', 'communication')) {
    return {
      Prime: `Subject: Quarterly relationship review — ${c.name}\n\nDear [Name],\n\nThank you for your continued partnership. Your account remains in excellent standing, and on behalf of the credit team I would like to extend our appreciation. We propose scheduling a brief quarterly review to discuss your forward pipeline and explore whether revised commercial terms could better support your operations.\n\nKind regards,\nThe Credit Officer`,
      Standard: `Subject: Statement of account — ${c.name}\n\nDear [Name],\n\nPlease find attached the statement of account as of today. Total balance: AED ${fmtFull(c.outstanding)}. We thank you for the consistent payment performance.\n\nFor any queries, please contact ${c.manager} directly.\n\nKind regards,\nThe Credit Officer`,
      Extended: `Subject: Outstanding balance — ${c.name}\n\nDear [Name],\n\nWe note that AED ${fmtFull(c.outstanding)} remains outstanding on your account. To support cash-flow planning on both sides, kindly confirm a payment date within the next fourteen (14) calendar days.\n\nIf any invoice requires clarification, please flag this to ${c.manager} promptly.\n\nKind regards,\nThe Credit Officer`,
      Watch: `Subject: Account review request — ${c.name}\n\nDear [Name],\n\nGiven the significance of our commercial relationship, we propose a meeting between our respective finance teams within the next two weeks. The objective is to align on a structured payment plan for the AED ${fmtFull(c.outstanding)} currently outstanding and to discuss commercial terms going forward.\n\nThis is intended as a constructive engagement. Kindly advise on availability.\n\nKind regards,\nThe Credit Officer`,
      Disputed: `Subject: Account reconciliation — ${c.name}\n\nDear [Name],\n\nThe outstanding balance on your account stands at AED ${fmtFull(c.outstanding)}, with a material portion aged beyond standard terms. We understand certain items may be in dispute. To resolve the position efficiently, we propose a joint review including ${c.manager} and your project lead.\n\nKindly confirm a date within the next ten (10) working days.\n\nKind regards,\nThe Credit Officer`,
      Impaired: `Subject: Formal notice — outstanding balance — ${c.name}\n\nDear [Name],\n\nDespite repeated correspondence, AED ${fmtFull(c.outstanding)} remains outstanding on your account. The balance has now aged significantly beyond standard recovery terms.\n\nWe require a substantive response within fifteen (15) working days, failing which we will refer the matter through legal channels.\n\nRegards,\nThe Credit Officer`,
      Loss: `Subject: Final notice — ${c.name}\n\nDear [Name],\n\nThis serves as a final formal request for settlement of the outstanding balance of AED ${fmtFull(c.outstanding)}, which has been outstanding in excess of five years.\n\nIn the absence of a substantive response within twenty-one (21) working days, this matter will be processed for write-off, and any associated legal remedies will be considered.\n\nRegards,\nThe Credit Officer`,
      Terminated: `Subject: Settlement request — ${c.name}\n\nDear [Name],\n\nOur records reflect AED ${fmtFull(c.outstanding)} outstanding from previous work. Please advise within ten (10) working days regarding your intended settlement timeline.\n\nRegards,\nThe Credit Officer`,
    }[cls]
  }

  if (ask('worst case', 'downside', 'exposure', 'risk', 'default', 'loss given')) {
    return {
      Prime: `Limited. The exposure of AED ${fmtFull(c.outstanding)} is fully recoverable today. The risk to monitor is concentration drift over the next twelve months as the account potentially grows.`,
      Standard: `Modest. Even in a stress scenario, recovery on AED ${fmtFull(c.outstanding)} would likely fall in the 80–95 cents on the dirham range given the clean payment history.`,
      Extended: `Manageable. The pattern indicates working capital management rather than solvency stress. Stress-case recovery: 70–85 cents on the dirham. The greater operational cost is the working capital drag from extended DSO.`,
      Watch: `Material. AED ${fmtFull(c.outstanding)} represents ${c.concentration_pct.toFixed(2)}% of book exposure. In a default scenario, recovery would likely fall to 30–50 cents on the dirham, depending on security arrangements and project status. This is the position where IFRS 9 ECL provisioning matters most.`,
      Disputed: `Asymmetric. If the dispute is legitimate, recovery is near full after credit notes are issued. If it represents a stalling tactic, recovery degrades to 40–60 cents on the dirham as the balance ages further.`,
      Impaired: `Severe. Each month of inactivity reduces the recovery probability. Realistic expectation: 10–25 cents on the dirham, declining as the balance ages further.`,
      Loss: `Effectively zero. Recovery probability is below 5% on this AED ${fmtFull(c.outstanding)}. The downside is already realized — the question is timing of recognition.`,
      Terminated: `Limited per counterparty but accumulative across the segment. Individual recovery: 15–30 cents on the dirham. The category is most efficiently handled in batch.`,
    }[cls]
  }

  if (ask('provision', 'ifrs', 'ecl', 'expected credit')) {
    const ecl = {
      Prime: 0.005,
      Standard: 0.02,
      Extended: 0.06,
      Watch: 0.18,
      Disputed: 0.12,
      Impaired: 0.55,
      Loss: 0.95,
      Terminated: 0.7,
    }[cls]
    const provision = c.outstanding * ecl
    return `Indicative IFRS 9 expected credit loss provision for ${c.name}:\n\nGross exposure: AED ${fmtFull(c.outstanding)}\nApplicable ECL rate (${cls}): ${(ecl * 100).toFixed(1)}%\nIndicative provision: AED ${fmtFull(provision)}\n\nThis is a screening estimate using a portfolio-level rate by classification. A full ECL calculation would incorporate counterparty-specific probability of default, exposure at default, and loss given default, alongside macroeconomic forward-looking adjustments. For audit-grade provisioning, refer to the credit risk team for a formal calculation.`
  }

  return situation + '\n\nWhat would you like me to address — a credit decision, recovery tactics, provisioning, or a formal communication?'
}
