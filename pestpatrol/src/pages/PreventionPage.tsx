import type {
  Pest,
  PreventionCategory,
  PreventionFrequency,
  PreventionLog,
  PreventionTask,
  RiskLevel,
  Room,
  Season,
} from '@shared/types';
import {
  CalendarCheck,
  CheckCircle2,
  History,
  Pencil,
  Plus,
  Trash2,
} from 'lucide-react';
import { useCallback, useEffect, useState, type FormEvent } from 'react';
import {
  Badge,
  Button,
  Card,
  ConfirmDialog,
  EmptyState,
  Field,
  Input,
  Modal,
  PageHeader,
  RiskBadge,
  Select,
  Spinner,
  Textarea,
} from '../components/ui';
import { useToast } from '../hooks/useToast';
import { api } from '../lib/api';
import {
  formatDate,
  formatRelativeDate,
  FREQUENCY_LABELS,
  PREVENTION_CATEGORY_LABELS,
  SEASON_LABELS,
} from '../lib/format';

export function PreventionPage() {
  const [tasks, setTasks] = useState<PreventionTask[]>([]);
  const [logs, setLogs] = useState<PreventionLog[]>([]);
  const [rooms, setRooms] = useState<Room[]>([]);
  const [pests, setPests] = useState<Pest[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [tab, setTab] = useState<'tasks' | 'history'>('tasks');
  const [filter, setFilter] = useState('active');
  const [seasonFilter, setSeasonFilter] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<PreventionTask | null>(null);
  const [completeTarget, setCompleteTarget] = useState<PreventionTask | null>(null);
  const [completeNotes, setCompleteNotes] = useState('');
  const [deleteTarget, setDeleteTarget] = useState<PreventionTask | null>(null);

  const toast = useToast();

  const [form, setForm] = useState({
    title: '',
    description: '',
    room_id: '',
    target_pest_id: '',
    category: 'sanitation' as PreventionCategory,
    frequency: 'monthly' as PreventionFrequency,
    season: 'year_round' as Season,
    priority: 'moderate' as RiskLevel,
    due_date: new Date().toISOString().slice(0, 10),
  });

  const load = useCallback(async () => {
    try {
      const [t, l, r, p] = await Promise.all([
        api.prevention.list({
          filter: filter === 'all' ? undefined : filter,
          season: seasonFilter || undefined,
          category: categoryFilter || undefined,
        }),
        api.prevention.logs(),
        api.rooms.list(),
        api.pests.list(),
      ]);
      setTasks(t);
      setLogs(l);
      setRooms(r);
      setPests(p);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to load prevention tasks');
    } finally {
      setLoading(false);
    }
  }, [filter, seasonFilter, categoryFilter, toast]);

  useEffect(() => {
    void load();
  }, [load]);

  const openNew = () => {
    setEditing(null);
    setForm({
      title: '',
      description: '',
      room_id: '',
      target_pest_id: '',
      category: 'sanitation',
      frequency: 'monthly',
      season: 'year_round',
      priority: 'moderate',
      due_date: new Date().toISOString().slice(0, 10),
    });
    setModalOpen(true);
  };

  const openEdit = (task: PreventionTask) => {
    setEditing(task);
    setForm({
      title: task.title,
      description: task.description,
      room_id: task.room_id ? String(task.room_id) : '',
      target_pest_id: task.target_pest_id ? String(task.target_pest_id) : '',
      category: task.category,
      frequency: task.frequency,
      season: task.season,
      priority: task.priority,
      due_date: task.due_date,
    });
    setModalOpen(true);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        ...form,
        room_id: form.room_id ? Number(form.room_id) : null,
        target_pest_id: form.target_pest_id ? Number(form.target_pest_id) : null,
      };
      if (editing) {
        await api.prevention.update(editing.id, payload);
        toast.success('Prevention task updated.');
      } else {
        await api.prevention.create(payload);
        toast.success('Prevention task scheduled.');
      }
      setModalOpen(false);
      await load();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Could not save task');
    } finally {
      setSaving(false);
    }
  };

  const handleConfirmComplete = async (e: FormEvent) => {
    e.preventDefault();
    if (!completeTarget) return;
    setSaving(true);
    try {
      const updated = await api.prevention.complete(completeTarget.id, completeNotes);
      toast.success(
        completeTarget.frequency === 'once'
          ? `Completed "${completeTarget.title}".`
          : `Logged completion! Next due ${formatDate(updated.due_date)}.`
      );
      setCompleteTarget(null);
      setCompleteNotes('');
      await load();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Could not complete task');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setSaving(true);
    try {
      await api.prevention.remove(deleteTarget.id);
      toast.success('Task deleted.');
      setDeleteTarget(null);
      await load();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Delete failed');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div>
      <PageHeader
        title="Prevention Plan & Checklists"
        subtitle="Completing a recurring task logs history and automatically calculates the next due date."
        actions={
          <Button onClick={openNew}>
            <Plus className="w-4 h-4" />
            Add Prevention Task
          </Button>
        }
      />

      <div className="flex items-center gap-2 mb-5">
        <button
          onClick={() => setTab('tasks')}
          className={`px-4 py-2 rounded-xl text-sm font-medium transition-colors flex items-center gap-2 ${
            tab === 'tasks'
              ? 'bg-[#1B4332] text-white'
              : 'bg-white border border-[#E4E7E0] text-[#4C5951] hover:bg-[#F3F5F1]'
          }`}
        >
          <CalendarCheck className="w-4 h-4" />
          Schedule ({tasks.length})
        </button>
        <button
          onClick={() => setTab('history')}
          className={`px-4 py-2 rounded-xl text-sm font-medium transition-colors flex items-center gap-2 ${
            tab === 'history'
              ? 'bg-[#1B4332] text-white'
              : 'bg-white border border-[#E4E7E0] text-[#4C5951] hover:bg-[#F3F5F1]'
          }`}
        >
          <History className="w-4 h-4" />
          Completion Log ({logs.length})
        </button>
      </div>

      {tab === 'tasks' ? (
        <>
          <Card className="p-4 mb-5 flex flex-col sm:flex-row gap-3">
            <Select value={filter} onChange={(e) => setFilter(e.target.value)} className="sm:w-44">
              <option value="active">Active Schedule</option>
              <option value="overdue">Overdue Only</option>
              <option value="due_soon">Due Within 7 Days</option>
              <option value="completed_once">Completed One-Time</option>
              <option value="all">All Tasks</option>
            </Select>
            <Select value={seasonFilter} onChange={(e) => setSeasonFilter(e.target.value)} className="sm:w-44">
              <option value="">All Seasons</option>
              {Object.entries(SEASON_LABELS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
            </Select>
            <Select value={categoryFilter} onChange={(e) => setCategoryFilter(e.target.value)} className="sm:w-44">
              <option value="">All Categories</option>
              {Object.entries(PREVENTION_CATEGORY_LABELS).map(([k, v]) => (
                <option key={k} value={k}>{v}</option>
              ))}
            </Select>
          </Card>

          {loading ? (
            <Spinner />
          ) : tasks.length === 0 ? (
            <EmptyState
              icon={<CalendarCheck className="w-6 h-6" />}
              title="No prevention tasks in this view"
              description="Add recurring moisture, sealing, or sanitation checks to keep pests out year-round."
              action={<Button onClick={openNew}>Schedule First Check</Button>}
            />
          ) : (
            <div className="space-y-3">
              {tasks.map((task) => (
                <Card key={task.id} className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className={`text-base font-semibold ${task.is_active ? 'text-[#17211C]' : 'text-[#6B7870] line-through'}`}>
                        {task.title}
                      </h3>
                      <RiskBadge level={task.priority} />
                      {task.is_overdue && (
                        <Badge className="bg-red-50 text-red-700 ring-1 ring-red-200">Overdue</Badge>
                      )}
                      {task.is_due_soon && !task.is_overdue && (
                        <Badge className="bg-amber-50 text-amber-800 ring-1 ring-amber-200">Due Soon</Badge>
                      )}
                    </div>
                    {task.description && (
                      <p className="text-sm text-[#4C5951] mt-1">{task.description}</p>
                    )}
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#66736B] mt-2">
                      <span>{task.room_name ?? 'Whole Home'}</span>
                      <span>·</span>
                      <span>{PREVENTION_CATEGORY_LABELS[task.category]}</span>
                      <span>·</span>
                      <span>{FREQUENCY_LABELS[task.frequency]}</span>
                      <span>·</span>
                      <span>{SEASON_LABELS[task.season]}</span>
                      <span>·</span>
                      <span className={task.is_overdue ? 'text-red-600 font-semibold' : 'font-medium text-[#3D4B43]'}>
                        Due {formatRelativeDate(task.due_date)} ({formatDate(task.due_date)})
                      </span>
                      {task.completed_count > 0 && (
                        <>
                          <span>·</span>
                          <span className="text-emerald-700">{task.completed_count}× done</span>
                        </>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    {task.is_active && (
                      <Button
                        size="sm"
                        onClick={() => {
                          setCompleteTarget(task);
                          setCompleteNotes('');
                        }}
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        Complete
                      </Button>
                    )}
                    <button
                      onClick={() => openEdit(task)}
                      className="p-1.5 rounded-lg text-[#5B6860] hover:bg-[#F2F4F0] hover:text-[#17211C]"
                      aria-label={`Edit ${task.title}`}
                    >
                      <Pencil className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => setDeleteTarget(task)}
                      className="p-1.5 rounded-lg text-[#5B6860] hover:bg-red-50 hover:text-red-600"
                      aria-label={`Delete ${task.title}`}
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </Card>
              ))}
            </div>
          )}
        </>
      ) : (
        <Card className="overflow-hidden">
          {logs.length === 0 ? (
            <p className="text-sm text-[#66736B] p-8 text-center">No completed check logs yet.</p>
          ) : (
            <ul className="divide-y divide-[#EFF2EC]">
              {logs.map((log) => (
                <li key={log.id} className="px-5 py-3.5 flex items-start justify-between gap-4">
                  <div>
                    <p className="text-sm font-medium text-[#17211C]">{log.task_title}</p>
                    {log.notes && <p className="text-xs text-[#5B6860] mt-0.5">{log.notes}</p>}
                  </div>
                  <span className="text-xs text-[#66736B] whitespace-nowrap">
                    {formatDate(log.completed_at)}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </Card>
      )}

      {/* Create / Edit Modal */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? 'Edit Prevention Task' : 'New Prevention Task'}
      >
        <form onSubmit={(e) => void handleSubmit(e)} className="space-y-4">
          <Field label="Task Title" required>
            <Input
              required
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              placeholder="e.g. Check basement sump pump seal"
            />
          </Field>
          <Field label="Description">
            <Textarea
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              placeholder="What to inspect or maintain..."
            />
          </Field>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Field label="Room / Zone">
              <Select value={form.room_id} onChange={(e) => setForm({ ...form, room_id: e.target.value })}>
                <option value="">Whole Home</option>
                {rooms.map((r) => <option key={r.id} value={r.id}>{r.name}</option>)}
              </Select>
            </Field>
            <Field label="Targets Pest">
              <Select
                value={form.target_pest_id}
                onChange={(e) => setForm({ ...form, target_pest_id: e.target.value })}
              >
                <option value="">General Prevention</option>
                {pests.map((p) => <option key={p.id} value={p.id}>{p.common_name}</option>)}
              </Select>
            </Field>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <Field label="Category">
              <Select
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value as PreventionCategory })}
              >
                {Object.entries(PREVENTION_CATEGORY_LABELS).map(([k, v]) => (
                  <option key={k} value={k}>{v}</option>
                ))}
              </Select>
            </Field>
            <Field label="Frequency">
              <Select
                value={form.frequency}
                onChange={(e) => setForm({ ...form, frequency: e.target.value as PreventionFrequency })}
              >
                {Object.entries(FREQUENCY_LABELS).map(([k, v]) => (
                  <option key={k} value={k}>{v}</option>
                ))}
              </Select>
            </Field>
            <Field label="Season">
              <Select
                value={form.season}
                onChange={(e) => setForm({ ...form, season: e.target.value as Season })}
              >
                {Object.entries(SEASON_LABELS).map(([k, v]) => (
                  <option key={k} value={k}>{v}</option>
                ))}
              </Select>
            </Field>
            <Field label="Priority">
              <Select
                value={form.priority}
                onChange={(e) => setForm({ ...form, priority: e.target.value as RiskLevel })}
              >
                <option value="low">Low</option>
                <option value="moderate">Moderate</option>
                <option value="high">High</option>
                <option value="critical">Critical</option>
              </Select>
            </Field>
          </div>
          <Field label="Next Due Date" required>
            <Input
              type="date"
              required
              value={form.due_date}
              onChange={(e) => setForm({ ...form, due_date: e.target.value })}
            />
          </Field>
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="secondary" onClick={() => setModalOpen(false)}>Cancel</Button>
            <Button type="submit" loading={saving}>{editing ? 'Save Changes' : 'Schedule Task'}</Button>
          </div>
        </form>
      </Modal>

      {/* Complete Task Modal */}
      <Modal
        open={Boolean(completeTarget)}
        onClose={() => setCompleteTarget(null)}
        title="Log Completion"
        subtitle={completeTarget?.title}
        size="md"
      >
        <form onSubmit={(e) => void handleConfirmComplete(e)} className="space-y-4">
          <p className="text-xs text-[#5B6860]">
            {completeTarget?.frequency === 'once'
              ? 'This one-time task will be marked completed.'
              : `This ${completeTarget?.frequency} task will automatically advance its next due date.`}
          </p>
          <Field label="Completion Notes (optional)">
            <Textarea
              value={completeNotes}
              onChange={(e) => setCompleteNotes(e.target.value)}
              placeholder="e.g. No moisture found, replaced door sweep gasket."
            />
          </Field>
          <div className="flex justify-end gap-2">
            <Button type="button" variant="secondary" onClick={() => setCompleteTarget(null)}>Cancel</Button>
            <Button type="submit" loading={saving}>Mark Complete</Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Prevention Task"
        description={`Delete "${deleteTarget?.title}" and its completion history?`}
        loading={saving}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => void handleDelete()}
      />
    </div>
  );
}
