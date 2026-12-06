import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, CheckCircle2, Clock, ShieldCheck, UploadCloud } from 'lucide-react';
import { Button, Card, ProgressBar } from '../../../components/ui';
import {
  wizardSteps,
  DEFAULT_FIELD_VALUES,
  BusinessForm,
  PersonForm,
  ContactForm,
  AddressForm,
  BankForm,
  ActivityForm,
  EnterpriseForm,
  DeclarationsForm,
} from '../../applications/pages/RequirementsWizard';
import {
  publicRequirementsApi,
  PublicLinkError,
  type PublicRequirementsData,
} from '../../../services/api/public-requirements.service';

const STEP_FORMS = [
  BusinessForm, PersonForm, ContactForm, AddressForm, BankForm, ActivityForm, EnterpriseForm, DeclarationsForm,
];
const REVIEW_STEP = STEP_FORMS.length; // last step = review & submit

/** The public layout scrolls inside #public-scroll (the window itself never scrolls). */
function scrollToTop() {
  document.getElementById('public-scroll')?.scrollTo({ top: 0, behavior: 'smooth' });
}

function fmt(d: string | null | undefined): string {
  return d ? new Date(d).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' }) : '';
}

/** Client fills the requirement form from a shared link (no login). */
export function PublicRequirements() {
  const { token = '' } = useParams();
  const [data, setData] = useState<PublicRequirementsData | null>(null);
  const [values, setValues] = useState<Record<string, any>>({});
  const [step, setStep] = useState(0);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [fatal, setFatal] = useState<string | null>(null);
  const [notice, setNotice] = useState<{ ok: boolean; text: string } | null>(null);
  const [justSubmitted, setJustSubmitted] = useState(false);

  const apply = (d: PublicRequirementsData) => {
    setData(d);
    setValues({ ...DEFAULT_FIELD_VALUES, ...(d.values || {}) });
  };

  useEffect(() => {
    let alive = true;
    publicRequirementsApi
      .get(token)
      .then((d) => { if (alive) apply(d); })
      .catch((e) => {
        if (alive) setFatal(e instanceof PublicLinkError ? e.message : 'Could not load the form. Please check your internet connection and reload.');
      })
      .finally(() => { if (alive) setLoading(false); });
    return () => { alive = false; };
  }, [token]);

  const save = useCallback(async (): Promise<boolean> => {
    setBusy(true);
    setNotice(null);
    try {
      apply(await publicRequirementsApi.save(token, { ...DEFAULT_FIELD_VALUES, ...values }));
      setNotice({ ok: true, text: 'Saved.' });
      setTimeout(() => setNotice(null), 2500);
      return true;
    } catch (e) {
      if (e instanceof PublicLinkError && e.status === 404) setFatal(e.message);
      else setNotice({ ok: false, text: e instanceof Error ? e.message : 'Save failed. Please try again.' });
      return false;
    } finally {
      setBusy(false);
    }
  }, [token, values]);

  const goTo = async (next: number) => {
    if (await save()) {
      setStep(next);
      scrollToTop();
    }
  };

  const submit = async () => {
    if (!(await save())) return;
    setBusy(true);
    try {
      const res = await publicRequirementsApi.submit(token);
      setData((d) => (d ? { ...d, submitted_at: res.submitted_at, submit_count: res.submit_count } : d));
      setJustSubmitted(true);
      scrollToTop();
    } catch (e) {
      setNotice({ ok: false, text: e instanceof Error ? e.message : 'Submit failed. Please try again.' });
    } finally {
      setBusy(false);
    }
  };

  if (loading) {
    return <Card><div style={{ padding: 32, textAlign: 'center', color: 'var(--text-secondary)' }}>Loading your form…</div></Card>;
  }

  if (fatal || !data) {
    return (
      <Card>
        <div style={{ padding: 32, textAlign: 'center' }}>
          <Clock size={32} style={{ color: 'var(--text-muted)', marginBottom: 12 }} />
          <h2 style={{ fontSize: 18, marginBottom: 8 }}>Link not available</h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: 14 }}>{fatal || 'This link is invalid or has expired.'}</p>
        </div>
      </Card>
    );
  }

  if (justSubmitted) {
    return (
      <Card>
        <div style={{ padding: 32, textAlign: 'center' }}>
          <CheckCircle2 size={40} style={{ color: 'var(--success)', marginBottom: 12 }} />
          <h2 style={{ fontSize: 20, marginBottom: 8 }}>Thank you — details submitted</h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: 14, marginBottom: 20 }}>
            Our team will review your information for application {data.application_number}.
            If you need to change anything, you can reopen this link until {fmt(data.expires_at)}.
          </p>
          <Button variant="secondary" onClick={() => { setJustSubmitted(false); setStep(0); }}>
            Edit my details again
          </Button>
        </div>
      </Card>
    );
  }

  const pct = data.completeness?.percentage ?? 0;
  const StepForm = step < REVIEW_STEP ? STEP_FORMS[step] : null;
  const stepMeta = wizardSteps[step];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <Card>
        <div style={{ padding: 16, display: 'flex', flexDirection: 'column', gap: 8 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8 }}>
            <strong style={{ fontSize: 16 }}>Udyam registration details</strong>
            <span style={{ fontSize: 12, color: 'var(--text-secondary)' }}>Ref: {data.application_number}</span>
          </div>
          <div style={{ fontSize: 12, color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: 6 }}>
            <ShieldCheck size={14} /> Your Aadhaar, PAN and bank details are encrypted. Saved numbers are shown partly hidden.
          </div>
          <Link to={`/public/requirements/${encodeURIComponent(token ?? '')}/documents`}
            style={{ fontSize: 13, display: 'inline-flex', alignItems: 'center', gap: 6, color: 'var(--orange-deep)', fontWeight: 500 }}>
            <UploadCloud size={14} /> Upload your documents (Aadhaar, PAN, bank proof, GST…) to save typing
          </Link>
          {data.submitted_at && (
            <div style={{ fontSize: 12, padding: '8px 10px', borderRadius: 6, background: 'var(--success-bg)', color: 'var(--success)' }}>
              You submitted on {fmt(data.submitted_at)}. You can still edit and submit again until {fmt(data.expires_at)}.
            </div>
          )}
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div style={{ flex: 1 }}><ProgressBar value={pct} /></div>
            <span style={{ fontSize: 12, color: 'var(--text-secondary)' }}>{pct}% complete</span>
          </div>
          <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
            Step {step + 1} of {REVIEW_STEP + 1}: <strong>{stepMeta?.label}</strong>
          </div>
        </div>
      </Card>

      {notice && (
        <div style={{ fontSize: 13, padding: '8px 12px', borderRadius: 6, background: notice.ok ? 'var(--success-bg)' : 'var(--error-bg)', color: notice.ok ? 'var(--success)' : 'var(--error)' }}>
          {notice.text}
        </div>
      )}

      {StepForm ? (
        <StepForm values={values} onChange={(k: string, v: any) => setValues((prev) => ({ ...prev, [k]: v }))} />
      ) : (
        <Card>
          <div style={{ padding: 20 }}>
            <h3 style={{ fontSize: 16, marginBottom: 8 }}>Review & submit</h3>
            <p style={{ fontSize: 14, color: 'var(--text-secondary)', marginBottom: 12 }}>
              {data.completeness.completed_mandatory} of {data.completeness.total_mandatory} required details are filled.
              {data.completeness.is_complete
                ? ' Everything required is filled in.'
                : ' You can submit now and our team will contact you for anything missing, or go back and complete the remaining fields.'}
            </p>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
              {wizardSteps.slice(0, REVIEW_STEP).map((s, i) => (
                <Button key={s.id} variant="secondary" size="sm" onClick={() => setStep(i)}>{s.label}</Button>
              ))}
            </div>
          </div>
        </Card>
      )}

      <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8, flexWrap: 'wrap' }}>
        <Button variant="secondary" disabled={step === 0 || busy} onClick={() => goTo(step - 1)}>
          <ArrowLeft size={14} /> Back
        </Button>
        <div style={{ display: 'flex', gap: 8 }}>
          <Button variant="secondary" disabled={busy} onClick={() => save()}>Save draft</Button>
          {step < REVIEW_STEP ? (
            <Button disabled={busy} onClick={() => goTo(step + 1)}>
              Save & continue <ArrowRight size={14} />
            </Button>
          ) : (
            <Button disabled={busy} onClick={submit}>
              <CheckCircle2 size={14} /> Submit details
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
