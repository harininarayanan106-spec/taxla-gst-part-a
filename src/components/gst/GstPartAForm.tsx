import React, { useState } from 'react';

export interface GstPartAFormData {
  mode: 'new_registration' | 'trn';
  role: string;
  reg_state: string;
  reg_district: string;
  legal_name: string;
  pan: string;
  pas_email: string;
  pas_mobile: string;
  captcha_input: string;
  mobile_otp: string;
  email_otp: string;
  consent: boolean;
}

type FormErrors = Partial<Record<keyof GstPartAFormData, string>>;

interface ExistingPanRecord {
  state: string;
  arn: string;
  dateOfArn: string;
  assignedTo: string;
  applicationType: string;
  gstin: string;
  gstinStatus: string;
  statusReason: string;
  tone: 'warning' | 'success' | 'danger';
}

const STATE_DISTRICTS: Record<string, string[]> = {
  'Tamil Nadu': ['Chennai', 'Coimbatore', 'Madurai', 'Salem', 'Tiruchirappalli'],
  'Karnataka': ['Bengaluru Urban', 'Mysuru', 'Mangaluru', 'Hubballi-Dharwad'],
  'Maharashtra': ['Mumbai Suburban', 'Pune', 'Nagpur', 'Nashik'],
  'Telangana': ['Hyderabad', 'Rangareddy', 'Warangal'],
  'Kerala': ['Ernakulam', 'Thiruvananthapuram', 'Kozhikode'],
  'Delhi': ['Central Delhi', 'New Delhi', 'South Delhi'],
};

const SAMPLE_EXISTING_RECORDS: ExistingPanRecord[] = [
  {
    state: 'Madhya Pradesh',
    arn: 'AA231020000040R',
    dateOfArn: '13-10-2020',
    assignedTo: 'CENTER',
    applicationType: 'Normal',
    gstin: 'NA',
    gstinStatus: 'NA',
    statusReason: 'Pending for Processing - Task is pending with the Tax Officer. Tax Officer is yet to act on the ARN.',
    tone: 'warning',
  },
  {
    state: 'Madhya Pradesh',
    arn: 'AA231020000043L',
    dateOfArn: '13-10-2020',
    assignedTo: 'STATE',
    applicationType: 'Normal',
    gstin: 'NA',
    gstinStatus: 'NA',
    statusReason: 'Approved',
    tone: 'success',
  },
  {
    state: 'Chandigarh',
    arn: 'AA041020000022P',
    dateOfArn: '13-10-2020',
    assignedTo: 'STATE',
    applicationType: 'Normal',
    gstin: 'NA',
    gstinStatus: 'NA',
    statusReason: 'Pending for Processing - Task is pending with the Tax Officer. Tax Officer is yet to act on the ARN.',
    tone: 'warning',
  },
  {
    state: 'Telangana',
    arn: 'AA360820000087V',
    dateOfArn: '25-08-2020',
    assignedTo: 'STATE',
    applicationType: 'Normal',
    gstin: 'NA',
    gstinStatus: 'NA',
    statusReason: 'Rejected',
    tone: 'danger',
  },
];

