import type { Pest, PestCategory, RiskLevel } from '@shared/types';
import {
  AlertTriangle,
  BookOpen,
  Plus,
  Search,
  ShieldCheck,
  Trash2,
} from 'lucide-react';
import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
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
import { formatLabel, PEST_CATEGORY_LABELS } from '../lib/format';

export function EncyclopediaPage() {
  const [pests, setPests] = useState<Pest[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [risk, setRisk] = useState('');
  const [selected, setSelected] = useState<Pest | null>(null);
  const [addOpen, setAddOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<Pest | null>(null);
  const [saving, setSaving] = useState(false);
  const navigate = useNavigate();
  const toast = useToast();

  const [form, setForm] = useState({
    common_name: '',
    scientific_name: '',
    category: 'insect' as PestCategory,
    risk_level: 'moderate' as RiskLevel,
    description: '',
    size_label: '5–10 mm',
    damage_summary: '',
    diy_text: '',
    prevention_text: '',
    when_to_call_pro: '',
  });

  const load = useCallback(async () => {
    try {
      const list = await api.pests.list({ search, category, risk });
      setPests(list);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to load pest guide');
    } finally {
      setLoading(false);
    }
  }, [search, category, risk, toast]);

  useEffect(() => {
    const timer = window.setTimeout(() => void load(), 150);
    return () => window.clearTimeout(timer);
  }, [load]);

  const handleCreate = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await api.pests.create({
        common_name: form.common_name,
        scientific_name: form.scientific_name,
        category: form.category,
        risk_level: form.risk_level,
        description: form.description,
        size_label: form.size_label,
        damage_summary: form.damage_summary,
        diy_treatments: form.diy_text.split('\n').map((l) => l.trim()).filter(Boolean),
        prevention_tips: form.prevention_text.split('\n').map((l) => l.trim()).filter(Boolean),
        when_to_call_pro: form.when_to_call_pro,
      });
      toast.success(`Added "${form.common_name}" to your pest guide.`);
      setAddOpen(false);
      setForm({
        common_name: '',
        scientific_name: '',
        category: 'insect',
        risk_level: 'moderate',
        description: '',
        size_label: '5–10 mm',
        damage_summary: '',
        diy_text: '',
        prevention_text: '',
        when_to_call_pro: '',
      });
      await load();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Could not add custom pest');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setSaving(true);
    try {
      await api.pests.remove(deleteTarget.id);
      toast.success(`Removed "${deleteTarget.common_name}".`);
      setDeleteTarget(null);
      setSelected(null);
      await load();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Could not delete pest');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div>
      <PageHeader
        title="Household Pest Guide"
        subtitle="Reference library with identification traits, DIY treatments, health notes, and prevention steps."
        actions={
          <Button onClick={() => setAddOpen(true)}>
            <Plus className="w-4 h-4" />
            Add Custom Entry
          </Button>
        }
      />

      <Card className="p-4 mb-5 flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-[#7D8A82] absolute left-3 top-1/2 -translate-y-1/2" />
          <Input
            placeholder="Search by name, scientific name, or evidence (e.g. sawdust, bites)..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9"
          />
        </div>
        <Select value={category} onChange={(e) => setCategory(e.target.value)} className="sm:w-44">
          <option value="">All Categories</option>
          {Object.entries(PEST_CATEGORY_LABELS).map(([k, v]) => (
            <option key={k} value={k}>{v}</option>
          ))}
        </Select>
        <Select value={risk} onChange={(e) => setRisk(e.target.value)} className="sm:w-36">
          <option value="">All Risks</option>
          <option value="critical">Critical</option>
          <option value="high">High</option>
          <option value="moderate">Moderate</option>
          <option value="low">Low</option>
        </Select>
      </Card>

      {loading ? (
        <Spinner />
      ) : pests.length === 0 ? (
        <EmptyState
          icon={<BookOpen className="w-6 h-6" />}
          title="No matching pests found"
          description="Try broadening your search keywords or add a custom regional pest entry."
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {pests.map((pest) => (
            <Card
              key={pest.id}
              className="p-5 flex flex-col hover:border-[#B2C7B9] transition-colors"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <h3 className="text-base font-bold text-[#17211C]">{pest.common_name}</h3>
                    {pest.is_custom && (
                      <Badge className="bg-slate-100 text-slate-700">Custom</Badge>
                    )}
                  </div>
                  <p className="text-xs italic text-[#66736B] mt-0.5">{pest.scientific_name || 'Local entry'}</p>
                </div>
                <RiskBadge level={pest.risk_level} />
              </div>

              <div className="flex flex-wrap gap-1.5 mt-3">
                <Badge className="bg-[#EFF6F2] text-[#1B4332]">
                  {PEST_CATEGORY_LABELS[pest.category]}
                </Badge>
                <Badge className="bg-[#F2F4F0] text-[#4C5951]">{pest.size_label}</Badge>
              </div>

              <p className="text-sm text-[#4C5951] mt-3 line-clamp-3 flex-1">{pest.description}</p>

              <div className="flex items-center justify-between gap-2 mt-4 pt-3 border-t border-[#EFF2EC]">
                <span className="text-xs text-[#66736B] truncate">
                  {pest.common_locations.slice(0, 3).map(formatLabel).join(', ') || 'General indoor'}
                </span>
                <Button size="sm" variant="secondary" onClick={() => setSelected(pest)}>
                  View Guide
                </Button>
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* Pest Detail Modal */}
      <Modal
        open={Boolean(selected)}
        onClose={() => setSelected(null)}
        title={selected?.common_name ?? ''}
        subtitle={selected ? `${selected.scientific_name} · ${selected.size_label} · ${selected.legs_label}` : ''}
        size="xl"
      >
        {selected && (
          <div className="space-y-5">
            <div className="flex flex-wrap items-center gap-2">
              <RiskBadge level={selected.risk_level} />
              <Badge className="bg-[#EFF6F2] text-[#1B4332]">
                {PEST_CATEGORY_LABELS[selected.category]}
              </Badge>
              {selected.signs.map((s) => (
                <Badge key={s} className="bg-[#F4F5F2] text-[#4C5951]">{formatLabel(s)}</Badge>
              ))}
            </div>

            <p className="text-sm text-[#3D4B43] leading-relaxed">{selected.description}</p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="p-4 rounded-xl bg-[#F6FAF7] border border-[#DCE8DF]">
                <h4 className="text-xs font-semibold uppercase tracking-wide text-[#1B4332] mb-2">
                  DIY Treatment Steps
                </h4>
                <ul className="space-y-1.5 text-sm text-[#324038] list-disc pl-4">
                  {selected.diy_treatments.map((item) => <li key={item}>{item}</li>)}
                </ul>
              </div>
              <div className="p-4 rounded-xl bg-[#F9FAF8] border border-[#E4E7E0]">
                <h4 className="text-xs font-semibold uppercase tracking-wide text-[#3D4B43] mb-2 flex items-center gap-1.5">
                  <ShieldCheck className="w-3.5 h-3.5 text-[#2D6A4F]" />
                  Prevention Checklist
                </h4>
                <ul className="space-y-1.5 text-sm text-[#324038] list-disc pl-4">
                  {selected.prevention_tips.map((item) => <li key={item}>{item}</li>)}
                </ul>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
              <div className="p-3.5 rounded-xl bg-amber-50/70 border border-amber-200/80">
                <p className="text-xs font-semibold text-amber-900 mb-1 flex items-center gap-1">
                  <AlertTriangle className="w-3.5 h-3.5" /> When to Call a Professional
                </p>
                <p className="text-xs text-amber-900/90 leading-relaxed">
                  {selected.when_to_call_pro || 'Monitor activity and consult a licensed pro if infestation persists.'}
                </p>
              </div>
              <div className="p-3.5 rounded-xl bg-rose-50/60 border border-rose-200/70">
                <p className="text-xs font-semibold text-rose-900 mb-1">Health & Structural Impact</p>
                <p className="text-xs text-rose-900/90 leading-relaxed">
                  {selected.damage_summary} {selected.health_risks}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-[#EAEDE7]">
              <div className="flex gap-2">
                <Button
                  size="sm"
                  onClick={() => navigate(`/sightings?new=1&pest_id=${selected.id}`)}
                >
                  Log Sighting
                </Button>
                <Button
                  size="sm"
                  variant="secondary"
                  onClick={() => navigate(`/treatments?new=1&pest_id=${selected.id}`)}
                >
                  Create Treatment Plan
                </Button>
              </div>
              {selected.is_custom && (
                <Button size="sm" variant="danger" onClick={() => setDeleteTarget(selected)}>
                  <Trash2 className="w-3.5 h-3.5" />
                  Delete
                </Button>
              )}
            </div>
          </div>
        )}
      </Modal>

      {/* Add Custom Pest Modal */}
      <Modal
        open={addOpen}
        onClose={() => setAddOpen(false)}
        title="Add Custom Pest Entry"
        subtitle="Add a regional pest to your local SQLite encyclopedia."
      >
        <form onSubmit={(e) => void handleCreate(e)} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Field label="Common Name" required>
              <Input
                required
                value={form.common_name}
                onChange={(e) => setForm({ ...form, common_name: e.target.value })}
                placeholder="e.g. Boxelder Bug"
              />
            </Field>
            <Field label="Scientific Name">
              <Input
                value={form.scientific_name}
                onChange={(e) => setForm({ ...form, scientific_name: e.target.value })}
                placeholder="e.g. Boisea trivittata"
              />
            </Field>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <Field label="Category" required>
              <Select
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value as PestCategory })}
              >
                {Object.entries(PEST_CATEGORY_LABELS).map(([k, v]) => (
                  <option key={k} value={k}>{v}</option>
                ))}
              </Select>
            </Field>
            <Field label="Risk Level" required>
              <Select
                value={form.risk_level}
                onChange={(e) => setForm({ ...form, risk_level: e.target.value as RiskLevel })}
              >
                <option value="low">Low</option>
                <option value="moderate">Moderate</option>
                <option value="high">High</option>
                <option value="critical">Critical</option>
              </Select>
            </Field>
            <Field label="Size Label">
              <Input
                value={form.size_label}
                onChange={(e) => setForm({ ...form, size_label: e.target.value })}
              />
            </Field>
          </div>
          <Field label="Description" required>
            <Textarea
              required
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              placeholder="Appearance, habits, and where it gathers..."
            />
          </Field>
          <Field label="DIY Treatments (one per line)">
            <Textarea
              value={form.diy_text}
              onChange={(e) => setForm({ ...form, diy_text: e.target.value })}
              placeholder="Vacuum visible bugs&#10;Seal sunny window cracks"
            />
          </Field>
          <Field label="Prevention Tips (one per line)">
            <Textarea
              value={form.prevention_text}
              onChange={(e) => setForm({ ...form, prevention_text: e.target.value })}
            />
          </Field>
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="secondary" onClick={() => setAddOpen(false)}>Cancel</Button>
            <Button type="submit" loading={saving}>Save Entry</Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Custom Pest"
        description={`Delete "${deleteTarget?.common_name}"? Existing sightings referencing it will remain and become Unidentified.`}
        loading={saving}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => void handleDelete()}
      />
    </div>
  );
}
