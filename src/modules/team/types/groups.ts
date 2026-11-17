export interface GroupMember {
  id: number;
  user_id: number;
  name: string;
  joined_at: string;
  email?: string;
}

export interface AvailableUser {
  id: number;
  name: string;
  email: string;
}

export interface GroupRecord {
  id: number;
  name: string;
  description: string | null;
  created_by: number;
  created_at: string;
  updated_at: string;
  member_count: number;
  members?: GroupMember[];
  tasks?: import('./tasks').TaskRecord[];
}

export interface GroupCreatePayload {
  name: string;
  description: string | null;
  member_ids: number[];
}

export interface GroupUpdatePayload {
  name?: string;
  description?: string | null;
}

export interface GroupMemberAddPayload {
  user_ids: number[];
}