const PAN_REGEX = /^[A-Z]{5}[0-9]{4}[A-Z]$/;
const MOBILE_REGEX = /^[6-9][0-9]{9}$/;
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function generateCaptchaCode(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let code = '';
  for (let i = 0; i < 6; i += 1) {
    code += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return code;
}

export const GstPartAForm: React.FC = () => {
  const [step, setStep] = useState<'credentials' | 'existing_pan' | 'otp' | 'trn_generated'>('credentials');
  const [captchaCode, setCaptchaCode] = useState<string>('972248');
  const [trnNumber, setTrnNumber] = useState<string>('');
  const [otpNotice, setOtpNotice] = useState<string>('');

  const [formData, setFormData] = useState<GstPartAFormData>({
    mode: 'new_registration',
    role: 'Taxpayer',
    reg_state: '',
    reg_district: '',
    legal_name: '',
    pan: '',
    pas_email: '',
    pas_mobile: '',
    captcha_input: '',
    mobile_otp: '',
    email_otp: '',
    consent: true,
  });

  const [errors, setErrors] = useState<FormErrors>({});

  const availableDistricts = formData.reg_state ? STATE_DISTRICTS[formData.reg_state] ?? [] : [];

  const refreshCaptcha = () => {
    setCaptchaCode(generateCaptchaCode());
    setFormData((prev) => ({ ...prev, captcha_input: '' }));
    setErrors((prev) => ({ ...prev, captcha_input: undefined }));
  };

  const validateCredentials = (data: GstPartAFormData): FormErrors => {
    const nextErrors: FormErrors = {};

    if (!data.role.trim()) {
      nextErrors.role = 'Please select I am a option.';
    }
    if (!data.reg_state.trim()) {
      nextErrors.reg_state = 'State / UT is required.';
    }
    if (!data.reg_district.trim()) {
      nextErrors.reg_district = 'District is required.';
    }

    const trimmedName = data.legal_name.trim();
    if (!trimmedName) {
      nextErrors.legal_name = 'Legal Name of the Business is required.';
    } else if (trimmedName.length < 2 || trimmedName.length > 255) {
      nextErrors.legal_name = 'Legal Name must be between 2 and 255 characters.';
    }

    if (!data.pan) {
      nextErrors.pan = 'Permanent Account Number (PAN) is required.';
    } else if (!PAN_REGEX.test(data.pan)) {
      nextErrors.pan = 'Enter a valid 10-character PAN (e.g., ABCDE1234X).';
    }

    const trimmedEmail = data.pas_email.trim();
    if (!trimmedEmail) {
      nextErrors.pas_email = 'Email Address is required.';
    } else if (!EMAIL_REGEX.test(trimmedEmail)) {
      nextErrors.pas_email = 'Enter a valid Email Address.';
    }

    if (!data.pas_mobile) {
      nextErrors.pas_mobile = 'Mobile Number is required.';
    } else if (!MOBILE_REGEX.test(data.pas_mobile)) {
      nextErrors.pas_mobile = 'Enter a valid 10-digit Indian mobile number.';
    }

    if (!data.captcha_input.trim()) {
      nextErrors.captcha_input = 'Enter the characters shown in the image.';
    } else if (data.captcha_input.trim().toUpperCase() !== captchaCode.toUpperCase()) {
      nextErrors.captcha_input = 'Characters do not match the image text.';
    }

    return nextErrors;
  };

  const handleProceedCredentials = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const cleaned: GstPartAFormData = {
      ...formData,
      legal_name: formData.legal_name.trim(),
      pas_email: formData.pas_email.trim(),
    };
    const nextErrors = validateCredentials(cleaned);
    setErrors(nextErrors);
    setFormData(cleaned);

    if (Object.keys(nextErrors).length === 0) {
      setOtpNotice('');
      setStep('existing_pan');
    }
  };

  const handleProceedFromExistingPan = () => {
    setOtpNotice('OTP sent to Mobile Number and Email Address (valid for 10 minutes).');
    setStep('otp');
  };

  const handleVerifyOtp = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const nextErrors: FormErrors = {};
    if (!/^\d{6}$/.test(formData.mobile_otp.trim())) {
      nextErrors.mobile_otp = 'Enter a valid 6-digit Mobile OTP.';
    }
    if (!/^\d{6}$/.test(formData.email_otp.trim())) {
      nextErrors.email_otp = 'Enter a valid 6-digit Email OTP.';
    }
    setErrors(nextErrors);

    if (Object.keys(nextErrors).length === 0) {
      const generated = `TRN${Math.floor(100000000000 + Math.random() * 900000000000)}`;
      setTrnNumber(generated);
      setStep('trn_generated');
    }
  };

  const handleResendOtp = () => {
    setOtpNotice('Fresh OTPs resent to your Mobile Number and Email Address.');
  };

  const handleDownloadExistingPdf = () => {
    const content = [
      `Existing Registrations / Pending Application for Registration on PAN - ${formData.pan || 'AJIPA1572E'}`,
      ...SAMPLE_EXISTING_RECORDS.map(
        (r) => `${r.state} | ARN: ${r.arn} | Date: ${r.dateOfArn} | ${r.assignedTo} | ${r.applicationType} | ${r.statusReason}`
      ),
    ].join('\n');
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `GST_PAN_${formData.pan || 'EXISTING'}_Registrations.txt`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const panChars = formData.pan.padEnd(10, ' ').split('');

  const rowBg = (tone: ExistingPanRecord['tone']) => {
    if (tone === 'success') return '#86efac';
    if (tone === 'danger') return '#f87171';
    return '#fbbf24';
  };

  return (
    <div style={{ maxWidth: 820, margin: '20px auto', background: '#fff', border: '1px solid #cbd5e1' }}>
      {/* Portal Top Breadcrumb & Language Bar */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          padding: '8px 16px',
          background: '#f1f5f9',
          borderBottom: '1px solid #cbd5e1',
          fontSize: 13,
        }}
      >
        <div>
          <span style={{ color: '#1d4ed8' }}>Home</span> &gt;{' '}
          <span>{step === 'otp' ? 'Registration > Verify' : 'Registration'}</span>
        </div>
        <div>English</div>
      </div>

      {/* Stepper: 1 User Credentials -> 2 OTP Verification */}
      <div style={{ padding: '20px 16px 8px', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 12 }}>
        <div style={{ textAlign: 'center' }}>
          <div
            style={{
              width: 34,
              height: 34,
              borderRadius: '50%',
              background: step === 'credentials' || step === 'existing_pan' ? '#ea580c' : '#16a34a',
              color: '#fff',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontWeight: 700,
            }}
          >
            {step === 'otp' || step === 'trn_generated' ? '✓' : '1'}
          </div>
          <div style={{ fontSize: 12, color: '#ea580c', fontWeight: 600, marginTop: 4 }}>User Credentials</div>
        </div>

        <div style={{ width: 90, height: 2, background: '#94a3b8', marginBottom: 18 }} />

        <div style={{ textAlign: 'center' }}>
          <div
            style={{
              width: 34,
              height: 34,
              borderRadius: '50%',
              background: step === 'otp' || step === 'trn_generated' ? '#ea580c' : '#64748b',
              color: '#fff',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontWeight: 700,
            }}
          >
            2
          </div>
          <div style={{ fontSize: 12, color: '#475569', fontWeight: 600, marginTop: 4 }}>OTP Verification</div>
        </div>
      </div>

      {step === 'credentials' && (
        <form onSubmit={handleProceedCredentials} noValidate style={{ padding: '12px 32px 28px' }}>
          <h2 style={{ margin: '8px 0 6px', fontSize: 22, fontWeight: 500, color: '#1e293b' }}>New Registration</h2>
          <div style={{ textAlign: 'right', fontSize: 12, color: '#334155', marginBottom: 10 }}>
            <span style={{ color: '#dc2626', fontWeight: 700 }}>*</span> indicates mandatory fields
          </div>

          <div style={{ display: 'flex', gap: 24, marginBottom: 18, fontSize: 14 }}>
            <label style={{ display: 'inline-flex', alignItems: 'center', gap: 6, cursor: 'pointer' }}>
              <input
                type="radio"
                name="mode"
                checked={formData.mode === 'new_registration'}
                onChange={() => setFormData((prev) => ({ ...prev, mode: 'new_registration' }))}
              />
              <span>New Registration</span>
            </label>
            <label style={{ display: 'inline-flex', alignItems: 'center', gap: 6, cursor: 'pointer' }}>
              <input
                type="radio"
                name="mode"
                checked={formData.mode === 'trn'}
                onChange={() => setFormData((prev) => ({ ...prev, mode: 'trn' }))}
              />
              <span>Temporary Reference Number (TRN)</span>
            </label>
          </div>

          {/* I am a * */}
          <div style={{ marginBottom: 14, maxWidth: 460 }}>
            <label htmlFor="gst_role" style={{ display: 'block', fontSize: 13, fontWeight: 600, marginBottom: 6 }}>
              I am a<span style={{ color: '#dc2626' }}>*</span>{' '}
              <span title="Select Taxpayer as type of taxpayer to be registered" style={{ color: '#475569' }}>ⓘ</span>
            </label>
            <select
              id="gst_role"
              value={formData.role}
              onChange={(e) => setFormData((prev) => ({ ...prev, role: e.target.value }))}
              style={{ width: '100%', padding: '8px 10px', border: '1.5px solid #dc2626', fontSize: 14 }}
            >
              <option value="Taxpayer">Taxpayer</option>
              <option value="Tax Deductor">Tax Deductor</option>
              <option value="Tax Collector (e-Commerce)">Tax Collector (e-Commerce)</option>
              <option value="GST Practitioner">GST Practitioner</option>
              <option value="Non Resident Taxable Person">Non Resident Taxable Person</option>
            </select>
            {errors.role && <div style={{ color: '#dc2626', fontSize: 12, marginTop: 4 }}>{errors.role}</div>}
          </div>

          {/* State / UT * */}
          <div style={{ marginBottom: 14, maxWidth: 460 }}>
            <label htmlFor="reg_state" style={{ display: 'block', fontSize: 13, fontWeight: 600, marginBottom: 6 }}>
              State / UT<span style={{ color: '#dc2626' }}>*</span>{' '}
              <span title="Select State/UT for which registration is required" style={{ color: '#475569' }}>ⓘ</span>
            </label>
            <select
              id="reg_state"
              value={formData.reg_state}
              onChange={(e) => {
                setFormData((prev) => ({ ...prev, reg_state: e.target.value, reg_district: '' }));
                setErrors((prev) => ({ ...prev, reg_state: undefined, reg_district: undefined }));
              }}
              style={{ width: '100%', padding: '8px 10px', border: '1.5px solid #dc2626', fontSize: 14 }}
            >
              <option value="">Select</option>
              {Object.keys(STATE_DISTRICTS).map((st) => (
                <option key={st} value={st}>
                  {st}
                </option>
              ))}
            </select>
            {errors.reg_state && <div style={{ color: '#dc2626', fontSize: 12, marginTop: 4 }}>{errors.reg_state}</div>}
          </div>

          {/* District * */}
          <div style={{ marginBottom: 14, maxWidth: 460 }}>
            <label htmlFor="reg_district" style={{ display: 'block', fontSize: 13, fontWeight: 600, marginBottom: 6 }}>
              District<span style={{ color: '#dc2626' }}>*</span>
            </label>
            <select
              id="reg_district"
              value={formData.reg_district}
              disabled={!formData.reg_state}
              onChange={(e) => {
                setFormData((prev) => ({ ...prev, reg_district: e.target.value }));
                setErrors((prev) => ({ ...prev, reg_district: undefined }));
              }}
              style={{ width: '100%', padding: '8px 10px', border: '1.5px solid #dc2626', fontSize: 14 }}
            >
              <option value="">Select</option>
              {availableDistricts.map((dist) => (
                <option key={dist} value={dist}>
                  {dist}
                </option>
              ))}
            </select>
            {errors.reg_district && (
              <div style={{ color: '#dc2626', fontSize: 12, marginTop: 4 }}>{errors.reg_district}</div>
            )}
          </div>

          {/* Legal Name of the Business * */}
          <div style={{ marginBottom: 14, maxWidth: 460 }}>
            <label htmlFor="legal_name" style={{ display: 'block', fontSize: 13, fontWeight: 600, marginBottom: 6 }}>
              Legal Name of the Business<span style={{ color: '#dc2626' }}>*</span>{' '}
              <span title="Enter legal name as mentioned in PAN database" style={{ color: '#475569' }}>ⓘ</span>
            </label>
            <input
              id="legal_name"
              type="text"
              maxLength={255}
              placeholder="Enter Legal Name of the Business"
              value={formData.legal_name}
              onChange={(e) => {
                setFormData((prev) => ({ ...prev, legal_name: e.target.value }));
                setErrors((prev) => ({ ...prev, legal_name: undefined }));
              }}
              style={{ width: '100%', padding: '8px 10px', border: '1.5px solid #dc2626', fontSize: 14 }}
            />
            {errors.legal_name && <div style={{ color: '#dc2626', fontSize: 12, marginTop: 4 }}>{errors.legal_name}</div>}
          </div>

          {/* Permanent Account Number (PAN) * */}
          <div style={{ marginBottom: 16, maxWidth: 460 }}>
            <label htmlFor="pan" style={{ display: 'block', fontSize: 13, fontWeight: 600, marginBottom: 6 }}>
              Permanent Account Number (PAN)<span style={{ color: '#dc2626' }}>*</span>
            </label>
            <input
              id="pan"
              type="text"
              maxLength={10}
              placeholder="Enter Permanent Account Number (PAN)"
              value={formData.pan}
              onChange={(e) => {
                const val = e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 10);
                setFormData((prev) => ({ ...prev, pan: val }));
                setErrors((prev) => ({ ...prev, pan: undefined }));
              }}
              style={{ width: '100%', padding: '8px 10px', border: '1.5px solid #dc2626', fontSize: 14 }}
            />
            <div style={{ fontSize: 12, color: '#334155', marginTop: 6 }}>
              ⓘ If you don&apos;t have PAN, Click{' '}
              <a
                href="https://www.onlineservices.nsdl.com/paam/endUserRegisterContact.html"
                target="_blank"
                rel="noreferrer"
                style={{ color: '#1d4ed8' }}
              >
                here
              </a>{' '}
              to apply
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 4, marginTop: 6, fontSize: 11 }}>
              <span style={{ fontWeight: 600, marginRight: 2 }}>Eg:</span>
              {['A', 'B', 'C', 'D', 'E', '1', '2', '3', '4', 'X'].map((sampleCh, idx) => (
                <span
                  key={idx}
                  style={{
                    width: 18,
                    height: 20,
                    border: '1px solid #f472b6',
                    color: '#be185d',
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontWeight: 600,
                  }}
                >
                  {panChars[idx] && panChars[idx] !== ' ' ? panChars[idx] : sampleCh}
                </span>
              ))}
            </div>
            {errors.pan && <div style={{ color: '#dc2626', fontSize: 12, marginTop: 4 }}>{errors.pan}</div>}
          </div>

          {/* Email Address * */}
          <div style={{ marginBottom: 14, maxWidth: 460 }}>
            <label htmlFor="pas_email" style={{ display: 'block', fontSize: 13, fontWeight: 600, marginBottom: 6 }}>
              Email Address<span style={{ color: '#dc2626' }}>*</span>
            </label>
            <div style={{ display: 'flex', border: '1.5px solid #dc2626' }}>
              <span
                style={{
                  background: '#cbd5e1',
                  padding: '8px 10px',
                  display: 'inline-flex',
                  alignItems: 'center',
                  fontSize: 13,
                }}
              >
                ✉
              </span>
              <input
                id="pas_email"
                type="email"
                placeholder="Enter Email Address"
                value={formData.pas_email}
                onChange={(e) => {
                  setFormData((prev) => ({ ...prev, pas_email: e.target.value }));
                  setErrors((prev) => ({ ...prev, pas_email: undefined }));
                }}
                style={{ flex: 1, padding: '8px 10px', border: 'none', fontSize: 14 }}
              />
            </div>
            <div style={{ fontSize: 12, color: '#334155', marginTop: 4 }}>
              ⓘ OTP will be sent to this Email Address
            </div>
            {errors.pas_email && <div style={{ color: '#dc2626', fontSize: 12, marginTop: 4 }}>{errors.pas_email}</div>}
          </div>

          {/* Mobile Number * */}
          <div style={{ marginBottom: 14, maxWidth: 460 }}>
            <label htmlFor="pas_mobile" style={{ display: 'block', fontSize: 13, fontWeight: 600, marginBottom: 6 }}>
              Mobile Number<span style={{ color: '#dc2626' }}>*</span>
            </label>
            <div style={{ display: 'flex', border: '1.5px solid #dc2626' }}>
              <span
                style={{
                  background: '#cbd5e1',
                  padding: '8px 10px',
                  display: 'inline-flex',
                  alignItems: 'center',
                  fontSize: 13,
                  fontWeight: 600,
                }}
              >
                +91
              </span>
              <input
                id="pas_mobile"
                type="tel"
                maxLength={10}
                placeholder="Enter Mobile Number"
                value={formData.pas_mobile}
                onChange={(e) => {
                  const digits = e.target.value.replace(/\D/g, '').slice(0, 10);
                  setFormData((prev) => ({ ...prev, pas_mobile: digits }));
                  setErrors((prev) => ({ ...prev, pas_mobile: undefined }));
                }}
                style={{ flex: 1, padding: '8px 10px', border: 'none', fontSize: 14 }}
              />
            </div>
            <div style={{ fontSize: 12, color: '#334155', marginTop: 4 }}>
              ⓘ Separate OTP will be sent to this mobile number
            </div>
            {errors.pas_mobile && (
              <div style={{ color: '#dc2626', fontSize: 12, marginTop: 4 }}>{errors.pas_mobile}</div>
            )}
          </div>

          {/* Captcha * */}
          <div style={{ marginBottom: 18, maxWidth: 460 }}>
            <label htmlFor="captcha_input" style={{ display: 'block', fontSize: 13, fontWeight: 600, marginBottom: 6 }}>
              Type the characters you see in the image below<span style={{ color: '#dc2626' }}>*</span>
            </label>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
              <div
                style={{
                  width: 140,
                  height: 40,
                  background: 'repeating-linear-gradient(45deg, #e2e8f0, #e2e8f0 6px, #cbd5e1 6px, #cbd5e1 12px)',
                  border: '1px solid #94a3b8',
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontWeight: 800,
                  letterSpacing: 4,
                  fontSize: 17,
                  color: '#0f172a',
                  textDecoration: 'line-through',
                }}
              >
                {captchaCode}
              </div>
              <button
                type="button"
                onClick={refreshCaptcha}
                title="Refresh Captcha"
                style={{
                  padding: '8px 12px',
                  background: '#e2e8f0',
                  border: '1px solid #94a3b8',
                  cursor: 'pointer',
                  fontWeight: 700,
                }}
              >
                ↻
              </button>
            </div>
            <input
              id="captcha_input"
              type="text"
              maxLength={6}
              value={formData.captcha_input}
              onChange={(e) => {
                setFormData((prev) => ({ ...prev, captcha_input: e.target.value }));
                setErrors((prev) => ({ ...prev, captcha_input: undefined }));
              }}
              style={{ width: '100%', padding: '8px 10px', border: '1.5px solid #dc2626', fontSize: 14 }}
            />
            {errors.captcha_input && (
              <div style={{ color: '#dc2626', fontSize: 12, marginTop: 4 }}>{errors.captcha_input}</div>
            )}
          </div>

          <button
            type="submit"
            style={{
              background: '#1e40af',
              color: '#fff',
              border: '1.5px solid #dc2626',
              padding: '9px 26px',
              fontWeight: 700,
              fontSize: 13,
              cursor: 'pointer',
            }}
          >
            PROCEED
          </button>
        </form>
      )}

      {step === 'existing_pan' && (
        <div style={{ padding: '14px 20px 26px' }}>
          <div style={{ fontSize: 13, fontWeight: 600, marginBottom: 8 }}>
            Existing Registrations / Pending Application for Registration on PAN - {formData.pan}
          </div>

          <div style={{ overflowX: 'auto', border: '1px solid #94a3b8' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 12 }}>
              <thead>
                <tr style={{ background: '#cbd5e1', textAlign: 'left' }}>
                  <th style={{ padding: 8, border: '1px solid #94a3b8' }}>State</th>
                  <th style={{ padding: 8, border: '1px solid #94a3b8' }}>ARN</th>
                  <th style={{ padding: 8, border: '1px solid #94a3b8' }}>Date of ARN</th>
                  <th style={{ padding: 8, border: '1px solid #94a3b8' }}>Assigned to</th>
                  <th style={{ padding: 8, border: '1px solid #94a3b8' }}>Application Type</th>
                  <th style={{ padding: 8, border: '1px solid #94a3b8' }}>GSTIN</th>
                  <th style={{ padding: 8, border: '1px solid #94a3b8' }}>GSTIN Status</th>
                  <th style={{ padding: 8, border: '1px solid #94a3b8' }}>ARN Status and reason if applicable</th>
                </tr>
              </thead>
              <tbody>
                {SAMPLE_EXISTING_RECORDS.map((rec) => (
                  <tr key={rec.arn} style={{ background: rowBg(rec.tone) }}>
                    <td style={{ padding: 8, border: '1px solid #94a3b8' }}>{rec.state}</td>
                    <td style={{ padding: 8, border: '1px solid #94a3b8' }}>{rec.arn}</td>
                    <td style={{ padding: 8, border: '1px solid #94a3b8' }}>{rec.dateOfArn}</td>
                    <td style={{ padding: 8, border: '1px solid #94a3b8' }}>{rec.assignedTo}</td>
                    <td style={{ padding: 8, border: '1px solid #94a3b8' }}>{rec.applicationType}</td>
                    <td style={{ padding: 8, border: '1px solid #94a3b8' }}>{rec.gstin}</td>
                    <td style={{ padding: 8, border: '1px solid #94a3b8' }}>{rec.gstinStatus}</td>
                    <td style={{ padding: 8, border: '1px solid #94a3b8' }}>{rec.statusReason}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div style={{ marginTop: 12, fontSize: 13 }}>
            You already have above registrations under GST mapped against PAN. Do you wish to proceed?
          </div>

          <div style={{ display: 'flex', justifyContent: 'center', gap: 10, marginTop: 14 }}>
            <button
              type="button"
              onClick={() => setStep('credentials')}
              style={{ padding: '7px 18px', border: '1px solid #64748b', background: '#fff', cursor: 'pointer', fontWeight: 600 }}
            >
              CANCEL
            </button>
            <button
              type="button"
              onClick={handleProceedFromExistingPan}
              style={{
                padding: '7px 20px',
                border: '1.5px solid #dc2626',
                background: '#1e40af',
                color: '#fff',
                cursor: 'pointer',
                fontWeight: 700,
              }}
            >
              PROCEED
            </button>
            <button
              type="button"
              onClick={handleDownloadExistingPdf}
              style={{ padding: '7px 18px', border: '1px solid #64748b', background: '#fff', cursor: 'pointer', fontWeight: 600 }}
            >
              DOWNLOAD
            </button>
          </div>
        </div>
      )}

      {step === 'otp' && (
        <form onSubmit={handleVerifyOtp} noValidate style={{ padding: '12px 32px 28px', maxWidth: 460 }}>
          <h3 style={{ margin: '6px 0 14px', fontSize: 18, fontWeight: 600 }}>Verify OTP</h3>
          {otpNotice && (
            <div style={{ background: '#eff6ff', border: '1px solid #93c5fd', padding: 8, fontSize: 12, marginBottom: 12 }}>
              {otpNotice}
            </div>
          )}

          <div style={{ marginBottom: 14 }}>
            <label htmlFor="mobile_otp" style={{ display: 'block', fontSize: 13, fontWeight: 600, marginBottom: 6 }}>
              Mobile OTP<span style={{ color: '#dc2626' }}>*</span>
            </label>
            <input
              id="mobile_otp"
              type="text"
              maxLength={6}
              value={formData.mobile_otp}
              onChange={(e) => {
                setFormData((prev) => ({ ...prev, mobile_otp: e.target.value.replace(/\D/g, '').slice(0, 6) }));
                setErrors((prev) => ({ ...prev, mobile_otp: undefined }));
              }}
              style={{ width: '100%', padding: '8px 10px', border: '1.5px solid #dc2626', fontSize: 14 }}
            />
            <div style={{ fontSize: 12, color: '#334155', marginTop: 4 }}>ⓘ Enter OTP sent to your mobile number</div>
            {errors.mobile_otp && <div style={{ color: '#dc2626', fontSize: 12, marginTop: 4 }}>{errors.mobile_otp}</div>}
          </div>

          <div style={{ marginBottom: 12 }}>
            <label htmlFor="email_otp" style={{ display: 'block', fontSize: 13, fontWeight: 600, marginBottom: 6 }}>
              Email OTP<span style={{ color: '#dc2626' }}>*</span>
            </label>
            <input
              id="email_otp"
              type="text"
              maxLength={6}
              value={formData.email_otp}
              onChange={(e) => {
                setFormData((prev) => ({ ...prev, email_otp: e.target.value.replace(/\D/g, '').slice(0, 6) }));
                setErrors((prev) => ({ ...prev, email_otp: undefined }));
              }}
              style={{ width: '100%', padding: '8px 10px', border: '1.5px solid #dc2626', fontSize: 14 }}
            />
            <div style={{ fontSize: 12, color: '#334155', marginTop: 4 }}>ⓘ Enter OTP sent to your Email Address</div>
            {errors.email_otp && <div style={{ color: '#dc2626', fontSize: 12, marginTop: 4 }}>{errors.email_otp}</div>}
          </div>

          <div style={{ marginBottom: 16, fontSize: 12 }}>
            <button
              type="button"
              onClick={handleResendOtp}
              style={{ background: 'none', border: 'none', color: '#1d4ed8', padding: 0, cursor: 'pointer', textDecoration: 'underline' }}
            >
              Need OTP to be resent? Click here
            </button>
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
            <button
              type="button"
              onClick={() => setStep('existing_pan')}
              style={{ padding: '8px 18px', border: '1px solid #64748b', background: '#fff', cursor: 'pointer', fontWeight: 600 }}
            >
              BACK
            </button>
            <button
              type="submit"
              style={{
                padding: '8px 22px',
                border: '1.5px solid #dc2626',
                background: '#1e40af',
                color: '#fff',
                cursor: 'pointer',
                fontWeight: 700,
              }}
            >
              PROCEED
            </button>
          </div>
        </form>
      )}

      {step === 'trn_generated' && (
        <div style={{ padding: '18px 32px 28px' }}>
          <h3 style={{ margin: '0 0 8px', fontSize: 18, color: '#15803d' }}>Temporary Reference Number (TRN) Generated</h3>
          <div style={{ fontSize: 14, marginBottom: 12 }}>
            <strong>TRN:</strong> {trnNumber}
          </div>
          <div style={{ fontSize: 13, color: '#334155', marginBottom: 14 }}>
            Part A registration details verified for <strong>{formData.legal_name}</strong> ({formData.pan}) — {formData.reg_district}, {formData.reg_state}.
          </div>
          <button
            type="button"
            onClick={() => {
              setStep('credentials');
              setFormData((prev) => ({ ...prev, captcha_input: '', mobile_otp: '', email_otp: '' }));
            }}
            style={{ padding: '8px 18px', background: '#1e40af', color: '#fff', border: 'none', cursor: 'pointer', fontWeight: 600 }}
          >
            Start Another Part A
          </button>
        </div>
      )}
    </div>
  );
};

export default GstPartAForm;