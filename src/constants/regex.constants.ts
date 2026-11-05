/**
 * Indian Statutory & Identity Validation Regular Expressions
 */
export const STATUTORY_REGEX = {
  // Permanent Account Number: 5 uppercase letters, 4 digits, 1 uppercase letter
  PAN: /^[A-Z]{5}[0-9]{4}[A-Z]{1}$/,

  // Goods and Services Tax Identification Number: 2 state digits, 10 PAN chars, 1 entity digit, Z, 1 check digit
  GSTIN: /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/,

  // Aadhaar: 12 numeric digits
  AADHAAR: /^[2-9]{1}[0-9]{11}$/,

  // Indian Phone: 10 digits starting with 6-9 (optional +91)
  PHONE_IN: /^(?:(?:\+|0{0,2})91(\s*[-]\s*)?|[0]?)?[6789]\d{9}$/,

  // PIN Code: 6 digits
  PINCODE: /^[1-9][0-9]{5}$/,

  // Bank IFSC Code: 4 letters, 0, 6 alphanumeric
  IFSC: /^[A-Z]{4}0[A-Z0-9]{6}$/,
} as const;
