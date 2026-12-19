import {
  ArrowLeftRight,
  Clock,
  Layers,
  LayoutDashboard,
  LineChart,
  Settings,
  Star,
  TrendingUp,
} from 'lucide-react';

export const NAV_ITEMS = [
  { path: '/', label: 'Overview', icon: LayoutDashboard, primary: true },
  { path: '/converter', label: 'Converter', icon: ArrowLeftRight, primary: true },
  { path: '/rates', label: 'Exchange Rates', icon: TrendingUp },
  { path: '/charts', label: 'Historical Charts', short: 'Charts', icon: LineChart, primary: true },
  { path: '/multi', label: 'Multi-Currency', short: 'Multi', icon: Layers, primary: true },
  { path: '/favorites', label: 'Favorites', icon: Star },
  { path: '/history', label: 'Conversion History', short: 'History', icon: Clock },
  { path: '/settings', label: 'Settings', icon: Settings },
];
