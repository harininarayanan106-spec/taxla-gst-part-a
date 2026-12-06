import { useEffect, useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight, Download } from 'lucide-react';
import { Button } from '@/components';
import { Modal } from '@/components/feedback/Modal';
import { useAuthedObjectUrl, downloadAuthed } from '@/hooks/useAuthedObjectUrl';
import { autofillService, pct, type Band, type BBox } from '@/services/api/autofill.service';
import { ENDPOINTS } from '@/services/api/endpoints';
import { labelForField } from '@/modules/msme/constants/udyamFields';
import '@/styles/docextract.css';

export interface ViewerBox {
  key: string;
  label?: string;
  value?: string;
  bbox: BBox | null;
  page: number | null;
  confidence?: number;
  band?: Band;
}

interface Props {
  docId: number | null;
  title: string;
  pages?: number | null;
  boxes: ViewerBox[];
  highlight?: string | null;
  onClose: () => void;
}

/** Rendered document page with the extracted fields drawn as boxes. Hover a field to find it on the page. */
export function DocumentBoxViewer({ docId, title, pages, boxes, highlight, onClose }: Props) {
  const startPage = useMemo(() => boxes.find(b => b.key === highlight)?.page ?? 1, [boxes, highlight]);
  const [page, setPage] = useState(startPage);
  const [active, setActive] = useState<string | null>(highlight ?? null);
  useEffect(() => { setPage(startPage); setActive(highlight ?? null); }, [docId, startPage, highlight]);

  const { url, error } = useAuthedObjectUrl(docId ? autofillService.pageUrl(docId, page) : null);
  if (!docId) return null;
  const total = Math.max(1, pages ?? 1);
  const onPage = boxes.filter(b => b.bbox && (b.page ?? 1) === page);

  return (
    <Modal
      open
      onClose={onClose}
      title={title}
      width={1100}
      footer={
        <>
          <Button variant="ghost" icon={<Download size={14} />}
            onClick={() => downloadAuthed(`${ENDPOINTS.DOCUMENTS.BASE}/${docId}/file`, title)}>
            Download original
          </Button>
          <Button variant="primary" onClick={onClose}>Close</Button>
        </>
      }
    >
      <div className="dx-viewer">
        <div>
          {total > 1 && (
            <div className="dx-pager">
              <Button size="sm" variant="ghost" icon={<ChevronLeft size={14} />} disabled={page <= 1} onClick={() => setPage(p => p - 1)}>Prev</Button>
              <span>Page {page} of {total}</span>
              <Button size="sm" variant="ghost" icon={<ChevronRight size={14} />} disabled={page >= total} onClick={() => setPage(p => p + 1)}>Next</Button>
            </div>
          )}
          {error && <div className="dx-error">Could not show this page: {error}</div>}
          {!error && !url && <div style={{ fontSize: 13, color: 'var(--text-muted)' }}>Loading page…</div>}
          {url && (
            <div className="dx-page">
              <img src={url} alt={`${title}, page ${page}`} />
              <svg viewBox="0 0 1 1" preserveAspectRatio="none" aria-hidden="true">
                {onPage.map(b => {
                  const [x0, y0, x1, y1] = b.bbox as BBox;
                  const pad = 0.004;
                  return (
                    <rect key={b.key} x={x0 - pad} y={y0 - pad} width={x1 - x0 + 2 * pad} height={y1 - y0 + 2 * pad}
                      rx={0.003} className={`dx-box band-${b.band ?? 'high'} ${active === b.key ? 'is-on' : ''}`} />
                  );
                })}
              </svg>
            </div>
          )}
        </div>
        <div className="dx-fields" aria-label="Fields read from this document">
          {boxes.length === 0 && <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>No fields were read from this document.</div>}
          {boxes.map(b => (
            <button key={b.key} type="button" className={`dx-field ${active === b.key ? 'is-on' : ''}`}
              onMouseEnter={() => setActive(b.key)} onFocus={() => setActive(b.key)}
              onClick={() => { if (b.page && b.page !== page) setPage(b.page); setActive(b.key); }}>
              <b>{b.label ?? labelForField(b.key)}{b.confidence != null ? ` · ${pct(b.confidence)}` : ''}{!b.bbox ? ' · no position' : ''}</b>
              {b.value ?? ''}
            </button>
          ))}
        </div>
      </div>
    </Modal>
  );
}
