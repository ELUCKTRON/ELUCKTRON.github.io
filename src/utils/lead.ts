/** A list line split into the short name it starts with and the text after it. */
export interface LeadItem {
  lead: string
  text: string
}

/** "Privacy: no video leaves the device." -> its name and its text; undefined without a name. */
export function splitLead(item: string): LeadItem | undefined {
  const match = /^([^:.`]{2,40}): (\S.*)$/s.exec(item)
  if (!match) return undefined
  return { lead: match[1], text: match[2][0].toUpperCase() + match[2].slice(1) }
}

/** Every line split into name and text, or undefined when one of them has no name. */
export function splitLeads(items: string[]): LeadItem[] | undefined {
  const leads = items.map(splitLead)
  return leads.every((lead) => lead !== undefined) ? leads : undefined
}
