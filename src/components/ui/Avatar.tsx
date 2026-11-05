import '@/styles/components.css';

export interface AvatarProps {
  initials: string;
  size?: number;
}

export function Avatar({ initials, size = 32 }: AvatarProps) {
  return <span className="avatar" style={{ width: size, height: size, fontSize: size * 0.4 }}>{initials}</span>;
}

