import { useEffect } from 'react';
import { X, MousePointerClick, Eye } from 'lucide-react';
import { Card, Button, Badge } from '../../../components/ui';
import { liveViewUrl, openLiveView } from '../../../config/features';
import type { BrowserSessionOut } from '../../../services/api/workflow.service';

interface LiveViewPanelProps {
  /** Manual takeover is active (automation stopped). noVNC itself is always interactive. */
  interactive: boolean;
  /** Automation is currently driving the browser. */
  running: boolean;
  session?: BrowserSessionOut | null;
  onClose?: () => void;
}

/** The filing browser (noVNC), shown inside the page. */
export function LiveViewPanel({ interactive, running, session, onClose }: LiveViewPanelProps) {
  useEffect(() => {
    document.getElementById('pf-live')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, []);

  const idleMin = Math.round((session?.idle_timeout_seconds ?? 1800) / 60);
  const subtitle = interactive
    ? 'Manual Control Active — You can interact directly with the portal.'
    : running
      ? 'Automation Running — you can watch or use the portal; clicking may disturb the robot.'
      : session?.active
        ? 'The portal browser is open.'
        : 'The robot is not filing right now, so the screen may be empty.';

  return (
    <Card pad={false} className="pf-live">
      <div id="pf-live" className="pf-live-head">
        <div>
          <strong>
            <span className={`pf-live-dot ${running || interactive ? 'is-on' : ''}`} /> Live view{' '}
            {interactive
              ? <Badge size="sm" variant="warning"><MousePointerClick size={12} /> Manual control</Badge>
              : <Badge size="sm" variant={running ? 'info' : 'neutral'}><Eye size={12} /> {running ? 'Automation running' : 'Browser'}</Badge>}
          </strong>
          <span>{subtitle}</span>
        </div>
        <div className="pf-live-actions">
          <button type="button" className="pf-live-link" style={{ margin: 0 }} onClick={() => openLiveView(false)}>Open in new window</button>
          {onClose && <Button variant="ghost" size="sm" icon={<X size={14} />} onClick={onClose}>Close</Button>}
        </div>
      </div>
      {interactive && (
        <div style={{ padding: '8px 16px', fontSize: 12, background: 'var(--warning-bg, #fff7ed)', borderBottom: '1px solid var(--border)' }}>
          Automation has stopped. Finish the filing in the portal below. The browser closes automatically after {idleMin} minutes without portal activity.
          {!!session?.recent_dialogs?.length && (
            <div style={{ marginTop: 4 }}>
              <strong>Portal messages (auto-accepted):</strong>{' '}
              {session.recent_dialogs.map((d, i) => <span key={i} style={{ marginRight: 8 }}>“{d.text}”</span>)}
            </div>
          )}
        </div>
      )}
      {running && !interactive && (
        <div style={{ padding: '8px 16px', fontSize: 12, background: 'var(--info-bg, #eff6ff)', borderBottom: '1px solid var(--border)' }}>
          Automation running — you can watch or use the portal; clicking or typing may disturb the robot.
        </div>
      )}
      {/* Always interactive (operators may need to help the robot, as in the earlier build). */}
      <iframe className="pf-live-frame" src={liveViewUrl({ viewOnly: false })} title="Live view of the filing browser" />
    </Card>
  );
}
