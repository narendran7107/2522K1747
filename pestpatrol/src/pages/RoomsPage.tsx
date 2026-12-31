import type { Room } from '@shared/types';
import { ArrowRight, Home, Pencil, Plus, Trash2 } from 'lucide-react';
import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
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

const FLOORS = ['Lower Level', 'Ground Floor', 'Second Floor', 'Upper Level', 'Outdoor'];
const ZONE_TYPES = ['Food & Prep', 'Storage', 'Living', 'Sleeping', 'Wet Zone', 'Utility', 'Exterior'];

export function RoomsPage() {
  const [rooms, setRooms] = useState<Room[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Room | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Room | null>(null);
  const [saving, setSaving] = useState(false);
  const toast = useToast();

  const [form, setForm] = useState({
    name: '',
    floor: 'Ground Floor',
    zone_type: 'Living',
    notes: '',
  });

  const load = useCallback(async () => {
    try {
      setRooms(await api.rooms.list());
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to load rooms');
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    void load();
  }, [load]);

  const openNew = () => {
    setEditing(null);
    setForm({ name: '', floor: 'Ground Floor', zone_type: 'Living', notes: '' });
    setModalOpen(true);
  };

  const openEdit = (room: Room) => {
    setEditing(room);
    setForm({
      name: room.name,
      floor: room.floor,
      zone_type: room.zone_type,
      notes: room.notes,
    });
    setModalOpen(true);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (editing) {
        await api.rooms.update(editing.id, form);
        toast.success(`Updated "${form.name}".`);
      } else {
        await api.rooms.create(form);
        toast.success(`Added zone "${form.name}".`);
      }
      setModalOpen(false);
      await load();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Could not save room');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setSaving(true);
    try {
      await api.rooms.remove(deleteTarget.id);
      toast.success(`Deleted "${deleteTarget.name}".`);
      setDeleteTarget(null);
      await load();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Could not delete room');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div>
      <PageHeader
        title="Rooms & Home Zones"
        subtitle="Track pest risk score, open sightings, treatments, and overdue checks per zone."
        actions={
          <Button onClick={openNew}>
            <Plus className="w-4 h-4" />
            Add Zone
          </Button>
        }
      />

      {loading ? (
        <Spinner />
      ) : rooms.length === 0 ? (
        <EmptyState
          icon={<Home className="w-6 h-6" />}
          title="No zones defined yet"
          description="Add rooms like Kitchen, Basement, Pantry, or Exterior Perimeter to track pest activity by area."
          action={<Button onClick={openNew}>Add First Zone</Button>}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {rooms.map((room) => (
            <Card key={room.id} className="p-5 flex flex-col">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h3 className="text-base font-bold text-[#17211C]">{room.name}</h3>
                  <p className="text-xs text-[#66736B] mt-0.5">
                    {room.floor} · {room.zone_type}
                  </p>
                </div>
                <RiskBadge level={room.risk_level ?? 'low'} />
              </div>

              {room.notes && (
                <p className="text-xs text-[#536159] mt-2.5 leading-relaxed">{room.notes}</p>
              )}

              <div className="grid grid-cols-3 gap-2 mt-4">
                <div className="rounded-xl bg-[#F8F9F7] border border-[#EAEDE7] p-2.5 text-center">
                  <div className="text-lg font-bold text-[#17211C] tabular-nums">
                    {room.open_sightings ?? 0}
                  </div>
                  <div className="text-[11px] text-[#66736B]">Open</div>
                </div>
                <div className="rounded-xl bg-[#F8F9F7] border border-[#EAEDE7] p-2.5 text-center">
                  <div className="text-lg font-bold text-[#17211C] tabular-nums">
                    {room.active_treatments ?? 0}
                  </div>
                  <div className="text-[11px] text-[#66736B]">Treating</div>
                </div>
                <div className="rounded-xl bg-[#F8F9F7] border border-[#EAEDE7] p-2.5 text-center">
                  <div
                    className={`text-lg font-bold tabular-nums ${
                      (room.overdue_tasks ?? 0) > 0 ? 'text-red-600' : 'text-[#17211C]'
                    }`}
                  >
                    {room.overdue_tasks ?? 0}/{room.pending_tasks ?? 0}
                  </div>
                  <div className="text-[11px] text-[#66736B]">Overdue</div>
                </div>
              </div>

              <div className="flex items-center justify-between gap-2 mt-4 pt-3 border-t border-[#EFF2EC]">
                <Link
                  to={`/sightings?room_id=${room.id}`}
                  className="text-xs font-medium text-[#2D6A4F] hover:underline flex items-center gap-1"
                >
                  View sightings <ArrowRight className="w-3 h-3" />
                </Link>
                <div className="flex items-center gap-1">
                  <button
                    onClick={() => openEdit(room)}
                    className="p-1.5 rounded-lg text-[#5B6860] hover:bg-[#F2F4F0] hover:text-[#17211C]"
                    aria-label={`Edit ${room.name}`}
                  >
                    <Pencil className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => setDeleteTarget(room)}
                    className="p-1.5 rounded-lg text-[#5B6860] hover:bg-red-50 hover:text-red-600"
                    aria-label={`Delete ${room.name}`}
                  >
                    <Trash2 className="w-3.5 h-3.5" />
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
        title={editing ? 'Edit Zone' : 'Add Home Zone'}
        subtitle="Zones organize sightings, treatment plans, and seasonal prevention checks."
      >
        <form onSubmit={(e) => void handleSubmit(e)} className="space-y-4">
          <Field label="Zone Name" required>
            <Input
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="e.g. Laundry Room"
            />
          </Field>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Field label="Floor / Level" required>
              <Select value={form.floor} onChange={(e) => setForm({ ...form, floor: e.target.value })}>
                {FLOORS.map((f) => <option key={f} value={f}>{f}</option>)}
              </Select>
            </Field>
            <Field label="Zone Type" required>
              <Select value={form.zone_type} onChange={(e) => setForm({ ...form, zone_type: e.target.value })}>
                {ZONE_TYPES.map((z) => <option key={z} value={z}>{z}</option>)}
              </Select>
            </Field>
          </div>
          <Field label="Inspection Notes">
            <Textarea
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
              placeholder="Entry points, plumbing, storage details..."
            />
          </Field>
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="secondary" onClick={() => setModalOpen(false)}>Cancel</Button>
            <Button type="submit" loading={saving}>{editing ? 'Save Changes' : 'Add Zone'}</Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Zone"
        description={`Delete "${deleteTarget?.name}"? Associated sightings, treatments, and tasks will remain intact without a room link.`}
        loading={saving}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => void handleDelete()}
      />
    </div>
  );
}
