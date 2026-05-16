import { useState, useEffect, useCallback } from 'react';
import { Plus, Download, Users } from 'lucide-react';
import { Lead, LeadFilters, LeadFormData, PaginationMeta } from '../types';
import { leadsService } from '../services/leadsService';
import { LeadTable } from '../components/leads/LeadTable';
import { LeadForm } from '../components/leads/LeadForm';
import { LeadFiltersBar } from '../components/leads/LeadFiltersBar';
import { LeadDetailModal } from '../components/leads/LeadDetailModal';
import { Modal } from '../components/ui/Modal';
import { ConfirmDialog } from '../components/ui/ConfirmDialog';
import { Pagination } from '../components/ui/Pagination';
import { Spinner } from '../components/ui/Spinner';
import { useDebounce } from '../hooks/useDebounce';
import toast from 'react-hot-toast';

const defaultFilters: LeadFilters = { search: '', status: '', source: '', sort: 'latest' };

export const LeadsPage = () => {
  const [leads, setLeads] = useState<Lead[]>([]);
  const [pagination, setPagination] = useState<PaginationMeta>({ total: 0, page: 1, limit: 10, totalPages: 0 });
  const [filters, setFilters] = useState<LeadFilters>(defaultFilters);
  const [searchInput, setSearchInput] = useState('');
  const [page, setPage] = useState(1);
  const [isLoading, setIsLoading] = useState(true);
  const [isExporting, setIsExporting] = useState(false);

  // Modals
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [editingLead, setEditingLead] = useState<Lead | null>(null);
  const [viewingLead, setViewingLead] = useState<Lead | null>(null);
  const [deletingLead, setDeletingLead] = useState<Lead | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const debouncedSearch = useDebounce(searchInput, 400);

  const fetchLeads = useCallback(async () => {
    setIsLoading(true);
    try {
      const activeFilters = { ...filters, search: debouncedSearch };
      const res = await leadsService.getLeads(activeFilters, page);
      if (res.success && res.data) {
        setLeads(res.data.leads);
        if (res.pagination) setPagination(res.pagination);
      }
    } catch {
      toast.error('Failed to fetch leads');
    } finally {
      setIsLoading(false);
    }
  }, [filters, debouncedSearch, page]);

  useEffect(() => {
    void fetchLeads();
  }, [fetchLeads]);

  // Reset to page 1 on filter/search change
  useEffect(() => {
    setPage(1);
  }, [filters, debouncedSearch]);

  const handleCreate = async (data: LeadFormData) => {
    setIsSubmitting(true);
    try {
      await leadsService.createLead(data);
      toast.success('Lead created!');
      setShowCreateModal(false);
      void fetchLeads();
    } catch (err: unknown) {
      const message = (err as { response?: { data?: { message?: string } } })?.response?.data?.message || 'Failed to create lead';
      toast.error(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleUpdate = async (data: LeadFormData) => {
    if (!editingLead) return;
    setIsSubmitting(true);
    try {
      await leadsService.updateLead(editingLead._id, data);
      toast.success('Lead updated!');
      setEditingLead(null);
      void fetchLeads();
    } catch (err: unknown) {
      const message = (err as { response?: { data?: { message?: string } } })?.response?.data?.message || 'Failed to update lead';
      toast.error(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (!deletingLead) return;
    setIsDeleting(true);
    try {
      await leadsService.deleteLead(deletingLead._id);
      toast.success('Lead deleted');
      setDeletingLead(null);
      void fetchLeads();
    } catch {
      toast.error('Failed to delete lead');
    } finally {
      setIsDeleting(false);
    }
  };

  const handleExport = async () => {
    setIsExporting(true);
    try {
      await leadsService.exportCSV();
      toast.success('CSV exported!');
    } catch {
      toast.error('Export failed');
    } finally {
      setIsExporting(false);
    }
  };

  const emptyState = !isLoading && leads.length === 0;

  return (
    <div className="space-y-5 animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Leads</h1>
          <p className="text-slate-500 dark:text-slate-400 text-sm mt-0.5">
            {pagination.total > 0 ? `${pagination.total} total leads` : 'Manage your leads'}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={handleExport}
            disabled={isExporting}
            className="btn-secondary"
          >
            {isExporting ? <Spinner size="sm" /> : <Download size={15} />}
            <span className="hidden sm:inline">Export CSV</span>
          </button>
          <button onClick={() => setShowCreateModal(true)} className="btn-primary">
            <Plus size={16} />
            <span className="hidden sm:inline">Add Lead</span>
          </button>
        </div>
      </div>

      {/* Filters */}
      <LeadFiltersBar
        filters={{ ...filters, search: searchInput }}
        onChange={(f) => setFilters({ ...f, search: filters.search })}
        onSearchChange={setSearchInput}
      />

      {/* Table card */}
      <div className="card overflow-hidden">
        {isLoading ? (
          <div className="flex items-center justify-center py-20">
            <Spinner size="lg" className="text-brand-600" />
          </div>
        ) : emptyState ? (
          <div className="flex flex-col items-center justify-center py-20 text-center px-4">
            <div className="w-16 h-16 rounded-2xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center mb-4">
              <Users size={28} className="text-slate-400" />
            </div>
            <h3 className="font-semibold text-slate-700 dark:text-slate-300 mb-1">No leads found</h3>
            <p className="text-sm text-slate-400 dark:text-slate-500 max-w-xs mb-4">
              {filters.search || filters.status || filters.source
                ? 'Try adjusting your filters or search query.'
                : 'Get started by adding your first lead.'}
            </p>
            {!filters.status && !filters.source && !searchInput && (
              <button onClick={() => setShowCreateModal(true)} className="btn-primary">
                <Plus size={15} /> Add First Lead
              </button>
            )}
          </div>
        ) : (
          <>
            <LeadTable
              leads={leads}
              onEdit={setEditingLead}
              onDelete={setDeletingLead}
              onView={setViewingLead}
            />
            <Pagination
              page={pagination.page}
              totalPages={pagination.totalPages}
              total={pagination.total}
              limit={pagination.limit}
              onPageChange={setPage}
            />
          </>
        )}
      </div>

      {/* Create modal */}
      <Modal
        isOpen={showCreateModal}
        onClose={() => setShowCreateModal(false)}
        title="Add New Lead"
      >
        <LeadForm
          mode="create"
          onSubmit={handleCreate}
          onCancel={() => setShowCreateModal(false)}
          isLoading={isSubmitting}
        />
      </Modal>

      {/* Edit modal */}
      <Modal
        isOpen={!!editingLead}
        onClose={() => setEditingLead(null)}
        title="Edit Lead"
      >
        <LeadForm
          mode="edit"
          initialData={editingLead || undefined}
          onSubmit={handleUpdate}
          onCancel={() => setEditingLead(null)}
          isLoading={isSubmitting}
        />
      </Modal>

      {/* View modal */}
      <LeadDetailModal
        lead={viewingLead}
        isOpen={!!viewingLead}
        onClose={() => setViewingLead(null)}
        onEdit={(lead) => {
          setViewingLead(null);
          setEditingLead(lead);
        }}
      />

      {/* Delete confirm */}
      <ConfirmDialog
        isOpen={!!deletingLead}
        onClose={() => setDeletingLead(null)}
        onConfirm={handleDelete}
        title="Delete Lead"
        message={`Are you sure you want to delete "${deletingLead?.name}"? This action cannot be undone.`}
        isLoading={isDeleting}
      />
    </div>
  );
};
