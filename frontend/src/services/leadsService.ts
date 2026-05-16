import api from './api';
import { ApiResponse, Lead, LeadFormData, LeadFilters, LeadStats } from '../types';

export const leadsService = {
  getLeads: async (filters: LeadFilters, page: number, limit = 10) => {
    const params = new URLSearchParams();
    params.append('page', String(page));
    params.append('limit', String(limit));
    if (filters.search) params.append('search', filters.search);
    if (filters.status) params.append('status', filters.status);
    if (filters.source) params.append('source', filters.source);
    if (filters.sort) params.append('sort', filters.sort);

    const { data } = await api.get<ApiResponse<{ leads: Lead[] }>>(`/leads?${params.toString()}`);
    return data;
  },

  getLead: async (id: string) => {
    const { data } = await api.get<ApiResponse<{ lead: Lead }>>(`/leads/${id}`);
    return data;
  },

  createLead: async (leadData: LeadFormData) => {
    const { data } = await api.post<ApiResponse<{ lead: Lead }>>('/leads', leadData);
    return data;
  },

  updateLead: async (id: string, leadData: Partial<LeadFormData>) => {
    const { data } = await api.put<ApiResponse<{ lead: Lead }>>(`/leads/${id}`, leadData);
    return data;
  },

  deleteLead: async (id: string) => {
    const { data } = await api.delete<ApiResponse>(`/leads/${id}`);
    return data;
  },

  exportCSV: async () => {
    const response = await api.get('/leads/export', { responseType: 'blob' });
    const url = window.URL.createObjectURL(new Blob([response.data as BlobPart]));
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `leads-${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.URL.revokeObjectURL(url);
  },

  getStats: async () => {
    const { data } = await api.get<ApiResponse<LeadStats>>('/leads/stats');
    return data;
  },
};
