import React from 'react';
import { Link } from 'react-router-dom';

export interface BrandLogoProps {
  variant?: 'horizontal' | 'square' | 'combined' | 'badge';
  height?: number;
  width?: number;
  to?: string;
  className?: string;
  style?: React.CSSProperties;
  showSubtitle?: boolean;
}

export const LOGO_SQUARE = '/logo-square.jpg';
export const LOGO_HORIZONTAL = '/logo-horizontal.jpg';

export function BrandLogo({
  variant = 'horizontal',
  height = 36,
  width,
  to,
  className = '',
  style,
  showSubtitle = false,
}: BrandLogoProps) {
  let content: React.ReactNode;

  if (variant === 'square') {
    const dim = width || height;
    content = (
      <div
        className={`brand-logo-square ${className}`}
        style={{
          width: dim,
          height: dim,
          borderRadius: 8,
          overflow: 'hidden',
          backgroundColor: '#000000',
          display: 'inline-flex',
          alignItems: 'center',
          justifyContent: 'center',
          border: '1px solid rgba(0, 0, 0, 0.85)',
          boxShadow: '0 1px 3px rgba(0,0,0,0.18)',
          flexShrink: 0,
          ...style,
        }}
      >
        <img
          src={LOGO_SQUARE}
          alt="TAXLA Crest by AINCURU"
          style={{
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            display: 'block',
          }}
        />
      </div>
    );
  } else if (variant === 'combined') {
    // Both Square Crest + Horizontal Wordmark
    content = (
      <div
        className={`brand-logo-combined ${className}`}
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: 10,
          ...style,
        }}
      >
        <div
          style={{
            width: height,
            height: height,
            borderRadius: 8,
            overflow: 'hidden',
            backgroundColor: '#000000',
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            border: '1px solid rgba(0, 0, 0, 0.85)',
            boxShadow: '0 1px 3px rgba(0,0,0,0.18)',
            flexShrink: 0,
          }}
        >
          <img
            src={LOGO_SQUARE}
            alt="TAXLA Crest"
            style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
          />
        </div>
        <div
          style={{
            height,
            backgroundColor: '#000000',
            borderRadius: 8,
            padding: '2px 10px',
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            border: '1px solid rgba(0, 0, 0, 0.85)',
            boxShadow: '0 1px 3px rgba(0,0,0,0.18)',
          }}
        >
          <img
            src={LOGO_HORIZONTAL}
            alt="TAXLA by AINCURU"
            style={{
              height: height - 6,
              width: 'auto',
              objectFit: 'contain',
              display: 'block',
            }}
          />
        </div>
      </div>
    );
  } else {
    // Standard horizontal logo
    content = (
      <div
        className={`brand-logo-horizontal ${className}`}
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          backgroundColor: '#040404',
          borderRadius: 8,
          padding: '3px 12px',
          border: '1px solid rgba(0, 0, 0, 0.9)',
          boxShadow: '0 1px 3px rgba(0,0,0,0.18)',
          height,
          flexShrink: 0,
          ...style,
        }}
      >
        <img
          src={LOGO_HORIZONTAL}
          alt="TAXLA by AINCURU"
          style={{
            height: height - 6,
            width: 'auto',
            objectFit: 'contain',
            display: 'block',
          }}
        />
        {showSubtitle && (
          <span
            style={{
              marginLeft: 8,
              paddingLeft: 8,
              borderLeft: '1px solid rgba(255, 255, 255, 0.25)',
              fontSize: 10,
              color: '#d1d5db',
              textTransform: 'uppercase',
              letterSpacing: 0.8,
              fontWeight: 500,
            }}
          >
            Statutory Ops
          </span>
        )}
      </div>
    );
  }

  if (to) {
    return (
      <Link to={to} style={{ textDecoration: 'none', display: 'inline-flex', alignItems: 'center' }}>
        {content}
      </Link>
    );
  }

  return <>{content}</>;
}

export function TaxlaBotAvatar({ size = 28, style }: { size?: number; style?: React.CSSProperties }) {
  return (
    <div
      style={{
        width: size,
        height: size,
        borderRadius: '50%',
        overflow: 'hidden',
        backgroundColor: '#000000',
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        border: '1.5px solid #F77E0D',
        boxShadow: '0 1px 3px rgba(0,0,0,0.2)',
        flexShrink: 0,
        ...style,
      }}
      title="TAXLA Automated Bot (AINCURU)"
    >
      <img
        src={LOGO_SQUARE}
        alt="TAXLA Bot"
        style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
      />
    </div>
  );
}

export function AincuruSealBadge({ size = 32 }: { size?: number }) {
  return (
    <div
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 8,
        padding: '3px 8px',
        background: '#FAF8F5',
        border: '1px solid var(--border)',
        borderRadius: 6,
      }}
    >
      <div
        style={{
          width: size,
          height: size,
          borderRadius: 6,
          overflow: 'hidden',
          backgroundColor: '#000000',
          display: 'inline-flex',
          alignItems: 'center',
          justifyContent: 'center',
          flexShrink: 0,
        }}
      >
        <img
          src={LOGO_SQUARE}
          alt="AINCURU Seal"
          style={{ width: '100%', height: '100%', objectFit: 'cover' }}
        />
      </div>
      <div style={{ lineHeight: 1.15 }}>
        <div style={{ fontSize: 11, fontWeight: 600, color: 'var(--text-primary)' }}>AINCURU LLP</div>
        <div style={{ fontSize: 9, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: 0.5 }}>
          Verified Statutory Seal
        </div>
      </div>
    </div>
  );
}

