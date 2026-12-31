import type { DashboardSummary } from '@shared/types';
import {
  AlertTriangle,
  ArrowRight,
  CalendarCheck,
  CheckCircle2,
  ClipboardList,
  Plus,
  ScanSearch,
  ShieldCheck,
  SprayCan,
} from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  Badge,
  Button,
  Card,
  PageHeader,
  RiskBadge,
  SightingStatusBadge,
  Spinner,
  StatCard,
} from '../components/ui';
import { useSettings } from '../hooks/useSettings';
import { useToast } from '../hooks/useToast';
import { api } from '../lib/api';
import { formatCurrency, formatLabel, formatRelativeDate } from '../lib/format';

export function DashboardPage() {
  const [data, setData] = useState<DashboardSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [completingId, setCompletingId] = useState<number | null>(null);
  const { settings } = useSettings();
  const toast = useToast();

  const load = useCallback(async () => {
    try {
      const summary = await api.dashboard.get();
      setData(summary);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to load dashboard');
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    void load();
  }, [load]);

  const handleCompleteTask = async (taskId: number, title: string) => {
    setCompletingId(taskId);
    try {
      await api.prevention.complete(taskId, 'Completed from Overview dashboard');
      toast.success(`Completed "${title}" and rescheduled next due date.`);
      await load();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Could not complete task');
    } finally {
      setCompletingId(null);
    }
  };

  if (loading || !data) {
    return <Spinner label="Analyzing home protection status..." />;
  }

  const scoreTone =
    data.protection_score >= 80
      ? '#1B4332'
      : data.protection_score >= 60
        ? '#D97706'
        : '#DC2626';

  const scoreBg =
    data.protection_score >= 80
      ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
      : data.protection_score >= 60
        ? 'bg-amber-50 text-amber-800 border-amber-200'
        : 'bg-red-50 text-red-800 border-red-200';

  return (
    <div>
      <PageHeader
        title="Home Protection Overview"
        subtitle={`Live status for ${settings?.home_name ?? 'your home'} · updated from SQLite records`}
        actions={
          <>
            <Link to="/identify">
              <Button variant="secondary">
                <ScanSearch className="w-4 h-4" />
                Identify a Pest
              </Button>
            </Link>
            <Link to="/sightings?new=1">
              <Button>
                <Plus className="w-4 h-4" />
                Log Sighting
              </Button>
            </Link>
          </>
        }
      />

      {/* Top KPI Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 mb-6">
        <Card className="p-5 flex items-center gap-4">
          <div
            className="w-16 h-16 rounded-full flex items-center justify-center shrink-0 relative"
            style={{
              background: `conic-gradient(${scoreTone} ${data.protection_score * 3.6}deg, #E8ECE5 0deg)`,
            }}
          >
            <div className="w-12 h-12 rounded-full bg-white flex items-center justify-center font-bold text-lg tabular-nums text-[#17211C]">
              {data.protection_score}
            </div>
          </div>
          <div className="min-w-0">
            <p className="text-xs font-medium uppercase tracking-wide text-[#66736B]">
              Protection Score
            </p>
            <span
              className={`inline-flex mt-1.5 items-center gap-1 rounded-full border px-2 py-0.5 text-xs font-semibold ${scoreBg}`}
            >
              <ShieldCheck className="w-3 h-3" />
              {data.score_label}
            </span>
          </div>
        </Card>

        <StatCard
          label="Open Sightings"
          value={data.open_sightings}
          sub={
            data.critical_sightings > 0
              ? `${data.critical_sightings} high/critical active`
              : 'No critical sightings open'
          }
          icon={<ClipboardList className="w-5 h-5" />}
          tone={data.critical_sightings > 0 ? 'danger' : data.open_sightings > 0 ? 'warn' : 'good'}
        />

        <StatCard
          label="Active Treatments"
          value={data.active_treatments}
          sub={`${formatCurrency(data.total_treatment_spend, settings?.currency)} total logged spend`}
          icon={<SprayCan className="w-5 h-5" />}
          tone="default"
        />

        <StatCard
          label="Prevention Tasks"
          value={data.overdue_tasks > 0 ? `${data.overdue_tasks} overdue` : `${data.due_soon_tasks} due soon`}
          sub={`${data.completed_tasks_30d} completed in last 30 days`}
          icon={<CalendarCheck className="w-5 h-5" />}
          tone={data.overdue_tasks > 0 ? 'warn' : 'good'}
        />
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-6">
        <Card className="p-5 lg:col-span-2">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-base font-semibold text-[#17211C]">Activity Trend (6 Months)</h2>
              <p className="text-xs text-[#66736B]">Sightings logged vs resolved per month</p>
            </div>
            <div className="flex items-center gap-3 text-xs text-[#5B6860]">
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-[#D97706]" />
                Sightings
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-[#2D6A4F]" />
                Resolved
              </span>
            </div>
          </div>
          <div className="h-60 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={data.monthly_trend} margin={{ top: 8, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="sightingFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#D97706" stopOpacity={0.22} />
                    <stop offset="95%" stopColor="#D97706" stopOpacity={0.02} />
                  </linearGradient>
                  <linearGradient id="resolvedFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#2D6A4F" stopOpacity={0.22} />
                    <stop offset="95%" stopColor="#2D6A4F" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#ECEFE9" vertical={false} />
                <XAxis dataKey="month" tick={{ fill: '#5B6860', fontSize: 12 }} axisLine={false} tickLine={false} />
                <YAxis allowDecimals={false} tick={{ fill: '#5B6860', fontSize: 12 }} axisLine={false} tickLine={false} />
                <Tooltip
                  contentStyle={{
                    borderRadius: '12px',
                    border: '1px solid #E4E7E0',
                    boxShadow: '0 4px 12px rgba(0,0,0,0.06)',
                    fontSize: '12px',
                  }}
                />
                <Area type="monotone" dataKey="sightings" stroke="#D97706" strokeWidth={2} fill="url(#sightingFill)" name="Sightings" />
                <Area type="monotone" dataKey="resolved" stroke="#2D6A4F" strokeWidth={2} fill="url(#resolvedFill)" name="Resolved" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card className="p-5">
          <div className="mb-4">
            <h2 className="text-base font-semibold text-[#17211C]">Pest Breakdown</h2>
            <p className="text-xs text-[#66736B]">All recorded sightings by category</p>
          </div>
          {data.category_breakdown.length === 0 ? (
            <p className="text-sm text-[#66736B] py-16 text-center">No sightings recorded yet.</p>
          ) : (
            <div className="h-60 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={data.category_breakdown.map((c) => ({
                    name: formatLabel(c.category),
                    count: c.count,
                  }))}
                  layout="vertical"
                  margin={{ top: 4, right: 16, left: 10, bottom: 0 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#ECEFE9" horizontal={false} />
                  <XAxis type="number" allowDecimals={false} tick={{ fill: '#5B6860', fontSize: 11 }} axisLine={false} tickLine={false} />
                  <YAxis type="category" dataKey="name" width={92} tick={{ fill: '#3D4B43', fontSize: 11 }} axisLine={false} tickLine={false} />
                  <Tooltip
                    contentStyle={{
                      borderRadius: '12px',
                      border: '1px solid #E4E7E0',
                      fontSize: '12px',
                    }}
                  />
                  <Bar dataKey="count" fill="#2D6A4F" radius={[0, 6, 6, 0]} name="Sightings" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </Card>
      </div>

      {/* Action Columns */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Urgent Prevention Tasks */}
        <Card className="p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-semibold text-[#17211C]">Next Prevention Checks</h2>
            <Link to="/prevention" className="text-xs font-medium text-[#2D6A4F] hover:underline flex items-center gap-1">
              View all <ArrowRight className="w-3 h-3" />
            </Link>
          </div>
          {data.urgent_tasks.length === 0 ? (
            <p className="text-sm text-[#66736B] py-6">All caught up on prevention checks.</p>
          ) : (
            <div className="space-y-2.5">
              {data.urgent_tasks.map((task) => (
                <div
                  key={task.id}
                  className="p-3 rounded-xl border border-[#ECEFE9] bg-[#FAFBF9] flex items-start justify-between gap-2.5"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-[#17211C] truncate">{task.title}</p>
                    <p className="text-xs text-[#5B6860] mt-0.5">
                      {task.room_name ?? 'Whole Home'} ·{' '}
                      <span className={task.is_overdue ? 'text-red-600 font-medium' : ''}>
                        {formatRelativeDate(task.due_date)}
                      </span>
                    </p>
                  </div>
                  <button
                    onClick={() => void handleCompleteTask(task.id, task.title)}
                    disabled={completingId === task.id}
                    className="shrink-0 p-1.5 rounded-lg text-[#2D6A4F] hover:bg-[#E1EFE6] transition-colors disabled:opacity-50"
                    title="Mark completed"
                    aria-label={`Complete ${task.title}`}
                  >
                    <CheckCircle2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </Card>

        {/* Room Hotspots */}
        <Card className="p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-semibold text-[#17211C]">Zone Risk Hotspots</h2>
            <Link to="/rooms" className="text-xs font-medium text-[#2D6A4F] hover:underline flex items-center gap-1">
              Manage <ArrowRight className="w-3 h-3" />
            </Link>
          </div>
          {data.hotspots.length === 0 ? (
            <p className="text-sm text-[#66736B] py-6">Every room is currently low risk.</p>
          ) : (
            <div className="space-y-3">
              {data.hotspots.map((zone) => (
                <Link
                  key={zone.room_id}
                  to={`/sightings?room_id=${zone.room_id}`}
                  className="block p-3 rounded-xl border border-[#ECEFE9] hover:border-[#C5D5CA] hover:bg-[#F7FAF8] transition-colors"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <p className="text-sm font-medium text-[#17211C]">{zone.room_name}</p>
                      <p className="text-xs text-[#66736B]">
                        {zone.open_sightings} open · {zone.active_treatments} treatments
                      </p>
                    </div>
                    <RiskBadge level={zone.risk_level} />
                  </div>
                  <div className="mt-2 h-1.5 w-full rounded-full bg-[#EAECE7] overflow-hidden">
                    <div
                      className={`h-full rounded-full ${
                        zone.risk_level === 'critical'
                          ? 'bg-red-500'
                          : zone.risk_level === 'high'
                            ? 'bg-orange-500'
                            : zone.risk_level === 'moderate'
                              ? 'bg-amber-500'
                              : 'bg-emerald-500'
                      }`}
                      style={{ width: `${Math.min(100, Math.max(12, zone.risk_score * 2))}%` }}
                    />
                  </div>
                </Link>
              ))}
            </div>
          )}
        </Card>

        {/* Active Treatments & Safety */}
        <Card className="p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-semibold text-[#17211C]">Treatment Queue</h2>
            <Link to="/treatments" className="text-xs font-medium text-[#2D6A4F] hover:underline flex items-center gap-1">
              Open plan <ArrowRight className="w-3 h-3" />
            </Link>
          </div>
          {data.active_treatment_list.length === 0 ? (
            <p className="text-sm text-[#66736B] py-6">No active or planned treatments.</p>
          ) : (
            <div className="space-y-2.5">
              {data.active_treatment_list.map((t) => (
                <div key={t.id} className="p-3 rounded-xl border border-[#ECEFE9] bg-[#FAFBF9]">
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-sm font-medium text-[#17211C] leading-snug">{t.name}</p>
                    <Badge
                      className={
                        t.status === 'active'
                          ? 'bg-[#EFF6F2] text-[#1B4332]'
                          : 'bg-slate-100 text-slate-700'
                      }
                    >
                      {formatLabel(t.status)}
                    </Badge>
                  </div>
                  <p className="text-xs text-[#5B6860] mt-1">
                    {t.room_name ?? 'Any zone'} · Follow-up {formatRelativeDate(t.follow_up_date)}
                  </p>
                  {t.safety_warnings.length > 0 && (
                    <div className="mt-2 flex items-center gap-1.5 text-[11px] font-medium text-amber-800 bg-amber-50 border border-amber-200/80 rounded-lg px-2 py-1">
                      <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                      <span>{t.safety_warnings.join(' · ')}</span>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>

      {/* Recent Sightings Table */}
      <Card className="mt-6 overflow-hidden">
        <div className="px-5 py-4 border-b border-[#EAEDE7] flex items-center justify-between">
          <h2 className="text-base font-semibold text-[#17211C]">Recent Sightings</h2>
          <Link to="/sightings" className="text-xs font-medium text-[#2D6A4F] hover:underline flex items-center gap-1">
            Full log <ArrowRight className="w-3 h-3" />
          </Link>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-[#FAFBF9] text-[#5B6860] text-xs uppercase tracking-wide">
              <tr>
                <th className="text-left px-5 py-3 font-medium">Sighting</th>
                <th className="text-left px-4 py-3 font-medium">Pest</th>
                <th className="text-left px-4 py-3 font-medium">Zone</th>
                <th className="text-left px-4 py-3 font-medium">Severity</th>
                <th className="text-left px-4 py-3 font-medium">Status</th>
                <th className="text-right px-5 py-3 font-medium">Spotted</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EFF2EC]">
              {data.recent_sightings.map((s) => (
                <tr key={s.id} className="hover:bg-[#FAFBF9]">
                  <td className="px-5 py-3 font-medium text-[#17211C]">{s.title}</td>
                  <td className="px-4 py-3 text-[#4C5951]">{s.pest_name ?? 'Unidentified'}</td>
                  <td className="px-4 py-3 text-[#4C5951]">{s.room_name ?? '—'}</td>
                  <td className="px-4 py-3"><RiskBadge level={s.severity} /></td>
                  <td className="px-4 py-3"><SightingStatusBadge status={s.status} /></td>
                  <td className="px-5 py-3 text-right text-[#66736B] whitespace-nowrap">
                    {formatRelativeDate(s.spotted_at)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
