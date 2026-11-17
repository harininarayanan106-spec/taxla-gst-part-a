import { apiClient } from '@/services/api';
import type { Lead, Customer, FollowUp } from '../types/crm.types';
import { leads as mockLeads, customers as mockCustomers } from '@/data/mockData';

export const crmService = {
  async getLeads(): Promise<Lead[]> {
    try {
      return await apiClient<Lead[]>('/crm/leads');
    } catch {
      return mockLeads as unknown as Lead[];
    }
  },

  async getCustomers(): Promise<Customer[]> {
    try {
      return await apiClient<Customer[]>('/crm/customers');
    } catch {
      return mockCustomers as unknown as Customer[];
    }
  },

  async getFollowUps(): Promise<FollowUp[]> {
    try {
      return await apiClient<FollowUp[]>('/crm/follow-ups');
    } catch {
      return mockLeads
        .filter((l) => l.nextFollowUp)
        .map((l, index) => ({
          id: index + 1,
          leadId: Number(l.id),
          leadName: l.name,
          scheduledAt: l.nextFollowUp!,
          notes: `Follow-up regarding ${l.service}`,
          completed: false,
        }));
    }
  },
};