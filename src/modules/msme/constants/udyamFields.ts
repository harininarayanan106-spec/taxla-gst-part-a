/** Udyam application form: sections and fields (same order as the application form). */

export type FieldDef = { key: string; label: string; required?: boolean; format?: (v: any) => string };
export type SectionDef = { title: string; step: number; fields: FieldDef[] };

const yesNo = (v: any) => (v === true || v === 'true' ? 'Yes' : v === false || v === 'false' ? 'No' : String(v));

/** The Udyam form, section by section (same order as the application form). */
export const SECTIONS: SectionDef[] = [
  { title: 'Business Identity', step: 0, fields: [
    { key: 'business_name', label: 'Enterprise name', required: true },
    { key: 'organization_type', label: 'Organisation type', required: true },
    { key: 'pan', label: 'PAN', required: true },
    { key: 'pan_name', label: 'Name as per PAN' },
    { key: 'dob', label: 'Date of birth / incorporation (PAN)' },
  ] },
  { title: 'Authorised Person', step: 1, fields: [
    { key: 'applicant_name', label: 'Applicant name', required: true },
    { key: 'aadhaar', label: 'Aadhaar', required: true },
    { key: 'gender', label: 'Gender', required: true },
    { key: 'social_category', label: 'Social category', required: true },
    { key: 'divyang', label: 'Specially abled', required: true },
    { key: 'signatory_pan', label: 'Signatory PAN' },
  ] },
  { title: 'Contact Details', step: 2, fields: [
    { key: 'mobile', label: 'Mobile', required: true },
    { key: 'email', label: 'Email', required: true },
  ] },
  { title: 'Address', step: 3, fields: [
    { key: 'addr_flat', label: 'Flat / door no.' },
    { key: 'addr_premises', label: 'Premises / building' },
    { key: 'addr_road', label: 'Road / street' },
    { key: 'addr_village', label: 'Village / town' },
    { key: 'addr_block', label: 'Block' },
    { key: 'addr_city', label: 'City' },
    { key: 'addr_district', label: 'District', required: true },
    { key: 'addr_state', label: 'State', required: true },
    { key: 'addr_pincode', label: 'PIN code', required: true },
    { key: 'dic_center', label: 'DIC centre' },
  ] },
  { title: 'Bank Information', step: 4, fields: [
    { key: 'bank_name', label: 'Bank name', required: true },
    { key: 'ifsc', label: 'IFSC', required: true },
    { key: 'bank_account', label: 'Account no.', required: true },
    { key: 'branch', label: 'Branch' },
  ] },
  { title: 'Activity & NIC', step: 5, fields: [
    { key: 'business_activity', label: 'Major activity', required: true },
    { key: 'services_activity_type', label: 'Services type' },
    { key: 'nic_code', label: 'Primary NIC code' },
  ] },
  { title: 'Enterprise Information', step: 6, fields: [
    { key: 'incorporation_date', label: 'Date of incorporation', required: true },
    { key: 'commencement_status', label: 'Business commenced?', required: true },
    { key: 'commencement_date', label: 'Commencement date' },
    { key: 'itr_filed', label: 'ITR filed' },
    { key: 'gstin_status', label: 'Has GSTIN' },
    { key: 'gstin_number', label: 'GSTIN' },
    { key: 'written_down_value', label: 'Investment (WDV)' },
    { key: 'total_turnover', label: 'Total turnover' },
    { key: 'emp_male', label: 'Employees – male' },
    { key: 'emp_female', label: 'Employees – female' },
    { key: 'emp_others', label: 'Employees – others' },
    { key: 'previous_uam', label: 'Previous UAM / EM' },
  ] },
  { title: 'Declarations', step: 7, fields: [
    { key: 'child_labour_declaration', label: 'Child labour declaration', required: true, format: yesNo },
    { key: 'declaration', label: 'Self declaration', format: yesNo },
  ] },
];

export const ALL_FIELDS = SECTIONS.flatMap(s => s.fields);
export const REQUIRED = ALL_FIELDS.filter(f => f.required);

/** Extra keys the form stores that are not shown as their own column. */
const EXTRA_STEP: Record<string, number> = {
  nic_activities: 5, nic_code: 5, plant_units_list: 3, plant_units: 3, official_address: 3,
  bank_info: 4, employment: 6, investment: 6, turnover: 6, investment_exclusion: 6, previous_uam_type: 6,
};

/** Which form section (0-based step) a field lives in, or null if unknown. */
export function stepForField(key?: string | null): number | null {
  if (!key) return null;
  const sec = SECTIONS.find(s => s.fields.some(f => f.key === key));
  if (sec) return sec.step;
  if (key in EXTRA_STEP) return EXTRA_STEP[key];
  if (key.startsWith('addr_')) return 3;
  if (key.startsWith('bank_')) return 4;
  if (key.startsWith('emp_') || key.startsWith('gstin')) return 6;
  if (key.startsWith('nic')) return 5;
  return null;
}

/** Human label for a field key. */
export function labelForField(key?: string | null): string {
  if (!key) return 'Field';
  const f = ALL_FIELDS.find(x => x.key === key);
  if (f) return f.label;
  return key.replace(/_/g, ' ').replace(/^\w/, c => c.toUpperCase());
}
