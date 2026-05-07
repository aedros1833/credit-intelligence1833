// Credit-risk classifications — institutional language
// Eight categories aligned to standard internal credit grading

export const CLASSIFICATIONS = [
  'Prime',
  'Standard',
  'Extended',
  'Watch',
  'Disputed',
  'Impaired',
  'Loss',
  'Terminated',
]

export const CLASS_DEFINITION = {
  Prime: {
    short: 'Current performer',
    summary: 'All exposure within 60 days. Top-tier counterparty.',
    detail:
      'Counterparty settles within standard terms. Aging profile concentrated in 0–60 day buckets, with no balance beyond one year. These accounts represent the highest-quality exposure in the book.',
    signature: 'Material balance with 80%+ in 0–60 days and zero aged debt.',
    actions: [
      'Maintain strategic relationship — eligible for term extensions or volume incentives',
      'Schedule quarterly performance reviews with counterparty leadership',
      'Reference account for new business development',
      'Consider for graduation to preferred-counterparty tier',
    ],
  },
  Standard: {
    short: 'Performing within terms',
    summary: 'Reliable. Balance under 90 days. Minor aging only.',
    detail:
      'Performing counterparty with predictable settlement patterns. Balance is concentrated in 0–90 days with negligible exposure to aged buckets. These accounts form the operating backbone of the receivables book.',
    signature: '70%+ of balance under 90 days, less than 10% aged beyond one year.',
    actions: [
      'Maintain standard credit terms — no intervention required',
      'Distribute monthly statement of account',
      'Identify candidates for graduation to Prime classification',
      'Allocate collection effort proportionally — these accounts are not the priority',
    ],
  },
  Extended: {
    short: 'Habitually past due',
    summary: 'Pays without escalation. Working-capital impact, not credit risk.',
    detail:
      'Counterparty consistently settles obligations beyond standard terms but within recovery range. Balance creeps into 60–180 day buckets. The exposure represents working capital drag rather than credit impairment.',
    signature: 'Active 0–30 day movement with material balance in 60–180 days.',
    actions: [
      'Issue first reminder at day 30, formal notice at day 60',
      'Distribute statement of account every two weeks once past 90 days',
      'Tighten payment terms going forward — consider milestone billing or advance deposits',
      'Track behavior over six months for shifts in payment cadence',
    ],
  },
  Watch: {
    short: 'Material exposure deteriorating',
    summary: 'Significant balance with worsening aging profile.',
    detail:
      'Large absolute exposure combined with a deteriorating aging profile. A default scenario would create material impact on the book. These counterparties are typically strategically important, requiring active management rather than termination.',
    signature: 'Material absolute exposure with significant balance beyond 90 days.',
    actions: [
      'Escalate to senior credit and finance leadership',
      'Schedule formal meeting with counterparty CFO or finance director',
      'Negotiate structured payment plan tied to project milestones',
      'Calculate and recognize IFRS 9 expected credit loss provision',
      'Suspend new credit extensions until aged buckets clear',
    ],
  },
  Disputed: {
    short: 'Commercial dispute likely',
    summary: 'Mid-aged balance. Requires resolution, not collection.',
    detail:
      'Balance concentrated in 91–365 day buckets with limited movement. The pattern indicates an underlying commercial dispute regarding scope, quality, or documentation rather than counterparty solvency. Resolution requires commercial intervention, not collection action.',
    signature: '40%+ of balance in 91–365 days with limited aged-bucket activity.',
    actions: [
      'Retrieve full project file and identify the disputed items',
      'Engage relationship manager and project lead alongside finance',
      'Issue credit notes for legitimate disputes to clear the file',
      'Negotiate small commercial concessions to release larger payments',
      'Document resolution formally to prevent recurrence',
    ],
  },
  Impaired: {
    short: 'Non-performing',
    summary: 'No recent activity. Recovery probability declines monthly.',
    detail:
      'Counterparty has ceased communication. Balance sits in 1–5 year buckets with no current movement. The relationship has deteriorated to the point where formal recovery action is required.',
    signature: 'No 0–60 day activity. Majority of balance aged one year or more.',
    actions: [
      'Verify counterparty legal status — license, court records, regulatory filings',
      'Issue formal demand letter via legal counsel',
      'If no response within 60 days, refer to recovery agent or commence legal action',
      'Recognize full IFRS 9 expected credit loss provision',
      'Prepare for potential write-off if recovery cost exceeds expected return',
    ],
  },
  Loss: {
    short: 'Recovery unlikely',
    summary: 'Aged beyond five years. Write-off candidate.',
    detail:
      'Balance has aged beyond five years with no movement. The exposure is effectively unrecoverable in commercial terms. Continued recognition on the balance sheet inflates gross receivables and distorts financial ratios without economic substance.',
    signature: 'Entire balance aged beyond five years.',
    actions: [
      'Engage legal counsel to assess statutory limitation period under UAE law',
      'Conduct one final formal recovery attempt for documentation purposes',
      'Process write-off against bad debt provision in the next reporting period',
      'Update credit policy to prevent comparable balances aging this far',
    ],
  },
  Terminated: {
    short: 'Single engagement, dormant balance',
    summary: 'One-off counterparty. Relationship ended.',
    detail:
      'Single-engagement counterparty with a dormant aged balance and no follow-on business. The commercial relationship has effectively concluded. Exposures are typically modest individually but accumulate across the segment.',
    signature: 'Single project on file. Balance not in 0–90 days. Modest absolute amount.',
    actions: [
      'Batch all Terminated accounts into a single recovery campaign',
      'Use standardized demand letter template — no bespoke negotiation',
      'Verify counterparty status and contact details before issuance',
      'Establish materiality threshold — write off below it in batch',
    ],
  },
}

