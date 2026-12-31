import type {
  Pest,
  Room,
  Sighting,
  Treatment,
  TreatmentMethod,
  TreatmentStatus,
} from '@shared/types';
import {
  AlertTriangle,
  Baby,
  CheckCircle2,
  PawPrint,
  Pencil,
  Plus,
  SprayCan,
  Star,
  Trash2,
} from 'lucide-react';
import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { useSearchParams } from 'react-router-dom';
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
  Select,
  Spinner,
  Textarea,
  TreatmentStatusBadge,
} from '../components/ui';
import { useSettings } from '../hooks/useSettings';
import { useToast } from '../hooks/useToast';
import { api } from '../lib/api';
import {
  formatCurrency,
  formatDate,
  TREATMENT_METHOD_LABELS,
  TREATMENT_STATUS_LABELS,
} from '../lib/format';

export function TreatmentsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [treatments, setTreatments] = useState<Treatment[]>([]);
  const [pests, setPests] = useState<Pest[]>([]);
  const [rooms, setRooms] = useState<Room[]>([]);
  const [sightings, setSightings] = useState<Sighting[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [statusFilter, setStatusFilter] = useState('');
  const [methodFilter, setMethodFilter] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Treatment | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Treatment | null>(null);

  const { settings } = useSettings();
  const toast = useToast();

  const [form, setForm] = useState({
    name: '',
    method: 'eco_natural' as TreatmentMethod,
    status: 'planned' as TreatmentStatus,
    pest_id: '',
    room_id: '',
    sighting_id: '',
    product_name: '',
    active_ingredient: '',
    pet_safe: true,
    child_safe: true,
    cost: 0,
    applied_at: '',
    follow_up_date: '',
    effectiveness_rating: '' as string,
    instructions: '',
    outcome_notes: '',
  });

  const load = useCallback(async () => {
    try {
      const [t, p, r, s] = await Promise.all([
        api.treatments.list({ status: statusFilter, method: methodFilter }),
        api.pests.list(),
        api.rooms.list(),
        api.sightings.list(),
      ]);
      setTreatments(t);
      setPests(p);
      setRooms(r);
      setSightings(s);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to load treatments');
    } finally {
      setLoading(false);
    }
  }, [statusFilter, methodFilter, toast]);

  useEffect(() => {
    void load();
  }, [load]);

  useEffect(() => {
    if (searchParams.get('new') === '1') {
      setEditing(null);
      setForm({
        name: '',
        method: 'eco_natural',
        status: 'planned',
        pest_id: searchParams.get('pest_id') ?? '',
        room_id: searchParams.get('room_id') ?? '',
        sighting_id: searchParams.get('sighting_id') ?? '',
        product_name: '',
        active_ingredient: '',
        pet_safe: true,
        child_safe: true,
        cost: 0,
        applied_at: '',
        follow_up_date: '',
        effectiveness_rating: '',
        instructions: '',
        outcome_notes: '',
      });
      setModalOpen(true);
      const next = new URLSearchParams(searchParams);
      next.delete('new');
      next.delete('pest_id');
      next.delete('room_id');
      next.delete('sighting_id');
      setSearchParams(next, { replace: true });
    }
  }, [searchParams, setSearchParams]);

  const openNew = () => {
    setEditing(null);
    setForm({
      name: '',
      method: 'eco_natural',
      status: 'planned',
      pest_id: '',
      room_id: '',
      sighting_id: '',
      product_name: '',
      active_ingredient: '',
      pet_safe: true,
      child_safe: true,
      cost: 0,
      applied_at: '',
      follow_up_date: '',
      effectiveness_rating: '',
      instructions: '',
      outcome_notes: '',
    });
    setModalOpen(true);
  };

  const openEdit = (t: Treatment) => {
    setEditing(t);
    setForm({
      name: t.name,
      method: t.method,
      status: t.status,
      pest_id: t.pest_id ? String(t.pest_id) : '',
      room_id: t.room_id ? String(t.room_id) : '',
      sighting_id: t.sighting_id ? String(t.sighting_id) : '',
      product_name: t.product_name,
      active_ingredient: t.active_ingredient,
      pet_safe: t.pet_safe,
      child_safe: t.child_safe,
      cost: t.cost,
      applied_at: t.applied_at ?? '',
      follow_up_date: t.follow_up_date ?? '',
      effectiveness_rating: t.effectiveness_rating ? String(t.effectiveness_rating) : '',
      instructions: t.instructions,
      outcome_notes: t.outcome_notes,
    });
    setModalOpen(true);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        name: form.name,
        method: form.method,
        status: form.status,
        pest_id: form.pest_id ? Number(form.pest_id) : null,
        room_id: form.room_id ? Number(form.room_id) : null,
        sighting_id: form.sighting_id ? Number(form.sighting_id) : null,
        product_name: form.product_name,
        active_ingredient: form.active_ingredient,
        pet_safe: form.pet_safe,
        child_safe: form.child_safe,
        cost: Number(form.cost) || 0,
        applied_at: form.applied_at || null,
        follow_up_date: form.follow_up_date || null,
        effectiveness_rating: form.effectiveness_rating ? Number(form.effectiveness_rating) : null,
        instructions: form.instructions,
        outcome_notes: form.outcome_notes,
      };
      if (editing) {
        await api.treatments.update(editing.id, payload);
        toast.success('Treatment plan updated.');
      } else {
        await api.treatments.create(payload);
        toast.success('Treatment plan created.');
      }
      setModalOpen(false);
      await load();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Could not save treatment');
    } finally {
      setSaving(false);
    }
  };

  const handleMarkComplete = async (t: Treatment) => {
    try {
      await api.treatments.update(t.id, { status: 'completed' });
      toast.success(`Marked "${t.name}" completed.`);
      await load();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Could not update treatment');
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setSaving(true);
    try {
      await api.treatments.remove(deleteTarget.id);
      toast.success('Treatment deleted.');
      setDeleteTarget(null);
      await load();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Delete failed');
    } finally {
      setSaving(false);
    }
  };

  const totalSpend = treatments.reduce((sum, t) => sum + t.cost, 0);
  const flaggedCount = treatments.filter(
    (t) => t.safety_warnings.length > 0 && t.status !== 'completed'
  ).length;

  return (
    <div>
      <PageHeader
        title="Treatment Plans"
        subtitle="Manage eco, trap, bait, and chemical treatments with live pet & child safety alerts."
        actions={
          <Button onClick={openNew}>
            <Plus className="w-4 h-4" />
            New Treatment
          </Button>
        }
      />

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-5">
        <Card className="p-4">
          <p className="text-xs font-medium uppercase tracking-wide text-[#66736B]">Total Shown</p>
          <p className="text-2xl font-bold text-[#17211C] mt-1 tabular-nums">{treatments.length}</p>
        </Card>
        <Card className="p-4">
          <p className="text-xs font-medium uppercase tracking-wide text-[#66736B]">Treatment Spend</p>
          <p className="text-2xl font-bold text-[#17211C] mt-1 tabular-nums">
            {formatCurrency(totalSpend, settings?.currency)}
          </p>
        </Card>
        <Card className="p-4">
          <p className="text-xs font-medium uppercase tracking-wide text-[#66736B]">Safety Warnings</p>
          <p className={`text-2xl font-bold mt-1 tabular-nums ${flaggedCount > 0 ? 'text-amber-700' : 'text-emerald-700'}`}>
            {flaggedCount > 0 ? `${flaggedCount} active alert${flaggedCount === 1 ? '' : 's'}` : 'All clear'}
          </p>
        </Card>
      </div>

      <Card className="p-4 mb-5 flex flex-col sm:flex-row gap-3">
        <Select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="sm:w-48">
          <option value="">All Statuses</option>
          {Object.entries(TREATMENT_STATUS_LABELS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
        </Select>
        <Select value={methodFilter} onChange={(e) => setMethodFilter(e.target.value)} className="sm:w-52">
          <option value="">All Methods</option>
          {Object.entries(TREATMENT_METHOD_LABELS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
        </Select>
      </Card>

      {loading ? (
        <Spinner />
      ) : treatments.length === 0 ? (
        <EmptyState
          icon={<SprayCan className="w-6 h-6" />}
          title="No treatment plans found"
          description="Create a treatment plan linked to a sighting or room to track active ingredients, safety, and effectiveness."
          action={<Button onClick={openNew}>Create Treatment</Button>}
        />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {treatments.map((t) => (
            <Card key={t.id} className="p-5 flex flex-col">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h3 className="text-base font-bold text-[#17211C]">{t.name}</h3>
                  <p className="text-xs text-[#5B6860] mt-0.5">
                    {t.pest_name ?? 'General pest'} · {t.room_name ?? 'Whole home'}
                  </p>
                </div>
                <TreatmentStatusBadge status={t.status} />
              </div>

              <div className="flex flex-wrap gap-1.5 mt-3">
                <Badge className="bg-[#F2F4F0] text-[#3D4B43]">
                  {TREATMENT_METHOD_LABELS[t.method]}
                </Badge>
                <Badge className="bg-[#F2F4F0] text-[#3D4B43] tabular-nums">
                  {formatCurrency(t.cost, settings?.currency)}
                </Badge>
                {t.pet_safe ? (
                  <Badge className="bg-emerald-50 text-emerald-700"><PawPrint className="w-3 h-3" /> Pet-safe</Badge>
                ) : (
                  <Badge className="bg-amber-50 text-amber-800"><PawPrint className="w-3 h-3" /> Caution: Pets</Badge>
                )}
                {t.child_safe ? (
                  <Badge className="bg-sky-50 text-sky-700"><Baby className="w-3 h-3" /> Child-safe</Badge>
                ) : (
                  <Badge className="bg-amber-50 text-amber-800"><Baby className="w-3 h-3" /> Caution: Kids</Badge>
                )}
              </div>

              {t.safety_warnings.length > 0 && t.status !== 'completed' && (
                <div className="mt-3 p-2.5 rounded-xl bg-amber-50 border border-amber-200/90 text-xs text-amber-900 flex items-start gap-2">
                  <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-amber-700" />
                  <div className="space-y-0.5">
                    {t.safety_warnings.map((w) => <div key={w}>{w}</div>)}
                  </div>
                </div>
              )}

              {(t.product_name || t.active_ingredient) && (
                <p className="text-xs text-[#4C5951] mt-3">
                  <strong>Product:</strong> {t.product_name || '—'}
                  {t.active_ingredient ? ` (${t.active_ingredient})` : ''}
                </p>
              )}

              {t.instructions && (
                <p className="text-sm text-[#3D4B43] mt-2 leading-relaxed flex-1">{t.instructions}</p>
              )}

              {t.outcome_notes && (
                <div className="mt-2.5 p-2.5 rounded-xl bg-[#F6FAF7] border border-[#DCE8DF] text-xs text-[#2B4335]">
                  <strong>Outcome:</strong> {t.outcome_notes}
                </div>
              )}

              <div className="flex flex-wrap items-center justify-between gap-2 mt-4 pt-3 border-t border-[#EFF2EC]">
                <div className="flex items-center gap-3 text-xs text-[#66736B]">
                  <span>Follow-up: {formatDate(t.follow_up_date)}</span>
                  {t.effectiveness_rating && (
                    <span className="inline-flex items-center gap-0.5 text-amber-600 font-semibold">
                      <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-500" />
                      {t.effectiveness_rating}/5
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-1">
                  {t.status !== 'completed' && (
                    <Button size="sm" variant="secondary" onClick={() => void handleMarkComplete(t)}>
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      Complete
                    </Button>
                  )}
                  <button
                    onClick={() => openEdit(t)}
                    className="p-1.5 rounded-lg text-[#5B6860] hover:bg-[#F2F4F0] hover:text-[#17211C]"
                    aria-label={`Edit ${t.name}`}
                  >
                    <Pencil className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => setDeleteTarget(t)}
                    className="p-1.5 rounded-lg text-[#5B6860] hover:bg-red-50 hover:text-red-600"
                    aria-label={`Delete ${t.name}`}
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? 'Edit Treatment Plan' : 'New Treatment Plan'}
        subtitle="Setting a linked sighting treatment to Active automatically moves that sighting to Treating."
        size="xl"
      >
        <form onSubmit={(e) => void handleSubmit(e)} className="space-y-4">
          <Field label="Treatment Name" required>
            <Input
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="e.g. Liquid borax bait behind toaster"
            />
          </Field>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <Field label="Method" required>
              <Select
                value={form.method}
                onChange={(e) => setForm({ ...form, method: e.target.value as TreatmentMethod })}
              >
                {Object.entries(TREATMENT_METHOD_LABELS).map(([k, v]) => (
                  <option key={k} value={k}>{v}</option>
                ))}
              </Select>
            </Field>
            <Field label="Status" required>
              <Select
                value={form.status}
                onChange={(e) => setForm({ ...form, status: e.target.value as TreatmentStatus })}
              >
                {Object.entries(TREATMENT_STATUS_LABELS).map(([k, v]) => (
                  <option key={k} value={k}>{v}</option>
                ))}
              </Select>
            </Field>
            <Field label={`Cost (${settings?.currency ?? 'USD'})`}>
              <Input
                type="number"
                step="0.01"
                min={0}
                value={form.cost}
                onChange={(e) => setForm({ ...form, cost: Number(e.target.value) })}
              />
            </Field>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <Field label="Target Pest">
              <Select value={form.pest_id} onChange={(e) => setForm({ ...form, pest_id: e.target.value })}>
                <option value="">Any / General</option>
                {pests.map((p) => <option key={p.id} value={p.id}>{p.common_name}</option>)}
              </Select>
            </Field>
            <Field label="Room / Zone">
              <Select value={form.room_id} onChange={(e) => setForm({ ...form, room_id: e.target.value })}>
                <option value="">Whole Home</option>
                {rooms.map((r) => <option key={r.id} value={r.id}>{r.name}</option>)}
              </Select>
            </Field>
            <Field label="Linked Sighting">
              <Select value={form.sighting_id} onChange={(e) => setForm({ ...form, sighting_id: e.target.value })}>
                <option value="">None</option>
                {sightings.map((s) => <option key={s.id} value={s.id}>{s.title}</option>)}
              </Select>
            </Field>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Field label="Product Name">
              <Input
                value={form.product_name}
                onChange={(e) => setForm({ ...form, product_name: e.target.value })}
                placeholder="e.g. Terro Liquid Ant Bait"
              />
            </Field>
            <Field label="Active Ingredient">
              <Input
                value={form.active_ingredient}
                onChange={(e) => setForm({ ...form, active_ingredient: e.target.value })}
                placeholder="e.g. Borax 5.4%"
              />
            </Field>
          </div>

          <div className="flex flex-wrap gap-6 rounded-xl bg-[#F8F9F7] border border-[#E4E7E0] p-3.5">
            <label className="flex items-center gap-2 text-sm text-[#2A372F] cursor-pointer">
              <input
                type="checkbox"
                checked={form.pet_safe}
                onChange={(e) => setForm({ ...form, pet_safe: e.target.checked })}
                className="w-4 h-4 accent-[#1B4332]"
              />
              Pet-safe when applied as directed
            </label>
            <label className="flex items-center gap-2 text-sm text-[#2A372F] cursor-pointer">
              <input
                type="checkbox"
                checked={form.child_safe}
                onChange={(e) => setForm({ ...form, child_safe: e.target.checked })}
                className="w-4 h-4 accent-[#1B4332]"
              />
              Child-safe when applied as directed
            </label>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <Field label="Applied Date">
              <Input
                type="date"
                value={form.applied_at}
                onChange={(e) => setForm({ ...form, applied_at: e.target.value })}
              />
            </Field>
            <Field label="Follow-Up Date">
              <Input
                type="date"
                value={form.follow_up_date}
                onChange={(e) => setForm({ ...form, follow_up_date: e.target.value })}
              />
            </Field>
            <Field label="Effectiveness (1–5)">
              <Select
                value={form.effectiveness_rating}
                onChange={(e) => setForm({ ...form, effectiveness_rating: e.target.value })}
              >
                <option value="">Not rated yet</option>
                <option value="5">5 — Eliminated</option>
                <option value="4">4 — Very effective</option>
                <option value="3">3 — Moderate impact</option>
                <option value="2">2 — Minor reduction</option>
                <option value="1">1 — No effect</option>
              </Select>
            </Field>
          </div>

          <Field label="Application Instructions">
            <Textarea
              value={form.instructions}
              onChange={(e) => setForm({ ...form, instructions: e.target.value })}
              placeholder="Placement, ventilation, wait period..."
            />
          </Field>

          <Field label="Outcome Notes">
            <Textarea
              value={form.outcome_notes}
              onChange={(e) => setForm({ ...form, outcome_notes: e.target.value })}
              placeholder="Results observed during follow-up inspection..."
            />
          </Field>

          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="secondary" onClick={() => setModalOpen(false)}>Cancel</Button>
            <Button type="submit" loading={saving}>{editing ? 'Save Changes' : 'Create Treatment'}</Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Treatment Plan"
        description={`Delete "${deleteTarget?.name}"?`}
        loading={saving}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => void handleDelete()}
      />
    </div>
  );
}
