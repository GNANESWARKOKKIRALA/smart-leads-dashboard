import { Lead } from '../../types';
import { Modal } from '../ui/Modal';
import { StatusBadge } from '../ui/StatusBadge';
import { SourceBadge } from '../ui/SourceBadge';
import { Calendar, Mail, User, FileText } from 'lucide-react';

interface LeadDetailModalProps {
  lead: Lead | null;
  isOpen: boolean;
  onClose: () => void;
  onEdit: (lead: Lead) => void;
}

export const LeadDetailModal = ({ lead, isOpen, onClose, onEdit }: LeadDetailModalProps) => {
  if (!lead) return null;

  const createdByName =
    typeof lead.createdBy === 'object' ? lead.createdBy.name : 'Unknown';

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Lead Details" size="md">
      <div className="space-y-4">
        {/* Header */}
        <div className="flex items-start gap-4">
          <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-brand-400 to-brand-600 flex items-center justify-center text-white font-bold text-lg flex-shrink-0">
            {lead.name.charAt(0).toUpperCase()}
          </div>
          <div className="flex-1 min-w-0">
            <h3 className="font-semibold text-slate-900 dark:text-white text-lg leading-tight">
              {lead.name}
            </h3>
            <p className="text-sm text-slate-500 dark:text-slate-400">{lead.email}</p>
            <div className="flex items-center gap-2 mt-2">
              <StatusBadge status={lead.status} />
              <SourceBadge source={lead.source} />
            </div>
          </div>
        </div>

        <div className="border-t border-slate-100 dark:border-slate-800 pt-4 space-y-3">
          <div className="flex items-center gap-3 text-sm">
            <Mail size={15} className="text-slate-400 flex-shrink-0" />
            <span className="text-slate-600 dark:text-slate-300">{lead.email}</span>
          </div>
          <div className="flex items-center gap-3 text-sm">
            <User size={15} className="text-slate-400 flex-shrink-0" />
            <span className="text-slate-600 dark:text-slate-300">Added by {createdByName}</span>
          </div>
          <div className="flex items-center gap-3 text-sm">
            <Calendar size={15} className="text-slate-400 flex-shrink-0" />
            <span className="text-slate-600 dark:text-slate-300">
              {new Date(lead.createdAt).toLocaleDateString('en-IN', {
                day: '2-digit',
                month: 'long',
                year: 'numeric',
              })}
            </span>
          </div>
          {lead.notes && (
            <div className="flex items-start gap-3 text-sm">
              <FileText size={15} className="text-slate-400 flex-shrink-0 mt-0.5" />
              <span className="text-slate-600 dark:text-slate-300">{lead.notes}</span>
            </div>
          )}
        </div>

        <div className="flex gap-3 pt-2">
          <button onClick={onClose} className="btn-secondary flex-1 justify-center">
            Close
          </button>
          <button onClick={() => { onEdit(lead); onClose(); }} className="btn-primary flex-1 justify-center">
            Edit Lead
          </button>
        </div>
      </div>
    </Modal>
  );
};
