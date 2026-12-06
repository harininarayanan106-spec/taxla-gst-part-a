import { useState } from 'react';
import { Trash2, AlertTriangle, Save } from 'lucide-react';
import { Modal } from '@/components/feedback/Modal';
import { toast } from '@/components/feedback/Toast';
import { Button } from '@/components';
import { documentIntelService } from '@/services/api/ops.service';
import { docTypeLabel } from '@/services/api/autofill.service';

export interface ManagedDocument {
  id: number;
  original_filename: string;
  classification?: string | null;
}

/** Same names the extraction engine and the server accept. */
export const DOCUMENT_TYPE_OPTIONS = [
  'aadhaar_card', 'pan_card', 'bank_proof', 'gst_certificate', 'itr_acknowledgement',
  'incorporation_document', 'address_proof', 'rent_agreement', 'uam_certificate', 'other',
] as const;

/** Edit a document's file name and document type (server: PATCH /documents/{id}, needs documents.upload). */
export function EditDocumentModal({ doc, onClose, onSaved }: {
  doc: ManagedDocument | null;
  onClose: () => void;
  onSaved: (message: string) => void;
}) {
  if (!doc) return null;
  return <EditForm key={doc.id} doc={doc} onClose={onClose} onSaved={onSaved} />;
}

function EditForm({ doc, onClose, onSaved }: { doc: ManagedDocument; onClose: () => void; onSaved: (m: string) => void }) {
  const [name, setName] = useState(doc.original_filename);
  const [type, setType] = useState(doc.classification ?? '');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  const nameChanged = name.trim() !== doc.original_filename;
  const typeChanged = type !== '' && type !== (doc.classification ?? '');
  const canSave = !busy && name.trim().length > 0 && (nameChanged || typeChanged);

  const save = async () => {
    setBusy(true);
    setErr(null);
    try {
      await documentIntelService.update(doc.id, {
        ...(nameChanged ? { original_filename: name.trim() } : {}),
        ...(typeChanged ? { classification: type } : {}),
      });
      onSaved(typeChanged ? 'Saved. Reading the document again as the new type…' : 'Saved.');
    } catch (e: any) {
      setErr(e?.message || 'Could not save. Please try again.');
    } finally {
      setBusy(false);
    }
  };

  const close = () => { if (!busy) onClose(); };

  return (
    <Modal
      open
      onClose={close}
      title="Edit document"
      width={460}
      footer={
        <>
          <Button variant="ghost" onClick={close} disabled={busy}>Cancel</Button>
          <Button variant="primary" icon={<Save size={14} />} disabled={!canSave} onClick={save}>
            {busy ? 'Saving…' : 'Save'}
          </Button>
        </>
      }
    >
      <div className="udy-del">
        <label className="udy-del-label">
          File name
          <input className="input" value={name} maxLength={200} onChange={e => setName(e.target.value)} aria-label="File name" autoFocus />
        </label>
        <label className="udy-del-label">
          Document type
          <select className="input" value={type} onChange={e => setType(e.target.value)} aria-label="Document type">
            {!doc.classification && <option value="">Not detected yet</option>}
            {DOCUMENT_TYPE_OPTIONS.map(t => <option key={t} value={t}>{docTypeLabel(t)}</option>)}
          </select>
        </label>
        {typeChanged && (
          <div className="udy-del-app" style={{ fontSize: 12 }}>
            The document will be read again as a {docTypeLabel(type)}.
          </div>
        )}
        {err && <div className="udy-del-err" role="alert">{err}</div>}
      </div>
    </Modal>
  );
}

/** "Delete Document?" pop-up (server: DELETE /documents/{id}?application_id=..., needs documents.delete).
 *  Shows only the file name and type - never values read from the document. */
export function DeleteDocumentModal({ doc, applicationId, applicationNumber, onClose, onDeleted }: {
  doc: ManagedDocument | null;
  applicationId: number;
  applicationNumber?: string;
  onClose: () => void;
  onDeleted: (id: number, unverifiedFields: string[]) => void;
}) {
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  if (!doc) return null;

  const close = () => { if (busy) return; setErr(null); onClose(); };
  const confirm = async () => {
    if (busy) return;                                   // no duplicate requests
    setBusy(true);
    setErr(null);
    try {
      const res = await documentIntelService.remove(doc.id, applicationId);
      toast('Document deleted successfully.');
      onDeleted(doc.id, res?.unverified_fields ?? []);
    } catch (e: any) {
      setErr(e?.message || 'Could not delete. Please try again.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <Modal
      open
      onClose={close}
      title="Delete Document?"
      width={460}
      footer={
        <>
          <Button variant="ghost" onClick={close} disabled={busy}>Cancel</Button>
          <Button variant="danger" icon={<Trash2 size={14} />} disabled={busy} onClick={confirm}>
            {busy ? 'Deleting…' : 'Delete Document'}
          </Button>
        </>
      }
    >
      <div className="udy-del">
        <div className="udy-del-app">
          <strong>{doc.original_filename}</strong>
          <span>{docTypeLabel(doc.classification)}{applicationNumber ? ` · ${applicationNumber}` : ''}</span>
        </div>
        <div className="udy-del-warn">
          <AlertTriangle size={16} />
          <span>
            Are you sure you want to delete <strong>{doc.original_filename}</strong> from this application?
            This action cannot be undone. Other documents are not affected. Values already filled into the
            requirement form from this document stay there, but are marked as not verified.
          </span>
        </div>
        {err && <div className="udy-del-err" role="alert">{err}</div>}
      </div>
    </Modal>
  );
}
