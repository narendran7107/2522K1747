import type { IdentifyQuery, IdentifyResult } from '@shared/types';
import {
  AlertTriangle,
  CheckCircle2,
  ClipboardPlus,
  RotateCcw,
  ScanSearch,
  Sparkles,
  SprayCan,
} from 'lucide-react';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Badge, Button, Card, PageHeader, RiskBadge } from '../components/ui';
import { useToast } from '../hooks/useToast';
import { api } from '../lib/api';
import { formatLabel } from '../lib/format';

const BODY_TYPES = [
  { value: 'segmented_ant', label: 'Segmented / Ant-like' },
  { value: 'oval_flat', label: 'Oval & Flat (Roach / Bed Bug)' },
  { value: 'furry_rodent', label: 'Furry Mammal / Rodent' },
  { value: 'tiny_fly', label: 'Tiny Fly / Gnat' },
  { value: 'moth', label: 'Moth / Fuzzy Wings' },
  { value: 'spider', label: 'Spider (8 long legs)' },
  { value: 'wasp_bee', label: 'Wasp / Slender Stinging' },
  { value: 'soft_elongated', label: 'Soft / Elongated' },
  { value: 'round_beetle', label: 'Tiny Round Beetle' },
];

const SIZE_BANDS: Array<{ value: NonNullable<IdentifyQuery['size_band']>; label: string; hint: string }> = [
  { value: 'tiny', label: 'Tiny', hint: 'Under 4.5 mm (sesame seed)' },
  { value: 'small', label: 'Small', hint: '4–12 mm (apple seed / rice)' },
  { value: 'medium', label: 'Medium', hint: '12–25 mm (paperclip)' },
  { value: 'large', label: 'Large', hint: '25 mm+ (thumb or larger)' },
];

const COLORS = ['black', 'brown', 'tan', 'gray', 'red', 'white', 'silver', 'yellow'];

const LOCATIONS = [
  'kitchen',
  'pantry',
  'bathroom',
  'bedroom',
  'living_room',
  'basement',
  'garage',
  'attic',
  'window_sill',
  'exterior',
];

const SIGNS = [
  'live_bugs',
  'trails',
  'droppings',
  'sawdust',
  'mud_tubes',
  'discarded_wings',
  'webbing',
  'bites',
  'blood_spots',
  'gnaw_marks',
  'rustling_walls',
  'chewed_paper',
  'chewed_fabric',
  'flying_swarm',
  'odor',
  'nest',
  'shed_skins',
];

