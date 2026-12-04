import { Fragment, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuery, useQueries } from '@tanstack/react-query';
import { ChevronDown, ChevronRight, Download, Pencil, Search, ExternalLink, AlertCircle, Layers, CheckCircle2 } from 'lucide-react';
import { PageHeader, Button } from '@/components';
import { applicationsApi, type BackendApplication } from '@/services/api/applications.service';
import { requirementsApi } from '@/services/api/requirements.service';
import { SECTIONS, ALL_FIELDS, REQUIRED, type FieldDef } from '../constants/udyamFields';

/**
 * MSME / Udyam → Application Data
 * One table with the form data of every MSME application. Click a row to see every field;
 * "Edit" opens the application form at the right section. Sensitive values stay masked.
 */

const isEmpty = (v: any) =>
  v == null || (typeof v === 'string' && (v.trim() === '' || v === 'N/A')) || (Array.isArray(v) && v.length === 0);

const show = (f: FieldDef, v: any): string => {
  if (isEmpty(v)) return '';
  if (f.format) return f.format(v);
  if (typeof v === 'object') return Array.isArray(v) ? `${v.length} item(s)` : JSON.stringify(v);
  return String(v);
};

const isUdyam = (a: BackendApplication) => /udyam|msme/i.test(`${a.service_code ?? ''} ${a.service_name ?? ''}`);

type Row = {
  app: BackendApplication;
  values: Record<string, any> | null;
  loading: boolean;
  error: boolean;
  filled: number;
  missing: FieldDef[];
};

