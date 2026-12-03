import { type CSSProperties } from 'react';
import { ENDPOINTS } from '@/services/api/endpoints';
import { useAuthedObjectUrl } from '@/hooks/useAuthedObjectUrl';

interface ArtifactImageProps {
  artifactId?: number | null;
  alt: string;
  style?: CSSProperties;
  onClick?: () => void;
}

/** Renders a stored workflow artifact (screenshot / captcha) fetched with the user's token. */
export function ArtifactImage({ artifactId, alt, style, onClick }: ArtifactImageProps) {
  const { url, error } = useAuthedObjectUrl(artifactId ? ENDPOINTS.WORKFLOWS.ARTIFACT(artifactId) : null);
  if (!artifactId) return null;
  if (error) return <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>Image unavailable ({error})</div>;
  if (!url) return <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>Loading image…</div>;
  return <img src={url} alt={alt} style={{ maxWidth: '100%', borderRadius: 6, ...style }} onClick={onClick} />;
}
