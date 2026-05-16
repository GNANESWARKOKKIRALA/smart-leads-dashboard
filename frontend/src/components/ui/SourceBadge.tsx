import { LeadSource } from '../../types';
import { Globe, Instagram, Users } from 'lucide-react';

interface SourceBadgeProps {
  source: LeadSource;
}

const sourceConfig: Record<LeadSource, { label: string; icon: React.ReactNode; classes: string }> = {
  Website: {
    label: 'Website',
    icon: <Globe size={12} />,
    classes: 'bg-purple-50 text-purple-700 dark:bg-purple-900/30 dark:text-purple-300',
  },
  Instagram: {
    label: 'Instagram',
    icon: <Instagram size={12} />,
    classes: 'bg-pink-50 text-pink-700 dark:bg-pink-900/30 dark:text-pink-300',
  },
  Referral: {
    label: 'Referral',
    icon: <Users size={12} />,
    classes: 'bg-teal-50 text-teal-700 dark:bg-teal-900/30 dark:text-teal-300',
  },
};

export const SourceBadge = ({ source }: SourceBadgeProps) => {
  const config = sourceConfig[source];
  return (
    <span
      className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium ${config.classes}`}
    >
      {config.icon}
      {config.label}
    </span>
  );
};