export function MsmeApplicationData() {
  const navigate = useNavigate();
  const [q, setQ] = useState('');
  const [show_, setShow] = useState<'all' | 'incomplete' | 'complete'>('all');
  const [open, setOpen] = useState<Record<number, boolean>>({});

  const appsQuery = useQuery({ queryKey: ['applications', 'all'], queryFn: () => applicationsApi.getApplications() });
  const apps = useMemo(
    () => (appsQuery.data ?? []).filter(isUdyam).sort((a, b) => new Date(b.created_at ?? 0).getTime() - new Date(a.created_at ?? 0).getTime()),
    [appsQuery.data],
  );

  // Form data of each application (sensitive values come back masked).
  const reqQueries = useQueries({
    queries: apps.map(a => ({
      queryKey: ['requirements', a.id, 'masked'],
      queryFn: () => requirementsApi.getRequirements(a.id),
      staleTime: 30_000,
    })),
  });

  const rows: Row[] = apps.map((app, i) => {
    const rq = reqQueries[i];
    const values = rq?.data?.values ?? null;
    const missing = values ? REQUIRED.filter(f => isEmpty(values[f.key])) : [];
    return {
      app, values, loading: !!rq?.isLoading, error: !!rq?.isError,
      filled: values ? REQUIRED.length - missing.length : 0, missing,
    };
  });

  const term = q.trim().toLowerCase();
  const visible = rows.filter(r => {
    if (show_ === 'incomplete' && (!r.values || r.missing.length === 0)) return false;
    if (show_ === 'complete' && (!r.values || r.missing.length > 0)) return false;
    if (!term) return true;
    const hay = [
      r.app.application_number, r.app.customer_name, r.app.customer_business, r.app.customer_phone,
      ...(r.values ? ['business_name', 'pan', 'mobile', 'email', 'applicant_name', 'gstin_number'].map(k => r.values![k]) : []),
    ];
    return hay.some(v => typeof v === 'string' && v.toLowerCase().includes(term));
  });

  const counts = {
    all: rows.length,
    incomplete: rows.filter(r => r.values && r.missing.length > 0).length,
    complete: rows.filter(r => r.values && r.missing.length === 0).length,
  };

  const exportCsv = () => {
    const header = ['Application no.', 'Stage', ...ALL_FIELDS.map(f => f.label)];
    const lines = visible.map(r => [
      r.app.application_number, r.app.stage,
      ...ALL_FIELDS.map(f => show(f, r.values?.[f.key])),
    ]);
    const csv = [header, ...lines]
      .map(cols => cols.map(c => `"${String(c ?? '').replace(/"/g, '""')}"`).join(','))
      .join('\r\n');
    const url = URL.createObjectURL(new Blob(['﻿' + csv], { type: 'text/csv;charset=utf-8' }));
    const a = document.createElement('a');
    a.href = url;
    a.download = `msme-application-data-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const editAt = (id: number, step: number) => navigate(`/applications/${id}/requirements?step=${step}`);

  return (
    <div>
      <PageHeader
        back="/services/udyam"
        title="MSME Application Data"
        subtitle="The form data of every MSME application in one table. Click a row to see all fields."
        actions={
          <Button variant="secondary" icon={<Download size={16} />} onClick={exportCsv} disabled={visible.length === 0}>
            Export CSV
          </Button>
        }
      />

      {/* Filter cards */}
      <div className="msd-cards">
        {([
          { k: 'all', title: 'Total applications', explain: 'All MSME applications', icon: <Layers size={18} /> },
          { k: 'incomplete', title: 'Missing data', explain: 'Required fields still empty', icon: <AlertCircle size={18} /> },
          { k: 'complete', title: 'Complete', explain: 'All required fields filled', icon: <CheckCircle2 size={18} /> },
        ] as const).map(c => (
          <button
            key={c.k}
            type="button"
            className={`udy-flow-step msd-card tone-${c.k} ${show_ === c.k ? 'is-selected' : ''} ${counts[c.k] > 0 ? 'has-items' : ''}`}
            onClick={() => setShow(c.k)}
          >
            <span className="udy-flow-top">
              <span className="udy-flow-icon">{c.icon}</span>
              <span className="udy-flow-count">{appsQuery.isLoading ? '…' : counts[c.k]}</span>
            </span>
            <span className="udy-flow-title">{c.title}</span>
            <span className="udy-flow-explain">{c.explain}</span>
          </button>
        ))}
      </div>

      <section className="ws-section">
        <header className="ws-section-head" style={{ alignItems: 'center', flexWrap: 'wrap' }}>
          <h3 className="ws-section-title">
            {show_ === 'all' ? 'All applications' : show_ === 'incomplete' ? 'Applications with missing data' : 'Complete applications'}
          </h3>
          <div className="udy-search">
            <Search size={14} />
            <input placeholder="Search name, PAN, mobile, email…" value={q} onChange={e => setQ(e.target.value)} />
          </div>
        </header>

        {appsQuery.isLoading && <div className="ws-section-body text-sm text-muted">Loading…</div>}
        {appsQuery.isError && (
          <div className="ws-section-body" style={{ color: 'var(--error)', fontSize: 13 }}>
            Could not load applications: {(appsQuery.error as Error)?.message}
          </div>
        )}
        {!appsQuery.isLoading && !appsQuery.isError && visible.length === 0 && (
          <div className="ws-section-body text-sm text-muted" style={{ textAlign: 'center', padding: 40 }}>
            {rows.length === 0 ? 'No MSME applications yet.' : 'Nothing matches.'}
          </div>
        )}

        {visible.length > 0 && (
          <div style={{ overflowX: 'auto' }}>
            <table className="udy-table msd-table">
              <thead>
                <tr>
                  <th style={{ width: 28 }} />
                  <th>Enterprise / applicant</th>
                  <th>Application no.</th>
                  <th>PAN</th>
                  <th>Mobile</th>
                  <th>Email</th>
                  <th>Activity</th>
                  <th>Data filled</th>
                  <th style={{ width: 90 }} />
                </tr>
              </thead>
              <tbody>
                {visible.map(r => {
                  const v = r.values ?? {};
                  const isOpen = !!open[r.app.id];
                  const pct = REQUIRED.length ? Math.round((r.filled / REQUIRED.length) * 100) : 0;
                  const cell = (key: string) => {
                    const f = ALL_FIELDS.find(x => x.key === key)!;
                    const text = show(f, v[key]);
                    return text ? text : <span className="msd-missing">—</span>;
                  };
                  return (
                    <Fragment key={r.app.id}>
                      <tr onClick={() => setOpen(o => ({ ...o, [r.app.id]: !isOpen }))} className={isOpen ? 'is-open' : ''}>
                        <td style={{ color: 'var(--text-muted)' }}>{isOpen ? <ChevronDown size={16} /> : <ChevronRight size={16} />}</td>
                        <td>
                          <div className="udy-cell-main">{v.business_name || r.app.customer_business || r.app.customer_name || '—'}</div>
                          <div className="udy-cell-sub">{v.applicant_name || r.app.customer_name || ''}</div>
                        </td>
                        <td className="udy-cell-mono">{r.app.application_number}</td>
                        {r.loading ? (
                          <td colSpan={5} className="text-sm text-muted">Loading data…</td>
                        ) : r.error ? (
                          <td colSpan={5} style={{ color: 'var(--error)', fontSize: 13 }}>Could not load data</td>
                        ) : (
                          <>
                            <td className="udy-cell-mono">{cell('pan')}</td>
                            <td style={{ fontSize: 13 }}>{cell('mobile')}</td>
                            <td style={{ fontSize: 13, maxWidth: 200, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{cell('email')}</td>
                            <td style={{ fontSize: 13 }}>{cell('business_activity')}</td>
                            <td>
                              <div className="msd-fill">
                                <span className="msd-fill-bar"><span style={{ width: `${pct}%`, background: pct === 100 ? 'var(--success)' : 'var(--orange)' }} /></span>
                                <span className={`msd-fill-text ${pct === 100 ? 'is-ok' : ''}`}>
                                  {pct === 100 ? 'Complete' : `${r.missing.length} missing`}
                                </span>
                              </div>
                            </td>
                          </>
                        )}
                        <td style={{ textAlign: 'right' }}>
                          <Button
                            variant="secondary"
                            size="sm"
                            icon={<Pencil size={13} />}
                            onClick={e => { e?.stopPropagation(); editAt(r.app.id, r.missing.length ? (SECTIONS.find(s => s.fields.includes(r.missing[0]))?.step ?? 0) : 0); }}
                          >
                            Edit
                          </Button>
                        </td>
                      </tr>

                      {isOpen && r.values && (
                        <tr className="msd-detail-row">
                          <td colSpan={9}>
                            <div className="msd-detail">
                              {SECTIONS.map(s => {
                                const sectionMissing = s.fields.filter(f => f.required && isEmpty(v[f.key])).length;
                                return (
                                  <div key={s.title} className="msd-section">
                                    <div className="msd-section-head">
                                      <span>{s.title}</span>
                                      {sectionMissing > 0 && (
                                        <span className="msd-section-missing"><AlertCircle size={12} /> {sectionMissing} missing</span>
                                      )}
                                      <button type="button" className="udy-link" onClick={() => editAt(r.app.id, s.step)}>Edit</button>
                                    </div>
                                    <dl>
                                      {s.fields.map(f => {
                                        const text = show(f, v[f.key]);
                                        return (
                                          <Fragment key={f.key}>
                                            <dt>{f.label}{f.required && <span style={{ color: 'var(--error)' }}> *</span>}</dt>
                                            <dd className={!text && f.required ? 'is-missing' : ''}>{text || (f.required ? 'Missing' : '—')}</dd>
                                          </Fragment>
                                        );
                                      })}
                                    </dl>
                                  </div>
                                );
                              })}
                            </div>
                            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, marginTop: 12 }}>
                              <Button variant="ghost" size="sm" icon={<ExternalLink size={13} />} onClick={() => navigate(`/applications/${r.app.id}`)}>
                                Open application
                              </Button>
                              <Button variant="primary" size="sm" icon={<Pencil size={13} />} onClick={() => editAt(r.app.id, 0)}>
                                Edit form
                              </Button>
                            </div>
                          </td>
                        </tr>
                      )}
                    </Fragment>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
      <p style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 10 }}>
        Sensitive values such as Aadhaar and bank account may appear masked here. Open the form to see or change them.
      </p>
    </div>
  );
}
