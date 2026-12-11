import React, { useState } from 'react';

export interface GstPartAFormData {
  reg_state: string;
  reg_district: string;
  legal_name: string;
  pan: string;
  pas_email: string;
  pas_mobile: string;
  consent: boolean;
}

type FormErrors = Partial<Record<keyof GstPartAFormData, string>>;

const STATE_DISTRICTS: Record<string, string[]> = {
  'Tamil Nadu': ['Chennai', 'Coimbatore', 'Madurai', 'Salem', 'Tiruchirappalli'],
  'Karnataka': ['Bengaluru Urban', 'Mysuru', 'Mangaluru', 'Hubballi-Dharwad'],
  'Maharashtra': ['Mumbai Suburban', 'Pune', 'Nagpur', 'Nashik'],
  'Telangana': ['Hyderabad', 'Rangareddy', 'Warangal'],
  'Kerala': ['Ernakulam', 'Thiruvananthapuram', 'Kozhikode'],
  'Delhi': ['Central Delhi', 'New Delhi', 'South Delhi'],
};

const PAN_REGEX = /^[A-Z]{5}[0-9]{4}[A-Z]$/;
const MOBILE_REGEX = /^[6-9][0-9]{9}$/;
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const GstPartAForm: React.FC = () => {
  const [formData, setFormData] = useState<GstPartAFormData>({
    reg_state: '',
    reg_district: '',
    legal_name: '',
    pan: '',
    pas_email: '',
    pas_mobile: '',
    consent: false,
  });

  const [errors, setErrors] = useState<FormErrors>({});
  const [submittedPayload, setSubmittedPayload] = useState<GstPartAFormData | null>(null);

  const availableDistricts = formData.reg_state ? STATE_DISTRICTS[formData.reg_state] ?? [] : [];

  const validate = (data: GstPartAFormData): FormErrors => {
    const nextErrors: FormErrors = {};

    if (!data.reg_state.trim()) {
      nextErrors.reg_state = 'State / UT is required.';
    }

    if (!data.reg_district.trim()) {
      nextErrors.reg_district = 'District is required.';
    }

    const trimmedName = data.legal_name.trim();
    if (!trimmedName) {
      nextErrors.legal_name = 'Legal name (as in PAN) is required.';
    } else if (trimmedName.length < 2 || trimmedName.length > 255) {
      nextErrors.legal_name = 'Legal name must be between 2 and 255 characters.';
    }

    if (!data.pan) {
      nextErrors.pan = 'PAN is required.';
    } else if (!PAN_REGEX.test(data.pan)) {
      nextErrors.pan = 'Enter a valid 10-character PAN (e.g., ABCDE1234F).';
    }

    const trimmedEmail = data.pas_email.trim();
    if (!trimmedEmail) {
      nextErrors.pas_email = 'Primary Authorised Signatory email is required.';
    } else if (!EMAIL_REGEX.test(trimmedEmail)) {
      nextErrors.pas_email = 'Enter a valid email address.';
    }

    if (!data.pas_mobile) {
      nextErrors.pas_mobile = 'Primary Authorised Signatory mobile number is required.';
    } else if (!MOBILE_REGEX.test(data.pas_mobile)) {
      nextErrors.pas_mobile = 'Enter a valid 10-digit Indian mobile number starting with 6-9.';
    }

    if (!data.consent) {
      nextErrors.consent = 'You must provide consent to proceed.';
    }

    return nextErrors;
  };

  const handleStateChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setFormData((prev) => ({ ...prev, reg_state: e.target.value, reg_district: '' }));
    setErrors((prev) => ({ ...prev, reg_state: undefined, reg_district: undefined }));
    setSubmittedPayload(null);
  };

  const handleDistrictChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setFormData((prev) => ({ ...prev, reg_district: e.target.value }));
    setErrors((prev) => ({ ...prev, reg_district: undefined }));
    setSubmittedPayload(null);
  };

  const handleLegalNameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData((prev) => ({ ...prev, legal_name: e.target.value }));
    setErrors((prev) => ({ ...prev, legal_name: undefined }));
    setSubmittedPayload(null);
  };

  const handlePanChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const upperPan = e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 10);
    setFormData((prev) => ({ ...prev, pan: upperPan }));
    setErrors((prev) => ({ ...prev, pan: undefined }));
    setSubmittedPayload(null);
  };

  const handleEmailChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData((prev) => ({ ...prev, pas_email: e.target.value }));
    setErrors((prev) => ({ ...prev, pas_email: undefined }));
    setSubmittedPayload(null);
  };

  const handleMobileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const digitsOnly = e.target.value.replace(/\D/g, '').slice(0, 10);
    setFormData((prev) => ({ ...prev, pas_mobile: digitsOnly }));
    setErrors((prev) => ({ ...prev, pas_mobile: undefined }));
    setSubmittedPayload(null);
  };

  const handleConsentChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData((prev) => ({ ...prev, consent: e.target.checked }));
    setErrors((prev) => ({ ...prev, consent: undefined }));
    setSubmittedPayload(null);
  };

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const cleanedData: GstPartAFormData = {
      ...formData,
      legal_name: formData.legal_name.trim(),
      pas_email: formData.pas_email.trim(),
    };
    const validationErrors = validate(cleanedData);
    setErrors(validationErrors);

    if (Object.keys(validationErrors).length === 0) {
      setSubmittedPayload(cleanedData);
    }
  };

  return (
    <div style={{ maxWidth: 560, margin: '24px auto', padding: 24, border: '1px solid #d1d5db', borderRadius: 8 }}>
      <h2>GST Registration - Part A (Client Details)</h2>
      <p>Portal role is Taxpayer by default and is not stored in the Part A payload.</p>

      <form onSubmit={handleSubmit} noValidate>
        <div style={{ marginBottom: 14 }}>
          <label htmlFor="reg_state">
            <strong>reg_state</strong> (State / UT) *
          </label>
          <select
            id="reg_state"
            name="reg_state"
            value={formData.reg_state}
            onChange={handleStateChange}
            style={{ display: 'block', width: '100%', padding: 8, marginTop: 4 }}
          >
            <option value="">Select State / UT</option>
            {Object.keys(STATE_DISTRICTS).map((stateName) => (
              <option key={stateName} value={stateName}>
                {stateName}
              </option>
            ))}
          </select>
          {errors.reg_state && <p style={{ color: '#dc2626', margin: '4px 0 0' }}>{errors.reg_state}</p>}
        </div>

        <div style={{ marginBottom: 14 }}>
          <label htmlFor="reg_district">
            <strong>reg_district</strong> (District) *
          </label>
          <select
            id="reg_district"
            name="reg_district"
            value={formData.reg_district}
            onChange={handleDistrictChange}
            disabled={!formData.reg_state}
            style={{ display: 'block', width: '100%', padding: 8, marginTop: 4 }}
          >
            <option value="">{formData.reg_state ? 'Select District' : 'Select State / UT first'}</option>
            {availableDistricts.map((districtName) => (
              <option key={districtName} value={districtName}>
                {districtName}
              </option>
            ))}
          </select>
          {errors.reg_district && <p style={{ color: '#dc2626', margin: '4px 0 0' }}>{errors.reg_district}</p>}
        </div>

        <div style={{ marginBottom: 14 }}>
          <label htmlFor="legal_name">
            <strong>legal_name</strong> (Legal Name of Business as in PAN, 2-255 chars) *
          </label>
          <input
            id="legal_name"
            name="legal_name"
            type="text"
            maxLength={255}
            value={formData.legal_name}
            onChange={handleLegalNameChange}
            placeholder="Exact name as printed on PAN"
            style={{ display: 'block', width: '100%', padding: 8, marginTop: 4 }}
          />
          {errors.legal_name && <p style={{ color: '#dc2626', margin: '4px 0 0' }}>{errors.legal_name}</p>}
        </div>

        <div style={{ marginBottom: 14 }}>
          <label htmlFor="pan">
            <strong>pan</strong> (10-character PAN) *
          </label>
          <input
            id="pan"
            name="pan"
            type="text"
            maxLength={10}
            value={formData.pan}
            onChange={handlePanChange}
            placeholder="ABCDE1234F"
            style={{ display: 'block', width: '100%', padding: 8, marginTop: 4, textTransform: 'uppercase' }}
          />
          {errors.pan && <p style={{ color: '#dc2626', margin: '4px 0 0' }}>{errors.pan}</p>}
        </div>

        <div style={{ marginBottom: 14 }}>
          <label htmlFor="pas_email">
            <strong>pas_email</strong> (Primary Authorised Signatory Email) *
          </label>
          <input
            id="pas_email"
            name="pas_email"
            type="email"
            value={formData.pas_email}
            onChange={handleEmailChange}
            placeholder="signatory@example.com"
            style={{ display: 'block', width: '100%', padding: 8, marginTop: 4 }}
          />
          {errors.pas_email && <p style={{ color: '#dc2626', margin: '4px 0 0' }}>{errors.pas_email}</p>}
        </div>

        <div style={{ marginBottom: 14 }}>
          <label htmlFor="pas_mobile">
            <strong>pas_mobile</strong> (Primary Authorised Signatory Mobile, 10 digits) *
          </label>
          <input
            id="pas_mobile"
            name="pas_mobile"
            type="tel"
            maxLength={10}
            value={formData.pas_mobile}
            onChange={handleMobileChange}
            placeholder="9876543210"
            style={{ display: 'block', width: '100%', padding: 8, marginTop: 4 }}
          />
          {errors.pas_mobile && <p style={{ color: '#dc2626', margin: '4px 0 0' }}>{errors.pas_mobile}</p>}
        </div>

        <div style={{ marginBottom: 18 }}>
          <label style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <input
              id="consent"
              name="consent"
              type="checkbox"
              checked={formData.consent}
              onChange={handleConsentChange}
            />
            <span>
              <strong>consent</strong> * - I confirm details are accurate for GST Part A OTP verification.
            </span>
          </label>
          {errors.consent && <p style={{ color: '#dc2626', margin: '4px 0 0' }}>{errors.consent}</p>}
        </div>

        <button type="submit" style={{ padding: '10px 18px', cursor: 'pointer' }}>
          Validate &amp; Submit Part A
        </button>
      </form>

      {submittedPayload && (
        <div style={{ marginTop: 20, padding: 12, background: '#f3f4f6', borderRadius: 6 }}>
          <strong>Valid Part A Payload:</strong>
          <pre style={{ margin: '8px 0 0', overflowX: 'auto' }}>{JSON.stringify(submittedPayload, null, 2)}</pre>
        </div>
      )}
    </div>
  );
};

export default GstPartAForm;