import type { Pest, RiskLevel, Room, Sighting, SightingStatus } from '@shared/types';
import {
  Camera,
  ClipboardList,
  Download,
  Pencil,
  Plus,
  Search,
  SprayCan,
  Trash2,
  X,
} from 'lucide-react';
import { useCallback, useEffect, useRef, useState, type ChangeEvent, type FormEvent } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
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
import { formatDate, STATUS_LABELS } from '../lib/format';

export function SightingsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [sightings, setSightings] = useState<Sighting[]>([]);
  const [pests, setPests] = useState<Pest[]>([]);
  const [rooms, setRooms] = useState<Room[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [severityFilter, setSeverityFilter] = useState('');
  const [roomFilter, setRoomFilter] = useState(searchParams.get('room_id') ?? '');

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Sighting | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Sighting | null>(null);
  const [previewPhoto, setPreviewPhoto] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement | null>(null);

  const toast = useToast();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    title: '',
    pest_id: '',
    room_id: '',
    severity: 'moderate' as RiskLevel,
    status: 'open' as SightingStatus,
    quantity: 1,
    exact_spot: '',
    notes: '',
    photo_path: '' as string | null,
    spotted_at: new Date().toISOString().slice(0, 16),
  });

  const loadMeta = useCallback(async () => {
    try {
      const [p, r] = await Promise.all([api.pests.list(), api.rooms.list()]);
      setPests(p);
      setRooms(r);
    } catch {
      // handled in loadSightings
    }
  }, []);

  const loadSightings = useCallback(async () => {
    try {
      const rows = await api.sightings.list({
        search,
        status: statusFilter,
        severity: severityFilter,
        room_id: roomFilter,
      });
      setSightings(rows);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to load sightings');
    } finally {
      setLoading(false);
    }
  }, [search, statusFilter, severityFilter, roomFilter, toast]);

  useEffect(() => {
    void loadMeta();
  }, [loadMeta]);

  useEffect(() => {
    const t = window.setTimeout(() => void loadSightings(), 150);
    return () => window.clearTimeout(t);
  }, [loadSightings]);

  // Open pre-filled modal when routed with ?new=1
  useEffect(() => {
    if (searchParams.get('new') === '1') {
      const prePest = searchParams.get('pest_id') ?? '';
      const preTitle = searchParams.get('title') ?? '';
      setEditing(null);
      setForm({
        title: preTitle,
        pest_id: prePest,
        room_id: '',
        severity: 'moderate',
        status: 'open',
        quantity: 1,
        exact_spot: '',
        notes: '',
        photo_path: null,
        spotted_at: new Date().toISOString().slice(0, 16),
      });
      setModalOpen(true);
      const next = new URLSearchParams(searchParams);
      next.delete('new');
      next.delete('pest_id');
      next.delete('title');
      setSearchParams(next, { replace: true });
    }
  }, [searchParams, setSearchParams]);

  const openNew = () => {
    setEditing(null);
    setForm({
      title: '',
      pest_id: '',
      room_id: roomFilter,
      severity: 'moderate',
      status: 'open',
      quantity: 1,
      exact_spot: '',
      notes: '',
      photo_path: null,
      spotted_at: new Date().toISOString().slice(0, 16),
    });
    setModalOpen(true);
  };

  const openEdit = (s: Sighting) => {
    setEditing(s);
    setForm({
      title: s.title,
      pest_id: s.pest_id ? String(s.pest_id) : '',
      room_id: s.room_id ? String(s.room_id) : '',
      severity: s.severity,
      status: s.status,
      quantity: s.quantity,
      exact_spot: s.exact_spot,
      notes: s.notes,
      photo_path: s.photo_path,
      spotted_at: s.spotted_at.slice(0, 16),
    });
    setModalOpen(true);
  };

  const handlePhotoUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const { photo_path } = await api.sightings.uploadPhoto(file);
      setForm((prev) => ({ ...prev, photo_path }));
      toast.success('Photo evidence uploaded.');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Photo upload failed');
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = '';
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        title: form.title,
        pest_id: form.pest_id ? Number(form.pest_id) : null,
        room_id: form.room_id ? Number(form.room_id) : null,
        severity: form.severity,
        status: form.status,
        quantity: Number(form.quantity) || 1,
        exact_spot: form.exact_spot,
        notes: form.notes,
        photo_path: form.photo_path || null,
        spotted_at: new Date(form.spotted_at).toISOString(),
      };
      if (editing) {
        await api.sightings.update(editing.id, payload);
        toast.success('Sighting updated.');
      } else {
        await api.sightings.create(payload);
        toast.success('Sighting logged to database.');
      }
      setModalOpen(false);
      await loadSightings();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Could not save sighting');
    } finally {
      setSaving(false);
    }
  };

  const handleQuickStatus = async (s: Sighting, status: SightingStatus) => {
    try {
      await api.sightings.update(s.id, { status });
      toast.success(`Marked "${s.title}" as ${STATUS_LABELS[status]}.`);
      await loadSightings();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Status update failed');
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setSaving(true);
    try {
      await api.sightings.remove(deleteTarget.id);
      toast.success('Sighting deleted.');
      setDeleteTarget(null);
      await loadSightings();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Delete failed');
    } finally {
      setSaving(false);
    }
  };

  const csvUrl = api.sightings.exportCsvUrl({
    search,
    status: statusFilter,
    severity: severityFilter,
    room_id: roomFilter,
  });

  return (
    <div>
      <PageHeader
        title="Sightings Log"
        subtitle="Record every pest observation with photo evidence, severity, room location, and resolution workflow."
        actions={
          <>
            <a href={csvUrl} download>
              <Button variant="secondary">
                <Download className="w-4 h-4" />
                Export CSV
              </Button>
            </a>
            <Button onClick={openNew}>
              <Plus className="w-4 h-4" />
              Log Sighting
            </Button>
          </>
        }
      />

      <Card className="p-4 mb-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
        <div className="relative lg:col-span-2">
          <Search className="w-4 h-4 text-[#7D8A82] absolute left-3 top-1/2 -translate-y-1/2" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search title, spot, pest, or notes..."
            className="pl-9"
          />
        </div>
        <Select value={roomFilter} onChange={(e) => setRoomFilter(e.target.value)}>
          <option value="">All Zones</option>
          {rooms.map((r) => <option key={r.id} value={r.id}>{r.name}</option>)}
        </Select>
        <Select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
          <option value="">All Statuses</option>
          {Object.entries(STATUS_LABELS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
        </Select>
        <Select value={severityFilter} onChange={(e) => setSeverityFilter(e.target.value)}>
          <option value="">All Severities</option>
          <option value="critical">Critical</option>
          <option value="high">High</option>
          <option value="moderate">Moderate</option>
          <option value="low">Low</option>
        </Select>
      </Card>

      {loading ? (
        <Spinner />
      ) : sightings.length === 0 ? (
        <EmptyState
          icon={<ClipboardList className="w-6 h-6" />}
          title="No sightings match your filters"
          description="Log a new pest sighting with details and photo evidence to track patterns and launch treatments."
          action={<Button onClick={openNew}>Log First Sighting</Button>}
        />
      ) : (
        <div className="space-y-3">
          {sightings.map((s) => (
            <Card key={s.id} className="p-4 sm:p-5">
              <div className="flex flex-col md:flex-row gap-4">
                {s.photo_path && (
                  <button
                    onClick={() => setPreviewPhoto(s.photo_path)}
                    className="w-full md:w-28 h-24 rounded-xl overflow-hidden border border-[#E4E7E0] shrink-0 bg-[#F4F5F2]"
                    title="View evidence photo"
                  >
                    <img
                      src={s.photo_path}
                      alt={s.title}
                      className="w-full h-full object-cover hover:scale-105 transition-transform"
                    />
                  </button>
                )}

                <div className="flex-1 min-w-0">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="text-base font-semibold text-[#17211C]">{s.title}</h3>
                        <RiskBadge level={s.severity} />
                      </div>
                      <p className="text-xs text-[#5B6860] mt-1">
                        <strong>{s.pest_name ?? 'Unidentified pest'}</strong> · {s.room_name ?? 'Unassigned zone'} · Qty{' '}
                        <span className="tabular-nums font-medium">{s.quantity}</span> · {formatDate(s.spotted_at)}
                      </p>
                    </div>

                    <Select
                      value={s.status}
                      onChange={(e) => void handleQuickStatus(s, e.target.value as SightingStatus)}
                      className="w-auto py-1.5 text-xs font-medium"
                      aria-label={`Status for ${s.title}`}
                    >
                      {Object.entries(STATUS_LABELS).map(([k, v]) => (
                        <option key={k} value={k}>{v}</option>
                      ))}
                    </Select>
                  </div>

                  {(s.exact_spot || s.notes) && (
                    <p className="text-sm text-[#435048] mt-2 leading-relaxed">
                      {s.exact_spot && <span className="font-medium text-[#2A372F]">{s.exact_spot}: </span>}
                      {s.notes}
                    </p>
                  )}

                  <div className="flex flex-wrap items-center justify-between gap-2 mt-3 pt-3 border-t border-[#EFF2EC]">
                    <div className="flex items-center gap-2">
                      {s.status !== 'resolved' && (
                        <Button
                          size="sm"
                          variant="secondary"
                          onClick={() =>
                            navigate(
                              `/treatments?new=1&sighting_id=${s.id}${s.pest_id ? `&pest_id=${s.pest_id}` : ''}${s.room_id ? `&room_id=${s.room_id}` : ''}`
                            )
                          }
                        >
                          <SprayCan className="w-3.5 h-3.5" />
                          Start Treatment
                        </Button>
                      )}
                      {s.resolved_at && (
                        <span className="text-xs text-emerald-700 font-medium">
                          Resolved {formatDate(s.resolved_at)}
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => openEdit(s)}
                        className="p-1.5 rounded-lg text-[#5B6860] hover:bg-[#F2F4F0] hover:text-[#17211C]"
                        aria-label={`Edit ${s.title}`}
                      >
                        <Pencil className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => setDeleteTarget(s)}
                        className="p-1.5 rounded-lg text-[#5B6860] hover:bg-red-50 hover:text-red-600"
                        aria-label={`Delete ${s.title}`}
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* Create / Edit Modal */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? 'Edit Sighting' : 'Log Pest Sighting'}
        subtitle="Saved directly to SQLite with optional photo evidence."
      >
        <form onSubmit={(e) => void handleSubmit(e)} className="space-y-4">
          <Field label="Short Title" required>
            <Input
              required
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              placeholder="e.g. Ant trail behind coffee maker"
            />
          </Field>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Field label="Suspected Pest">
              <Select value={form.pest_id} onChange={(e) => setForm({ ...form, pest_id: e.target.value })}>
                <option value="">Unidentified / Unknown</option>
                {pests.map((p) => <option key={p.id} value={p.id}>{p.common_name}</option>)}
              </Select>
            </Field>
            <Field label="Room / Zone">
              <Select value={form.room_id} onChange={(e) => setForm({ ...form, room_id: e.target.value })}>
                <option value="">Unassigned</option>
                {rooms.map((r) => <option key={r.id} value={r.id}>{r.name}</option>)}
              </Select>
            </Field>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <Field label="Severity">
              <Select
                value={form.severity}
                onChange={(e) => setForm({ ...form, severity: e.target.value as RiskLevel })}
              >
                <option value="low">Low</option>
                <option value="moderate">Moderate</option>
                <option value="high">High</option>
                <option value="critical">Critical</option>
              </Select>
            </Field>
            <Field label="Status">
              <Select
                value={form.status}
                onChange={(e) => setForm({ ...form, status: e.target.value as SightingStatus })}
              >
                {Object.entries(STATUS_LABELS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
              </Select>
            </Field>
            <Field label="Quantity">
              <Input
                type="number"
                min={1}
                value={form.quantity}
                onChange={(e) => setForm({ ...form, quantity: Number(e.target.value) })}
              />
            </Field>
            <Field label="Date / Time">
              <Input
                type="datetime-local"
                value={form.spotted_at}
                onChange={(e) => setForm({ ...form, spotted_at: e.target.value })}
              />
            </Field>
          </div>

          <Field label="Exact Spot">
            <Input
              value={form.exact_spot}
              onChange={(e) => setForm({ ...form, exact_spot: e.target.value })}
              placeholder="e.g. Under sink pipe flange, northwest corner"
            />
          </Field>

          <Field label="Observation Notes">
            <Textarea
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
              placeholder="Droppings, entry crack, weather conditions, time active..."
            />
          </Field>

          <Field label="Photo Evidence (optional, max 5 MB)">
            <div className="flex flex-wrap items-center gap-3">
              <input
                ref={fileRef}
                type="file"
                accept="image/png,image/jpeg,image/webp,image/gif"
                className="hidden"
                onChange={(e) => void handlePhotoUpload(e)}
              />
              <Button
                type="button"
                variant="secondary"
                size="sm"
                loading={uploading}
                onClick={() => fileRef.current?.click()}
              >
                <Camera className="w-3.5 h-3.5" />
                {form.photo_path ? 'Replace Photo' : 'Upload Photo'}
              </Button>
              {form.photo_path && (
                <div className="relative inline-flex items-center gap-2 rounded-xl border border-[#DCE2D8] p-1 pr-2 bg-[#FAFBF9]">
                  <img
                    src={form.photo_path}
                    alt="Uploaded evidence"
                    className="w-10 h-10 rounded-lg object-cover"
                  />
                  <span className="text-xs text-[#4C5951]">Attached</span>
                  <button
                    type="button"
                    onClick={() => setForm((p) => ({ ...p, photo_path: null }))}
                    className="p-0.5 text-[#5B6860] hover:text-red-600"
                    aria-label="Remove attached photo"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}
            </div>
          </Field>

          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="secondary" onClick={() => setModalOpen(false)}>Cancel</Button>
            <Button type="submit" loading={saving}>
              {editing ? 'Save Changes' : 'Log Sighting'}
            </Button>
          </div>
        </form>
      </Modal>

      <Modal
        open={Boolean(previewPhoto)}
        onClose={() => setPreviewPhoto(null)}
        title="Evidence Photo"
        size="lg"
      >
        {previewPhoto && (
          <img src={previewPhoto} alt="Sighting evidence" className="w-full rounded-xl max-h-[65vh] object-contain bg-[#F6F7F4]" />
        )}
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Sighting"
        description={`Delete "${deleteTarget?.title}"? Any uploaded photo evidence will also be removed from disk.`}
        loading={saving}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => void handleDelete()}
      />
    </div>
  );
}
