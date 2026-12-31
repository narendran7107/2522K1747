import {
  Baby,
  Database,
  Download,
  PawPrint,
  RotateCcw,
  Save,
} from 'lucide-react';
import { useEffect, useState, type FormEvent } from 'react';
import {
  Button,
  Card,
  ConfirmDialog,
  Field,
  Input,
  PageHeader,
  Select,
  Spinner,
} from '../components/ui';
import { useSettings } from '../hooks/useSettings';
import { useToast } from '../hooks/useToast';
import { api } from '../lib/api';

const HOME_TYPES = ['Single-Family House', 'Townhouse', 'Apartment / Condo', 'Duplex', 'Cabin / Rural'];
const CLIMATE_ZONES = ['Temperate', 'Humid Subtropical', 'Dry / Arid', 'Cold / Continental', 'Tropical', 'Coastal'];
const CURRENCIES = ['USD', 'EUR', 'GBP', 'CAD', 'AUD', 'INR'];

export function SettingsPage() {
  const { settings, loading, setSettings, refreshSettings } = useSettings();
  const [saving, setSaving] = useState(false);
  const [resetOpen, setResetOpen] = useState(false);
  const [resetting, setResetting] = useState(false);
  const toast = useToast();

  const [form, setForm] = useState({
    home_name: '',
    home_type: 'Single-Family House',
    climate_zone: 'Temperate',
    square_feet: 2000,
    has_pets: true,
    has_children: true,
    currency: 'USD',
  });

  useEffect(() => {
    if (settings) {
      setForm({
        home_name: settings.home_name,
        home_type: settings.home_type,
        climate_zone: settings.climate_zone,
        square_feet: settings.square_feet,
        has_pets: settings.has_pets,
        has_children: settings.has_children,
        currency: settings.currency,
      });
    }
  }, [settings]);

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const updated = await api.settings.update({
        ...form,
        square_feet: Number(form.square_feet) || 1000,
      });
      setSettings(updated);
      toast.success('Household settings saved. Safety warnings updated across PestPatrol.');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to save settings');
    } finally {
      setSaving(false);
    }
  };

  const handleResetDb = async () => {
    setResetting(true);
    try {
      await api.settings.reset();
      await refreshSettings();
      setResetOpen(false);
      toast.success('SQLite database reset and sample household data restored.');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Reset failed');
    } finally {
      setResetting(false);
    }
  };

  if (loading) return <Spinner />;

  return (
    <div className="max-w-3xl">
      <PageHeader
        title="Household Settings & Data"
        subtitle="Configure home details, safety alert preferences, SQLite backups, and demo reset."
      />

      <Card className="p-6 mb-6">
        <h2 className="text-base font-semibold text-[#17211C] mb-1">Property & Safety Profile</h2>
        <p className="text-xs text-[#66736B] mb-5">
          Toggling pets or children immediately activates or clears warning banners on treatment plans.
        </p>

        <form onSubmit={(e) => void handleSave(e)} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Field label="Home Name" required>
              <Input
                required
                value={form.home_name}
                onChange={(e) => setForm({ ...form, home_name: e.target.value })}
              />
            </Field>
            <Field label="Property Type">
              <Select value={form.home_type} onChange={(e) => setForm({ ...form, home_type: e.target.value })}>
                {HOME_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
              </Select>
            </Field>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <Field label="Climate Zone">
              <Select value={form.climate_zone} onChange={(e) => setForm({ ...form, climate_zone: e.target.value })}>
                {CLIMATE_ZONES.map((z) => <option key={z} value={z}>{z}</option>)}
              </Select>
            </Field>
            <Field label="Square Footage">
              <Input
                type="number"
                min={100}
                value={form.square_feet}
                onChange={(e) => setForm({ ...form, square_feet: Number(e.target.value) })}
              />
            </Field>
            <Field label="Currency">
              <Select value={form.currency} onChange={(e) => setForm({ ...form, currency: e.target.value })}>
                {CURRENCIES.map((c) => <option key={c} value={c}>{c}</option>)}
              </Select>
            </Field>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
            <label className="flex items-start gap-3 p-4 rounded-xl border border-[#DCE2D8] bg-[#FAFBF9] cursor-pointer">
              <input
                type="checkbox"
                checked={form.has_pets}
                onChange={(e) => setForm({ ...form, has_pets: e.target.checked })}
                className="w-4 h-4 mt-0.5 accent-[#1B4332]"
              />
              <div>
                <div className="text-sm font-medium text-[#17211C] flex items-center gap-1.5">
                  <PawPrint className="w-4 h-4 text-amber-700" />
                  Pets live in this home
                </div>
                <p className="text-xs text-[#66736B] mt-0.5">
                  Flags any non-pet-safe bait, trap, or spray in Treatments and Dashboard.
                </p>
              </div>
            </label>

            <label className="flex items-start gap-3 p-4 rounded-xl border border-[#DCE2D8] bg-[#FAFBF9] cursor-pointer">
              <input
                type="checkbox"
                checked={form.has_children}
                onChange={(e) => setForm({ ...form, has_children: e.target.checked })}
                className="w-4 h-4 mt-0.5 accent-[#1B4332]"
              />
              <div>
                <div className="text-sm font-medium text-[#17211C] flex items-center gap-1.5">
                  <Baby className="w-4 h-4 text-sky-700" />
                  Children live or visit regularly
                </div>
                <p className="text-xs text-[#66736B] mt-0.5">
                  Warns whenever a treatment requires restricted access or storage locks.
                </p>
              </div>
            </label>
          </div>

          <div className="pt-2">
            <Button type="submit" loading={saving}>
              <Save className="w-4 h-4" />
              Save Settings
            </Button>
          </div>
        </form>
      </Card>

      <Card className="p-6">
        <div className="flex items-center gap-2 mb-1">
          <Database className="w-4 h-4 text-[#2D6A4F]" />
          <h2 className="text-base font-semibold text-[#17211C]">SQLite Storage & Backups</h2>
        </div>
        <p className="text-xs text-[#66736B] mb-4">
          All sightings, treatments, rooms, encyclopedia entries, and prevention logs are persisted locally in SQLite.
        </p>

        <div className="flex flex-wrap gap-3">
          <a href={api.settings.exportJsonUrl()} download>
            <Button variant="secondary">
              <Download className="w-4 h-4" />
              Download Full Backup (JSON)
            </Button>
          </a>
          <a href={api.sightings.exportCsvUrl()} download>
            <Button variant="secondary">
              <Download className="w-4 h-4" />
              Export Sightings (CSV)
            </Button>
          </a>
          <Button variant="danger" onClick={() => setResetOpen(true)}>
            <RotateCcw className="w-4 h-4" />
            Reset Demo Data
          </Button>
        </div>
      </Card>

      <ConfirmDialog
        open={resetOpen}
        title="Reset SQLite Database?"
        description="This will replace all current rooms, sightings, treatments, prevention tasks, and custom pests with the fresh PestPatrol sample dataset."
        confirmLabel="Reset & Reseed"
        loading={resetting}
        onClose={() => setResetOpen(false)}
        onConfirm={() => void handleResetDb()}
      />
    </div>
  );
}
