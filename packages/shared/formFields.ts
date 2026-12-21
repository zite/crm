// Form field shapes, free of database code so validators in function files can use them.

export const FORM_FIELD_TYPES = ['short_text', 'long_text', 'email', 'phone', 'number', 'select', 'checkbox'] as const;
export type FormFieldType = (typeof FORM_FIELD_TYPES)[number];

/** Field keys that map straight onto a Lead column; anything else is a free answer. */
export const LEAD_FIELD_KEYS = ['firstName', 'lastName', 'name', 'email', 'phone', 'title', 'companyName', 'website', 'employees', 'industry', 'country', 'message'] as const;
export type LeadFieldKey = (typeof LEAD_FIELD_KEYS)[number];

export type FormFieldDef = {
  id: string;
  key: string;
  type: FormFieldType;
  label: string;
  required: boolean;
  placeholder: string | null;
  help: string | null;
  options: string[];
};

/** The hidden field a robot fills in and a person never sees. */
export const HONEYPOT_FIELD = 'website_url_confirm';