// Map old persona names to new classifications (for the seed data)
export const PERSONA_TO_CLASS = {
  'The Gold Standard': 'Prime',
  'The Steady Hand': 'Standard',
  'The Slow Burner': 'Extended',
  'The Whale on Watch': 'Watch',
  'The Negotiator': 'Disputed',
  'The Ghost': 'Impaired',
  'The Fossil': 'Loss',
  'The One-Hit Wonder': 'Terminated',
}

// For the live classifier on the Add Customer form
export function classify(aging, total, projects = 1, isLarge = false) {
  if (total <= 0) {
    return {
      classification: 'Standard',
      score: 50,
      dso: 0,
      spark: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
    }
  }

  const k = ['0-30', '31-60', '61-90', '91-180', '181-365', '1-2 Years', '2-3 Years', '3-4 Years', '4-5 Years', 'Above 5 Years']
  const w = { '0-30': 100, '31-60': 95, '61-90': 80, '91-180': 60, '181-365': 35, '1-2 Years': 20, '2-3 Years': 10, '3-4 Years': 5, '4-5 Years': 2, 'Above 5 Years': 0 }
  const m = { '0-30': 15, '31-60': 45, '61-90': 75, '91-180': 135, '181-365': 273, '1-2 Years': 547, '2-3 Years': 912, '3-4 Years': 1277, '4-5 Years': 1642, 'Above 5 Years': 2200 }

  const pctCurrent = (aging['0-30'] + aging['31-60']) / total
  const pctUnder90 = pctCurrent + aging['61-90'] / total
  const pct91_365 = (aging['91-180'] + aging['181-365']) / total
  const pct1_5 = (aging['1-2 Years'] + aging['2-3 Years'] + aging['3-4 Years'] + aging['4-5 Years']) / total
  const pctOver5 = aging['Above 5 Years'] / total
  const pctOver1 = pct1_5 + pctOver5
  const hasRecent = aging['0-30'] + aging['31-60'] > 0

  let score = 0
  let dso = 0
  for (const key of k) {
    score += (aging[key] / total) * w[key]
    dso += (aging[key] / total) * m[key]
  }

  let cls
  if (pctOver5 >= 0.95) cls = 'Loss'
  else if (pct1_5 >= 0.5 && !hasRecent) cls = 'Impaired'
  else if (projects === 1 && pctUnder90 < 0.3 && !isLarge) cls = 'Terminated'
  else if (isLarge && (pctOver1 >= 0.15 || pct91_365 >= 0.2)) cls = 'Watch'
  else if (pct91_365 >= 0.4) cls = 'Disputed'
  else if (isLarge && pctCurrent >= 0.7 && pctOver1 < 0.05) cls = 'Prime'
  else if (pctUnder90 >= 0.7 && pctOver1 < 0.1) cls = 'Standard'
  else if (pct91_365 >= 0.15 || (pctUnder90 >= 0.4 && pctOver1 < 0.3)) cls = 'Extended'
  else if (pctOver5 >= 0.6) cls = 'Loss'
  else if (pctOver1 >= 0.5) cls = 'Impaired'
  else cls = 'Extended'

  const spark = k.map((key) => Math.round((aging[key] / total) * 1000) / 10)

  return {
    classification: cls,
    score: Math.round(score * 10) / 10,
    dso: Math.round(dso),
    spark,
  }
}
