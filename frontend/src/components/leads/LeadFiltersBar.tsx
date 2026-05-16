import { Search, X, SlidersHorizontal } from 'lucide-react';
import { LeadFilters, LeadStatus, LeadSource, SortOrder } from '../../types';

interface LeadFiltersBarProps {
  filters: LeadFilters;
  onChange: (filters: LeadFilters) => void;
  onSearchChange: (search: string) => void;
}

const statuses: LeadStatus[] = ['New', 'Contacted', 'Qualified', 'Lost'];
const sources: LeadSource[] = ['Website', 'Instagram', 'Referral'];

export const LeadFiltersBar = ({ filters, onChange, onSearchChange }: LeadFiltersBarProps) => {
  const hasActiveFilters = filters.status || filters.source || filters.sort !== 'latest';

  const clearFilters = () => {
    onChange({ search: filters.search, status: '', source: '', sort: 'latest' });
  };

  return (
    <div className="flex flex-col sm:flex-row gap-3">
      {/* Search */}
      <div className="relative flex-1">
        <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
        <input
          type="text"
          value={filters.search}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder="Search by name or email..."
          className="input-field pl-9 pr-9"
        />
        {filters.search && (
          <button
            onClick={() => onSearchChange('')}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition-colors"
          >
            <X size={14} />
          </button>
        )}
      </div>

      {/* Filters row */}
      <div className="flex items-center gap-2 flex-wrap">
        <div className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
          <SlidersHorizontal size={14} />
        </div>

        <select
          value={filters.status}
          onChange={(e) => onChange({ ...filters, status: e.target.value as LeadStatus | '' })}
          className="input-field !w-auto !py-2 text-xs"
        >
          <option value="">All Status</option>
          {statuses.map((s) => <option key={s} value={s}>{s}</option>)}
        </select>

        <select
          value={filters.source}
          onChange={(e) => onChange({ ...filters, source: e.target.value as LeadSource | '' })}
          className="input-field !w-auto !py-2 text-xs"
        >
          <option value="">All Sources</option>
          {sources.map((s) => <option key={s} value={s}>{s}</option>)}
        </select>

        <select
          value={filters.sort}
          onChange={(e) => onChange({ ...filters, sort: e.target.value as SortOrder })}
          className="input-field !w-auto !py-2 text-xs"
        >
          <option value="latest">Latest First</option>
          <option value="oldest">Oldest First</option>
        </select>

        {hasActiveFilters && (
          <button
            onClick={clearFilters}
            className="text-xs text-brand-600 dark:text-brand-400 hover:underline font-medium flex items-center gap-1"
          >
            <X size={12} /> Clear
          </button>
        )}
      </div>
    </div>
  );
};
