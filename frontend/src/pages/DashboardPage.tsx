import { useEffect, useState } from 'react';
import { Users, TrendingUp, UserCheck, UserX, Globe, Instagram, UsersRound } from 'lucide-react';
import { leadsService } from '../services/leadsService';
import { LeadStats } from '../types';
import { useAuthStore } from '../store/authStore';
import { Spinner } from '../components/ui/Spinner';
import { Link } from 'react-router-dom';

const statusColors: Record<string, string> = {
  New: 'bg-blue-500',
  Contacted: 'bg-amber-500',
  Qualified: 'bg-emerald-500',
  Lost: 'bg-red-500',
};

const sourceIcons: Record<string, React.ReactNode> = {
  Website: <Globe size={16} />,
  Instagram: <Instagram size={16} />,
  Referral: <UsersRound size={16} />,
};

export const DashboardPage = () => {
  const { user } = useAuthStore();
  const [stats, setStats] = useState<LeadStats | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const res = await leadsService.getStats();
        if (res.success && res.data) setStats(res.data);
      } catch {
        // silently fail
      } finally {
        setIsLoading(false);
      }
    };
    void fetchStats();
  }, []);

  const getStatusCount = (status: string) =>
    stats?.statusStats.find((s) => s._id === status)?.count || 0;

  const statCards = [
    {
      label: 'Total Leads',
      value: stats?.total || 0,
      icon: <Users size={20} />,
      color: 'text-brand-600 bg-brand-50 dark:bg-brand-900/30 dark:text-brand-400',
    },
    {
      label: 'Qualified',
      value: getStatusCount('Qualified'),
      icon: <UserCheck size={20} />,
      color: 'text-emerald-600 bg-emerald-50 dark:bg-emerald-900/30 dark:text-emerald-400',
    },
    {
      label: 'Contacted',
      value: getStatusCount('Contacted'),
      icon: <TrendingUp size={20} />,
      color: 'text-amber-600 bg-amber-50 dark:bg-amber-900/30 dark:text-amber-400',
    },
    {
      label: 'Lost',
      value: getStatusCount('Lost'),
      icon: <UserX size={20} />,
      color: 'text-red-600 bg-red-50 dark:bg-red-900/30 dark:text-red-400',
    },
  ];

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Spinner size="lg" className="text-brand-600" />
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
          Good day, {user?.name?.split(' ')[0]} 👋
        </h1>
        <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">
          Here&apos;s an overview of your leads pipeline
        </p>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {statCards.map((card) => (
          <div key={card.label} className="card p-5">
            <div className="flex items-center justify-between mb-3">
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                {card.label}
              </p>
              <div className={`p-2 rounded-lg ${card.color}`}>{card.icon}</div>
            </div>
            <p className="text-3xl font-bold text-slate-900 dark:text-white">{card.value}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Status distribution */}
        <div className="card p-5">
          <h2 className="font-semibold text-slate-800 dark:text-slate-200 mb-4 text-sm">
            Status Distribution
          </h2>
          {stats?.total === 0 ? (
            <p className="text-sm text-slate-400 text-center py-4">No data yet</p>
          ) : (
            <div className="space-y-3">
              {(['New', 'Contacted', 'Qualified', 'Lost'] as const).map((status) => {
                const count = getStatusCount(status);
                const pct = stats?.total ? Math.round((count / stats.total) * 100) : 0;
                return (
                  <div key={status}>
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-xs font-medium text-slate-600 dark:text-slate-400">{status}</span>
                      <span className="text-xs text-slate-500 dark:text-slate-500">{count} ({pct}%)</span>
                    </div>
                    <div className="h-2 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full ${statusColors[status]} transition-all duration-500`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Source distribution */}
        <div className="card p-5">
          <h2 className="font-semibold text-slate-800 dark:text-slate-200 mb-4 text-sm">
            Lead Sources
          </h2>
          {stats?.sourceStats.length === 0 ? (
            <p className="text-sm text-slate-400 text-center py-4">No data yet</p>
          ) : (
            <div className="space-y-3">
              {stats?.sourceStats.map((item) => {
                const pct = stats.total ? Math.round((item.count / stats.total) * 100) : 0;
                return (
                  <div key={item._id} className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-500 dark:text-slate-400 flex-shrink-0">
                      {sourceIcons[item._id] || <Globe size={16} />}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-xs font-medium text-slate-600 dark:text-slate-400">{item._id}</span>
                        <span className="text-xs text-slate-500">{item.count} ({pct}%)</span>
                      </div>
                      <div className="h-1.5 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-brand-500 rounded-full transition-all duration-500"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Quick action */}
      <div className="card p-5 bg-gradient-to-r from-brand-600 to-brand-700 border-0">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="font-semibold text-white">Ready to add new leads?</h3>
            <p className="text-brand-100 text-sm mt-0.5">Start growing your pipeline today.</p>
          </div>
          <Link to="/leads" className="px-4 py-2 bg-white text-brand-700 rounded-lg text-sm font-semibold hover:bg-brand-50 transition-colors flex-shrink-0">
            Go to Leads →
          </Link>
        </div>
      </div>
    </div>
  );
};
