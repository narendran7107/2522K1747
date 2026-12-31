export type PestCategory =
  | 'insect'
  | 'rodent'
  | 'arachnid'
  | 'wood_destroying'
  | 'pantry'
  | 'flying';

export type RiskLevel = 'low' | 'moderate' | 'high' | 'critical';

export type SightingStatus = 'open' | 'investigating' | 'treating' | 'resolved';

export type TreatmentMethod =
  | 'eco_natural'
  | 'trap_mechanical'
  | 'bait_gel'
  | 'spray_chemical'
  | 'exclusion_sealing'
  | 'professional';

export type TreatmentStatus = 'planned' | 'active' | 'completed' | 'discontinued';

export type PreventionCategory =
  | 'sanitation'
  | 'exclusion'
  | 'moisture'
  | 'storage'
  | 'exterior'
  | 'monitoring';

export type PreventionFrequency =
  | 'weekly'
  | 'monthly'
  | 'quarterly'
  | 'seasonal'
  | 'annual'
  | 'once';

export type Season = 'spring' | 'summer' | 'fall' | 'winter' | 'year_round';

export interface Pest {
  id: number;
  slug: string;
  common_name: string;
  scientific_name: string;
  category: PestCategory;
  risk_level: RiskLevel;
  description: string;
  body_type: string;
  size_mm_min: number;
  size_mm_max: number;
  size_label: string;
  colors: string[];
  has_wings: boolean;
  legs_label: string;
  active_time: string[];
  common_locations: string[];
  signs: string[];
  damage_summary: string;
  health_risks: string;
  diy_treatments: string[];
  prevention_tips: string[];
  when_to_call_pro: string;
  is_custom: boolean;
  created_at: string;
}

export interface IdentifyQuery {
  body_type?: string;
  size_band?: 'tiny' | 'small' | 'medium' | 'large';
  color?: string;
  has_wings?: boolean | null;
  active_time?: string;
  location?: string;
  signs?: string[];
}

export interface IdentifyResult {
  pest: Pest;
  score: number;
  confidence: number;
  matched_traits: string[];
  missing_traits: string[];
}

export interface Room {
  id: number;
  name: string;
  floor: string;
  zone_type: string;
  notes: string;
  created_at: string;
  // Computed live stats
  open_sightings?: number;
  active_treatments?: number;
  pending_tasks?: number;
  overdue_tasks?: number;
  risk_level?: RiskLevel;
  risk_score?: number;
}

export interface Sighting {
  id: number;
  pest_id: number | null;
  pest_name?: string | null;
  pest_category?: PestCategory | null;
  room_id: number | null;
  room_name?: string | null;
  title: string;
  severity: RiskLevel;
  status: SightingStatus;
  quantity: number;
  exact_spot: string;
  notes: string;
  photo_path: string | null;
  spotted_at: string;
  resolved_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface Treatment {
  id: number;
  pest_id: number | null;
  pest_name?: string | null;
  room_id: number | null;
  room_name?: string | null;
  sighting_id: number | null;
  sighting_title?: string | null;
  name: string;
  method: TreatmentMethod;
  product_name: string;
  active_ingredient: string;
  status: TreatmentStatus;
  pet_safe: boolean;
  child_safe: boolean;
  safety_warnings: string[];
  cost: number;
  applied_at: string | null;
  follow_up_date: string | null;
  effectiveness_rating: number | null;
  instructions: string;
  outcome_notes: string;
  created_at: string;
  updated_at: string;
}

export interface PreventionTask {
  id: number;
  room_id: number | null;
  room_name?: string | null;
  target_pest_id: number | null;
  target_pest_name?: string | null;
  title: string;
  description: string;
  category: PreventionCategory;
  frequency: PreventionFrequency;
  season: Season;
  priority: RiskLevel;
  due_date: string;
  last_completed_at: string | null;
  completed_count: number;
  is_active: boolean;
  is_overdue?: boolean;
  is_due_soon?: boolean;
  created_at: string;
  updated_at: string;
}

export interface PreventionLog {
  id: number;
  task_id: number;
  task_title?: string;
  completed_at: string;
  notes: string;
}

export interface HouseholdSettings {
  id: number;
  home_name: string;
  home_type: string;
  climate_zone: string;
  square_feet: number;
  has_pets: boolean;
  has_children: boolean;
  currency: string;
  updated_at: string;
}

export interface DashboardSummary {
  protection_score: number;
  score_label: string;
  open_sightings: number;
  critical_sightings: number;
  active_treatments: number;
  total_treatment_spend: number;
  overdue_tasks: number;
  due_soon_tasks: number;
  completed_tasks_30d: number;
  monthly_trend: Array<{
    month: string;
    sightings: number;
    resolved: number;
    treatments: number;
  }>;
  category_breakdown: Array<{
    category: string;
    count: number;
  }>;
  hotspots: Array<{
    room_id: number;
    room_name: string;
    floor: string;
    open_sightings: number;
    active_treatments: number;
    risk_score: number;
    risk_level: RiskLevel;
  }>;
  recent_sightings: Sighting[];
  urgent_tasks: PreventionTask[];
  active_treatment_list: Treatment[];
}

export interface ApiError {
  error: string;
  details?: unknown;
}