export function IdentifyPage() {
  const [query, setQuery] = useState<IdentifyQuery>({
    signs: [],
    has_wings: null,
  });
  const [results, setResults] = useState<IdentifyResult[] | null>(null);
  const [loading, setLoading] = useState(false);
  const [evaluatedCount, setEvaluatedCount] = useState(0);
  const navigate = useNavigate();
  const toast = useToast();

  const toggleSign = (sign: string) => {
    setQuery((prev) => {
      const current = prev.signs ?? [];
      return {
        ...prev,
        signs: current.includes(sign) ? current.filter((s) => s !== sign) : [...current, sign],
      };
    });
  };

  const handleIdentify = async () => {
    setLoading(true);
    try {
      const res = await api.pests.identify(query);
      setResults(res.matches);
      setEvaluatedCount(res.total_evaluated);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Identification failed');
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setQuery({ signs: [], has_wings: null });
    setResults(null);
  };

  const selectedCount =
    (query.body_type ? 1 : 0) +
    (query.size_band ? 1 : 0) +
    (query.color ? 1 : 0) +
    (query.has_wings !== null && query.has_wings !== undefined ? 1 : 0) +
    (query.active_time ? 1 : 0) +
    (query.location ? 1 : 0) +
    (query.signs?.length ?? 0);

  return (
    <div>
      <PageHeader
        title="Interactive Pest Identifier"
        subtitle="Select what you observed and PestPatrol scores every species in your SQLite encyclopedia."
        actions={
          <Button variant="secondary" onClick={handleReset}>
            <RotateCcw className="w-4 h-4" />
            Reset Traits
          </Button>
        }
      />

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* Input Form */}
        <Card className="p-6 xl:col-span-5 space-y-5">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-[#5B6860] mb-2">
              1. Body Shape
            </p>
            <div className="flex flex-wrap gap-1.5">
              {BODY_TYPES.map((bt) => (
                <button
                  key={bt.value}
                  onClick={() =>
                    setQuery((p) => ({
                      ...p,
                      body_type: p.body_type === bt.value ? undefined : bt.value,
                    }))
                  }
                  className={`px-3 py-1.5 rounded-xl text-xs font-medium border transition-colors ${
                    query.body_type === bt.value
                      ? 'bg-[#1B4332] text-white border-[#1B4332]'
                      : 'bg-white text-[#3D4B43] border-[#DCE2D8] hover:border-[#9EB5A6]'
                  }`}
                >
                  {bt.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-[#5B6860] mb-2">
              2. Approximate Size
            </p>
            <div className="grid grid-cols-2 gap-2">
              {SIZE_BANDS.map((sb) => (
                <button
                  key={sb.value}
                  onClick={() =>
                    setQuery((p) => ({
                      ...p,
                      size_band: p.size_band === sb.value ? undefined : sb.value,
                    }))
                  }
                  className={`text-left px-3 py-2 rounded-xl border transition-colors ${
                    query.size_band === sb.value
                      ? 'bg-[#EFF6F2] border-[#1B4332] text-[#1B4332]'
                      : 'bg-white border-[#DCE2D8] text-[#3D4B43] hover:border-[#9EB5A6]'
                  }`}
                >
                  <div className="text-xs font-semibold">{sb.label}</div>
                  <div className="text-[11px] opacity-80">{sb.hint}</div>
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-[#5B6860] mb-2">
                3. Primary Color
              </p>
              <div className="flex flex-wrap gap-1.5">
                {COLORS.map((color) => (
                  <button
                    key={color}
                    onClick={() =>
                      setQuery((p) => ({ ...p, color: p.color === color ? undefined : color }))
                    }
                    className={`px-2.5 py-1 rounded-lg text-xs font-medium border capitalize transition-colors ${
                      query.color === color
                        ? 'bg-[#1B4332] text-white border-[#1B4332]'
                        : 'bg-white text-[#3D4B43] border-[#DCE2D8] hover:border-[#9EB5A6]'
                    }`}
                  >
                    {color}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-[#5B6860] mb-2">
                4. Wings & Activity
              </p>
              <div className="flex gap-1.5 mb-2">
                {[
                  { val: true, label: 'Wings' },
                  { val: false, label: 'Wingless' },
                  { val: null, label: 'Unsure' },
                ].map((opt) => (
                  <button
                    key={opt.label}
                    onClick={() => setQuery((p) => ({ ...p, has_wings: opt.val }))}
                    className={`flex-1 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
                      query.has_wings === opt.val
                        ? 'bg-[#1B4332] text-white border-[#1B4332]'
                        : 'bg-white text-[#3D4B43] border-[#DCE2D8]'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
              <div className="flex gap-1.5">
                {['day', 'dusk', 'night'].map((time) => (
                  <button
                    key={time}
                    onClick={() =>
                      setQuery((p) => ({
                        ...p,
                        active_time: p.active_time === time ? undefined : time,
                      }))
                    }
                    className={`flex-1 py-1.5 rounded-lg text-xs font-medium border capitalize transition-colors ${
                      query.active_time === time
                        ? 'bg-[#EFF6F2] text-[#1B4332] border-[#1B4332]'
                        : 'bg-white text-[#3D4B43] border-[#DCE2D8]'
                    }`}
                  >
                    {time}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-[#5B6860] mb-2">
              5. Where Found
            </p>
            <div className="flex flex-wrap gap-1.5">
              {LOCATIONS.map((loc) => (
                <button
                  key={loc}
                  onClick={() =>
                    setQuery((p) => ({ ...p, location: p.location === loc ? undefined : loc }))
                  }
                  className={`px-2.5 py-1 rounded-lg text-xs font-medium border transition-colors ${
                    query.location === loc
                      ? 'bg-[#1B4332] text-white border-[#1B4332]'
                      : 'bg-white text-[#3D4B43] border-[#DCE2D8] hover:border-[#9EB5A6]'
                  }`}
                >
                  {formatLabel(loc)}
                </button>
              ))}
            </div>
          </div>

          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-[#5B6860] mb-2">
              6. Signs or Evidence (multi-select)
            </p>
            <div className="flex flex-wrap gap-1.5">
              {SIGNS.map((sign) => {
                const active = query.signs?.includes(sign);
                return (
                  <button
                    key={sign}
                    onClick={() => toggleSign(sign)}
                    className={`px-2.5 py-1 rounded-lg text-xs font-medium border transition-colors ${
                      active
                        ? 'bg-[#EFF6F2] text-[#1B4332] border-[#2D6A4F]'
                        : 'bg-white text-[#4C5951] border-[#DCE2D8] hover:border-[#9EB5A6]'
                    }`}
                  >
                    {formatLabel(sign)}
                  </button>
                );
              })}
            </div>
          </div>

          <Button onClick={() => void handleIdentify()} loading={loading} className="w-full py-2.5">
            <ScanSearch className="w-4 h-4" />
            Identify Matches ({selectedCount} trait{selectedCount === 1 ? '' : 's'} selected)
          </Button>
        </Card>

        {/* Results Pane */}
        <div className="xl:col-span-7 space-y-4">
          {!results ? (
            <Card className="p-10 text-center flex flex-col items-center justify-center">
              <div className="w-14 h-14 rounded-2xl bg-[#EFF6F2] text-[#2D6A4F] flex items-center justify-center mb-3">
                <Sparkles className="w-7 h-7" />
              </div>
              <h2 className="text-lg font-semibold text-[#17211C]">Ready to analyze traits</h2>
              <p className="text-sm text-[#5B6860] mt-1.5 max-w-md">
                Pick as few or as many traits as you noticed—body shape, location, droppings, or
                sawdust—and click <strong>Identify Matches</strong> for ranked candidates with DIY
                and safety advice.
              </p>
            </Card>
          ) : (
            <>
              <div className="flex items-center justify-between px-1">
                <h2 className="text-sm font-semibold text-[#3D4B43]">
                  Top matches from {evaluatedCount} cataloged household pests
                </h2>
                <span className="text-xs text-[#66736B]">Ranked by weighted trait confidence</span>
              </div>

              {results.map((item, idx) => (
                <Card
                  key={item.pest.id}
                  className={`p-5 ${idx === 0 ? 'ring-2 ring-[#2D6A4F]/30 border-[#B2D7C2]' : ''}`}
                >
                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        {idx === 0 && (
                          <Badge className="bg-[#1B4332] text-white">Best Match</Badge>
                        )}
                        <h3 className="text-lg font-bold text-[#17211C]">{item.pest.common_name}</h3>
                        <RiskBadge level={item.pest.risk_level} />
                      </div>
                      <p className="text-xs italic text-[#66736B] mt-0.5">
                        {item.pest.scientific_name} · {item.pest.size_label} · {item.pest.legs_label}
                      </p>
                    </div>

                    <div className="sm:text-right shrink-0">
                      <div className="text-2xl font-bold text-[#1B4332] tabular-nums">
                        {item.confidence}%
                      </div>
                      <div className="text-[11px] text-[#66736B]">confidence</div>
                    </div>
                  </div>

                  <p className="text-sm text-[#435048] mt-3 leading-relaxed">
                    {item.pest.description}
                  </p>

                  {item.matched_traits.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 mt-3">
                      {item.matched_traits.map((m) => (
                        <span
                          key={m}
                          className="inline-flex items-center gap-1 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200/80 px-2.5 py-0.5 text-[11px] font-medium"
                        >
                          <CheckCircle2 className="w-3 h-3" />
                          {m}
                        </span>
                      ))}
                    </div>
                  )}

                  {idx === 0 && (
                    <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-3">
                      <div className="p-3 rounded-xl bg-[#F7FAF8] border border-[#E1EAE3]">
                        <p className="text-xs font-semibold text-[#1B4332] mb-1.5">
                          Recommended DIY Actions
                        </p>
                        <ul className="space-y-1 text-xs text-[#3D4B43] list-disc pl-4">
                          {item.pest.diy_treatments.map((step) => (
                            <li key={step}>{step}</li>
                          ))}
                        </ul>
                      </div>
                      <div className="p-3 rounded-xl bg-amber-50/70 border border-amber-200/70">
                        <p className="text-xs font-semibold text-amber-900 mb-1.5 flex items-center gap-1">
                          <AlertTriangle className="w-3.5 h-3.5" />
                          When to Call a Pro
                        </p>
                        <p className="text-xs text-amber-900/90 leading-relaxed">
                          {item.pest.when_to_call_pro}
                        </p>
                        <p className="text-[11px] text-amber-800 mt-2">
                          <strong>Health/Damage:</strong> {item.pest.damage_summary}
                        </p>
                      </div>
                    </div>
                  )}

                  <div className="flex flex-wrap items-center gap-2 mt-4 pt-3 border-t border-[#EFF2EC]">
                    <Button
                      size="sm"
                      onClick={() =>
                        navigate(
                          `/sightings?new=1&pest_id=${item.pest.id}&title=${encodeURIComponent(
                            `${item.pest.common_name} sighting`
                          )}`
                        )
                      }
                    >
                      <ClipboardPlus className="w-3.5 h-3.5" />
                      Log Sighting
                    </Button>
                    <Button
                      size="sm"
                      variant="secondary"
                      onClick={() =>
                        navigate(`/treatments?new=1&pest_id=${item.pest.id}`)
                      }
                    >
                      <SprayCan className="w-3.5 h-3.5" />
                      Plan Treatment
                    </Button>
                  </div>
                </Card>
              ))}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
