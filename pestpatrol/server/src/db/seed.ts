import type { DatabaseSync } from 'node:sqlite';

interface PestSeed {
  slug: string;
  common_name: string;
  scientific_name: string;
  category: string;
  risk_level: string;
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
}

const PEST_SEEDS: PestSeed[] = [
  {
    slug: 'odorous-house-ant',
    common_name: 'Odorous House Ant',
    scientific_name: 'Tapinoma sessile',
    category: 'insect',
    risk_level: 'moderate',
    description:
      'Small dark ants that form long foraging trails toward sweets and moisture. When crushed, they release a sharp rotten-coconut odor.',
    body_type: 'segmented_ant',
    size_mm_min: 2.4,
    size_mm_max: 3.3,
    size_label: '2.4–3.3 mm (Tiny)',
    colors: ['brown', 'black'],
    has_wings: false,
    legs_label: '6 legs',
    active_time: ['day', 'night'],
    common_locations: ['kitchen', 'pantry', 'bathroom', 'window_sill'],
    signs: ['trails', 'odor', 'live_bugs'],
    damage_summary: 'Contaminates food supplies and pantry items; does not damage wood structure.',
    health_risks: 'Low direct risk; can carry surface bacteria onto kitchen counters and food.',
    diy_treatments: [
      'Place slow-acting borax or hydramethylnon liquid sugar baits along active trails.',
      'Wipe scent trails with a 1:1 white vinegar and water solution after baiting ends.',
      'Avoid spraying quick-kill aerosols near trails, which causes colony budding.',
    ],
    prevention_tips: [
      'Store sugar, honey, cereal, and pet food in airtight gasket containers.',
      'Fix slow pipe drips under kitchen and bathroom sinks.',
      'Seal exterior window frames and pipe entry cracks with silicone caulk.',
    ],
    when_to_call_pro: 'Call a pro if trails return in multiple rooms after 2–3 weeks of steady baiting.',
  },
  {
    slug: 'carpenter-ant',
    common_name: 'Carpenter Ant',
    scientific_name: 'Camponotus spp.',
    category: 'wood_destroying',
    risk_level: 'high',
    description:
      'Large polymorphic ants that excavate damp or decaying wood to nest inside wall voids, door frames, and eaves. They do not eat wood.',
    body_type: 'segmented_ant',
    size_mm_min: 6,
    size_mm_max: 13,
    size_label: '6–13 mm (Medium)',
    colors: ['black', 'red', 'brown'],
    has_wings: false,
    legs_label: '6 legs',
    active_time: ['night', 'dusk'],
    common_locations: ['kitchen', 'basement', 'attic', 'garage', 'exterior'],
    signs: ['sawdust', 'trails', 'live_bugs', 'rustling_walls'],
    damage_summary: 'Hollows out structural timber, window sills, and porch beams over time.',
    health_risks: 'Can deliver a minor pinch; primary concern is structural property damage.',
    diy_treatments: [
      'Follow night foraging trails back to the satellite nest entry point.',
      'Apply non-repellent gel bait or insecticidal dust directly into wall void openings.',
      'Replace water-damaged wood and eliminate damp mulch touching the foundation.',
    ],
    prevention_tips: [
      'Keep firewood stacked at least 20 feet away from the home and off the ground.',
      'Trim tree branches so they do not bridge onto rooflines or siding.',
      'Repair leaky gutters, roof flashing, and basement seepage immediately.',
    ],
    when_to_call_pro: 'Recommended whenever frass (wood shavings) or winged swarmers appear indoors.',
  },
  {
    slug: 'german-cockroach',
    common_name: 'German Cockroach',
    scientific_name: 'Blattella germanica',
    category: 'insect',
    risk_level: 'critical',
    description:
      'Fast-breeding indoor cockroach identified by two dark parallel stripes behind its head. Prefers warm, humid areas near appliances and plumbing.',
    body_type: 'oval_flat',
    size_mm_min: 11,
    size_mm_max: 16,
    size_label: '11–16 mm (Medium)',
    colors: ['tan', 'brown'],
    has_wings: true,
    legs_label: '6 legs',
    active_time: ['night'],
    common_locations: ['kitchen', 'pantry', 'bathroom'],
    signs: ['droppings', 'odor', 'egg_cases', 'live_bugs'],
    damage_summary: 'Stains cabinetry and hinges with fecal specks; ruins stored food and electronics.',
    health_risks: 'Major trigger for asthma and allergies; spreads Salmonella and E. coli.',
    diy_treatments: [
      'Deep-clean grease behind stoves, refrigerators, and dishwasher toe-kicks.',
      'Apply pea-sized dots of professional gel bait (fipronil or indoxacarb) in hinge cracks.',
      'Combine with Insect Growth Regulators (IGRs) and sticky glue monitors.',
    ],
    prevention_tips: [
      'Never leave dirty dishes or pet water bowls out overnight.',
      'Empty kitchen trash nightly into a tight-lidding bin.',
      'Inspect cardboard delivery boxes promptly and recycle them outdoors.',
    ],
    when_to_call_pro: 'Seek professional IPM service immediately if seen during daylight hours.',
  },
  {
    slug: 'american-cockroach',
    common_name: 'American Cockroach',
    scientific_name: 'Periplaneta americana',
    category: 'insect',
    risk_level: 'high',
    description:
      'Large reddish-brown cockroach commonly found in basements, utility rooms, crawl spaces, and sewer drains. Capable of short gliding flights.',
    body_type: 'oval_flat',
    size_mm_min: 30,
    size_mm_max: 50,
    size_label: '30–50 mm (Large)',
    colors: ['red', 'brown'],
    has_wings: true,
    legs_label: '6 legs',
    active_time: ['night'],
    common_locations: ['basement', 'garage', 'bathroom', 'exterior'],
    signs: ['droppings', 'odor', 'shed_skins', 'live_bugs'],
    damage_summary: 'Contaminates food storage, basements, and paper goods.',
    health_risks: 'Carries pathogens from drains and sewers; triggers indoor allergies.',
    diy_treatments: [
      'Fit silicone floor drain covers and repair dry P-traps in basement drains.',
      'Dust boric acid lightly along utility pipe chases and behind water heaters.',
      'Place large roach bait stations near sump pumps and garage thresholds.',
    ],
    prevention_tips: [
      'Install tight door sweeps on garage and basement exterior doors.',
      'Run a dehumidifier to keep basement relative humidity below 50%.',
      'Clear decaying leaves and damp mulch away from foundation vents.',
    ],
    when_to_call_pro: 'Call a licensed technician if multiple adults appear weekly indoors.',
  },
  {
    slug: 'subterranean-termite',
    common_name: 'Subterranean Termite',
    scientific_name: 'Reticulitermes spp.',
    category: 'wood_destroying',
    risk_level: 'critical',
    description:
      'Social wood-eating insects that live in soil colonies and build protective pencil-sized mud tubes up foundations to reach structural timber.',
    body_type: 'soft_elongated',
    size_mm_min: 3,
    size_mm_max: 9,
    size_label: '3–9 mm (Small)',
    colors: ['white', 'tan', 'black'],
    has_wings: true,
    legs_label: '6 legs',
    active_time: ['day', 'night'],
    common_locations: ['basement', 'garage', 'exterior', 'living_room'],
    signs: ['mud_tubes', 'sawdust', 'discarded_wings', 'hollow_wood'],
    damage_summary: 'Causes severe structural damage to sill plates, joists, drywall, and flooring.',
    health_risks: 'Minimal health risk; extreme financial and structural hazard.',
    diy_treatments: [
      'Do not disturb active mud tubes until inspected—keep evidence intact for identification.',
      'Correct soil-to-wood contact around porches, decks, and siding.',
      'Install monitoring stakes around the exterior foundation perimeter.',
    ],
    prevention_tips: [
      'Maintain at least a 6-inch gap between soil/mulch and exterior siding.',
      'Direct downspouts and sump pump discharge far away from the foundation.',
      'Schedule annual foundation and crawlspace moisture inspections.',
    ],
    when_to_call_pro: 'Always hire a licensed termite specialist for liquid barrier or bait system treatment.',
  },
  {
    slug: 'bed-bug',
    common_name: 'Bed Bug',
    scientific_name: 'Cimex lectularius',
    category: 'insect',
    risk_level: 'critical',
    description:
      'Flat, apple-seed-shaped nocturnal insects that hide in mattress seams, box springs, and bed frames and feed on blood while occupants sleep.',
    body_type: 'oval_flat',
    size_mm_min: 4,
    size_mm_max: 7,
    size_label: '4–7 mm (Small)',
    colors: ['brown', 'red'],
    has_wings: false,
    legs_label: '6 legs',
    active_time: ['night'],
    common_locations: ['bedroom', 'living_room'],
    signs: ['bites', 'blood_spots', 'droppings', 'shed_skins', 'odor'],
    damage_summary: 'Infests mattresses, upholstery, baseboards, and electrical outlets.',
    health_risks: 'Itchy welt clusters, sleep disruption, anxiety, and risk of secondary skin infection.',
    diy_treatments: [
      'Wash and dry all bedding and curtains on the highest heat setting for 45+ minutes.',
      'Vacuum mattress seams thoroughly, dispose of vacuum bag sealed outdoors, and install encasements.',
      'Apply bed bug interceptor cups under bed legs and pull the bed away from walls.',
    ],
    prevention_tips: [
      'Inspect hotel mattress seams and keep luggage off beds when traveling.',
      'Examine secondhand furniture closely before bringing it indoors.',
      'Reduce clutter around beds and baseboards to remove harborage.',
    ],
    when_to_call_pro: 'Strongly recommended immediately—heat treatment or licensed chemical follow-up is most reliable.',
  },
  {
    slug: 'house-mouse',
    common_name: 'House Mouse',
    scientific_name: 'Mus musculus',
    category: 'rodent',
    risk_level: 'high',
    description:
      'Small agile rodent with large ears and a long tail. Capable of squeezing through openings as tiny as a dime (6 mm) to nest inside walls and pantries.',
    body_type: 'furry_rodent',
    size_mm_min: 65,
    size_mm_max: 100,
    size_label: '65–100 mm body (Large)',
    colors: ['gray', 'brown'],
    has_wings: false,
    legs_label: '4 legs',
    active_time: ['night', 'dusk'],
    common_locations: ['kitchen', 'pantry', 'garage', 'attic', 'basement'],
    signs: ['droppings', 'gnaw_marks', 'rustling_walls', 'grease_marks'],
    damage_summary: 'Chews electrical insulation (fire risk), drywall, cardboard, and stored food.',
    health_risks: 'Contaminates surfaces with urine/droppings; spreads Salmonella and allergens.',
    diy_treatments: [
      'Set snap traps or enclosed humane traps perpendicular to walls where droppings appear.',
      'Bait traps with peanut butter, hazelnut spread, or nesting cotton.',
      'Seal entry holes using steel wool/copper mesh backed by expanding foam or caulk.',
    ],
    prevention_tips: [
      'Store dry goods, grains, and pet food in heavy glass, metal, or thick plastic bins.',
      'Trim shrubs and vines back from siding and roof edges.',
      'Install metal door sweeps beneath garage and pantry doors.',
    ],
    when_to_call_pro: 'Call a wildlife/pest pro if droppings persist past 10 days or attic nesting is extensive.',
  },
  {
    slug: 'norway-rat',
    common_name: 'Norway Rat',
    scientific_name: 'Rattus norvegicus',
    category: 'rodent',
    risk_level: 'critical',
    description:
      'Heavy-bodied burrowing rodent with a blunt snout and thick scaly tail shorter than its body. Commonly nests in basements, crawl spaces, and yards.',
    body_type: 'furry_rodent',
    size_mm_min: 180,
    size_mm_max: 250,
    size_label: '180–250 mm body (Large)',
    colors: ['brown', 'gray'],
    has_wings: false,
    legs_label: '4 legs',
    active_time: ['night', 'dusk'],
    common_locations: ['basement', 'garage', 'exterior'],
    signs: ['droppings', 'gnaw_marks', 'burrows', 'grease_marks', 'rustling_walls'],
    damage_summary: 'Undermines foundations, destroys ducting, and chews plumbing and wiring.',
    health_risks: 'Serious disease vector (leptospirosis, rat-bite fever, bacteria); avoid bare-hand cleanup.',
    diy_treatments: [
      'Use heavy-duty rat snap traps inside tamper-resistant boxes if kids or pets are present.',
      'Pre-bait unset traps for 2–3 days to overcome rat neophobia (fear of new objects).',
      'Clean droppings wearing gloves using disinfectant spray (never dry-sweep).',
    ],
    prevention_tips: [
      'Secure outdoor garbage cans with locking lids and remove fallen fruit.',
      'Eliminate standing water, bird seed spills, and accessible compost.',
      'Screen crawl space vents and foundation openings with 1/4-inch hardware cloth.',
    ],
    when_to_call_pro: 'Strongly recommended immediately for active burrows or indoor rat sightings.',
  },
  {
    slug: 'fruit-fly',
    common_name: 'Fruit Fly',
    scientific_name: 'Drosophila melanogaster',
    category: 'flying',
    risk_level: 'low',
    description:
      'Tiny tan flies with bright red eyes that hover around ripe produce, wine glasses, compost bins, and sticky spills. Complete life cycle in ~8 days.',
    body_type: 'tiny_fly',
    size_mm_min: 2.5,
    size_mm_max: 4,
    size_label: '2.5–4 mm (Tiny)',
    colors: ['tan', 'brown', 'red'],
    has_wings: true,
    legs_label: '6 legs',
    active_time: ['day'],
    common_locations: ['kitchen', 'pantry', 'living_room'],
    signs: ['flying_swarm', 'live_bugs'],
    damage_summary: 'Accelerates spoilage of counter fruit and contaminates open beverages.',
    health_risks: 'Minimal; nuisance pest that can transfer surface yeasts and bacteria.',
    diy_treatments: [
      'Remove or refrigerate all ripening fruit and discard fermenting produce immediately.',
      'Set an apple cider vinegar jar trap with 2 drops of dish soap covered by vented wrap.',
      'Rinse recycling bottles and clean underneath kitchen sink mats and trash lids.',
    ],
    prevention_tips: [
      'Empty countertop compost caddies daily and rinse lids with hot soapy water.',
      'Store bananas, tomatoes, and stone fruit in breathable fridge drawers during warm months.',
      'Clean sticky syrup, soda, and wine residue promptly.',
    ],
    when_to_call_pro: 'Rarely needed—source removal eliminates fruit flies within 5–7 days.',
  },
  {
    slug: 'drain-fly',
    common_name: 'Drain Fly',
    scientific_name: 'Clogmia albipunctata',
    category: 'flying',
    risk_level: 'low',
    description:
      'Fuzzy, moth-like tiny flies resting motionless on bathroom walls and near sink overflows. Larvae develop inside gelatinous organic biofilm in drains.',
    body_type: 'tiny_fly',
    size_mm_min: 1.5,
    size_mm_max: 4.5,
    size_label: '1.5–4.5 mm (Tiny)',
    colors: ['gray', 'black', 'brown'],
    has_wings: true,
    legs_label: '6 legs',
    active_time: ['day', 'night'],
    common_locations: ['bathroom', 'kitchen', 'basement'],
    signs: ['flying_swarm', 'live_bugs'],
    damage_summary: 'Harmless to structures; signals organic buildup or slow leaks in drain lines.',
    health_risks: 'Low risk; can mechanically carry drain bacteria onto sinks and toothbrushes.',
    diy_treatments: [
      'Scrub inside sink pipes and overflow holes with a stiff bottle brush and enzyme gel.',
      'Tape clear plastic over suspected drains overnight to catch emerging adults and confirm source.',
      'Pour hot enzyme cleaner for 5 consecutive nights (avoid bleach, which misses biofilm).',
    ],
    prevention_tips: [
      'Flush seldom-used guest bathroom drains and floor traps weekly.',
      'Clean hair catchers and pop-up drain stoppers biweekly.',
      'Check under-sink P-traps and tile grout for persistent standing water.',
    ],
    when_to_call_pro: 'Call a plumber if flies persist after cleaning—may indicate a cracked drain line.',
  },
  {
    slug: 'silverfish',
    common_name: 'Silverfish',
    scientific_name: 'Lepisma saccharina',
    category: 'insect',
    risk_level: 'low',
    description:
      'Wingless, metallic-silver teardrop insects with three bristle-like tails. Move with a fish-like wiggle and thrive in dark, damp spaces.',
    body_type: 'soft_elongated',
    size_mm_min: 12,
    size_mm_max: 19,
    size_label: '12–19 mm (Medium)',
    colors: ['silver', 'gray'],
    has_wings: false,
    legs_label: '6 legs',
    active_time: ['night'],
    common_locations: ['bathroom', 'basement', 'attic', 'bedroom'],
    signs: ['chewed_paper', 'shed_skins', 'live_bugs'],
    damage_summary: 'Chews irregular notches in wallpaper glue, books, cardboard, and silk/linen.',
    health_risks: 'Does not bite or spread disease; mild allergen from shed skins.',
    diy_treatments: [
      'Lower indoor humidity below 50% using ventilation fans and a dehumidifier.',
      'Dust food-grade diatomaceous earth lightly behind baseboards and bathroom vanities.',
      'Use sticky monitoring traps inside closets and beneath sinks.',
    ],
    prevention_tips: [
      'Store keepsake books, documents, and linens in sealed plastic totes, not cardboard.',
      'Caulk small cracks around tub edges, baseboards, and pipe escutcheons.',
      'Repair weeping shower valves and basement condensation spots.',
    ],
    when_to_call_pro: 'Only needed for widespread infestations damaging stored archives or wallpaper.',
  },
  {
    slug: 'indian-meal-moth',
    common_name: 'Indian Meal Moth',
    scientific_name: 'Plodia interpunctella',
    category: 'pantry',
    risk_level: 'moderate',
    description:
      'Two-toned pantry moth with pale gray inner wings and reddish-bronze outer halves. Small cream-colored larvae spin fine webbing inside dry goods.',
    body_type: 'moth',
    size_mm_min: 8,
    size_mm_max: 12,
    size_label: '8–12 mm (Small)',
    colors: ['tan', 'brown', 'gray'],
    has_wings: true,
    legs_label: '6 legs',
    active_time: ['night', 'dusk'],
    common_locations: ['pantry', 'kitchen'],
    signs: ['webbing', 'flying_swarm', 'live_bugs', 'egg_cases'],
    damage_summary: 'Ruins flour, cereal, nuts, rice, chocolate, dried fruit, and pet kibble.',
    health_risks: 'Non-toxic, but infested food should be discarded immediately.',
    diy_treatments: [
      'Inspect and discard every opened cardboard grain, nut, spice, or pet food box showing webbing.',
      'Vacuum shelf peg holes, corners, and jar threads thoroughly; wipe with vinegar water.',
      'Deploy species-specific pheromone moth traps to catch remaining adult males.',
    ],
    prevention_tips: [
      'Freeze newly purchased flour, grains, or birdseed for 48–72 hours before pantry storage.',
      'Transfer dry foods into airtight glass or latch-seal containers immediately.',
      'Rotate older pantry staples forward (first-in, first-out).',
    ],
    when_to_call_pro: 'Rarely needed once all infested food sources are sealed and removed.',
  },
  {
    slug: 'webbing-clothes-moth',
    common_name: 'Webbing Clothes Moth',
    scientific_name: 'Tineola bisselliella',
    category: 'pantry',
    risk_level: 'moderate',
    description:
      'Tiny golden-buff moths that avoid bright light and lay eggs on natural keratin fibers such as wool, cashmere, fur, felt, and silk.',
    body_type: 'moth',
    size_mm_min: 6,
    size_mm_max: 9,
    size_label: '6–9 mm (Small)',
    colors: ['tan', 'yellow'],
    has_wings: true,
    legs_label: '6 legs',
    active_time: ['night'],
    common_locations: ['bedroom', 'living_room', 'attic'],
    signs: ['webbing', 'chewed_fabric', 'live_bugs'],
    damage_summary: 'Larvae chew irregular holes in sweaters, wool rugs, upholstery, and blankets.',
    health_risks: 'Harmless to people; high risk of costly textile damage.',
    diy_treatments: [
      'Dry-clean, freeze (72 hours), or hot-wash affected wool and natural-fiber garments.',
      'Vacuum closets, carpet edges beneath beds, and baseboards deeply.',
      'Place cedar blocks or lavender sachets only as mild deterrents alongside pheromone traps.',
    ],
    prevention_tips: [
      'Always clean seasonal sweaters before storing—larvae feed on sweat and food stains.',
      'Store woolens in zippered breathable garment bags or gasketed bins.',
      'Aerate dark closets and brush wool coats periodically.',
    ],
    when_to_call_pro: 'Consider pro treatment if valuable wool rugs or upholstered furniture show active webbing.',
  },
  {
    slug: 'cellar-spider',
    common_name: 'Cellar Spider',
    scientific_name: 'Pholcus phalangioides',
    category: 'arachnid',
    risk_level: 'low',
    description:
      'Slender, harmless spider with very long delicate legs that hangs upside down in loose irregular webs in basements, garages, and ceiling corners.',
    body_type: 'spider',
    size_mm_min: 7,
    size_mm_max: 10,
    size_label: '7–10 mm body / long legs',
    colors: ['tan', 'gray', 'brown'],
    has_wings: false,
    legs_label: '8 legs',
    active_time: ['night'],
    common_locations: ['basement', 'garage', 'attic', 'bathroom'],
    signs: ['webbing', 'live_bugs'],
    damage_summary: 'Creates dusty cobwebs; actually helps eat flies, mosquitoes, and other spiders.',
    health_risks: 'Venom is harmless to humans and pets; virtually unable to pierce skin.',
    diy_treatments: [
      'Brush away webs regularly with an extendable microfiber duster or vacuum hose.',
      'Relocate individuals outdoors using a cup and piece of cardstock.',
      'Reduce underlying insect prey by switching porch lights to warm-spectrum LEDs.',
    ],
    prevention_tips: [
      'Keep basements dry and decluttered along wall perimeters.',
      'Seal window screens and door weatherstripping to reduce prey insects entering.',
      'Vacuum garage and attic corners seasonally.',
    ],
    when_to_call_pro: 'Never required for cellar spiders alone.',
  },
  {
    slug: 'paper-wasp',
    common_name: 'Paper Wasp',
    scientific_name: 'Polistes spp.',
    category: 'flying',
    risk_level: 'high',
    description:
      'Slender stinging wasps with dangling legs in flight that construct open, umbrella-shaped papery nests beneath eaves, porch roofs, and deck railings.',
    body_type: 'wasp_bee',
    size_mm_min: 16,
    size_mm_max: 22,
    size_label: '16–22 mm (Medium)',
    colors: ['brown', 'yellow', 'black'],
    has_wings: true,
    legs_label: '6 legs',
    active_time: ['day'],
    common_locations: ['exterior', 'garage', 'attic'],
    signs: ['nest', 'flying_swarm', 'live_bugs'],
    damage_summary: 'Builds nests under eaves, shutters, playsets, and attic vents.',
    health_risks: 'Painful stings; dangerous for anyone with stinging-insect allergies.',
    diy_treatments: [
      'For small reachable nests, spray foaming wasp knock-down at dusk when wasps are calm and resting.',
      'Wait 24 hours, knock down the empty nest, and seal the attachment point.',
      'Wear protective long sleeves, gloves, and keep an unobstructed retreat path.',
    ],
    prevention_tips: [
      'Inspect roof eaves, deck railings, and shed ceilings monthly from spring through summer.',
      'Paint or stain unfinished exterior wood to discourage pulp scraping.',
      'Seal gaps around attic gable vents and exterior soffits.',
    ],
    when_to_call_pro: 'Always hire a pro for large nests, nests inside wall voids, or high rooflines.',
  },
  {
    slug: 'carpet-beetle',
    common_name: 'Varied Carpet Beetle',
    scientific_name: 'Anthrenus verbasci',
    category: 'pantry',
    risk_level: 'moderate',
    description:
      'Tiny rounded beetles patterned in black, white, and tan. Fuzzy striped larvae feed on pet hair, lint, wool rugs, feathers, and dried pantry items.',
    body_type: 'round_beetle',
    size_mm_min: 2,
    size_mm_max: 4.5,
    size_label: '2–4.5 mm (Tiny)',
    colors: ['brown', 'black', 'white', 'tan'],
    has_wings: true,
    legs_label: '6 legs',
    active_time: ['day'],
    common_locations: ['bedroom', 'living_room', 'window_sill', 'attic'],
    signs: ['chewed_fabric', 'shed_skins', 'live_bugs'],
    damage_summary: 'Larvae damage wool carpets, silk curtains, stored blankets, and taxidermy.',
    health_risks: 'Larval hairs can cause itchy dermatitis rashes resembling bed bug bites.',
    diy_treatments: [
      'Vacuum baseboards, sofa crevices, air vents, and beneath heavy furniture thoroughly.',
      'Steam-clean wool rugs and launder curtains and pet bedding in hot water.',
      'Apply light food-grade diatomaceous earth along hidden closet baseboards.',
    ],
    prevention_tips: [
      'Vacuum pet hair promptly around corners and under radiators.',
      'Ensure window screens fit tightly—adult beetles fly indoors from flowering shrubs.',
      'Store wool garments and spare blankets in airtight plastic totes.',
    ],
    when_to_call_pro: 'Call a pro if larvae spread across wall-to-wall wool carpeting or ductwork.',
  },
];

function daysFromNowIso(days: number): string {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return d.toISOString().slice(0, 10);
}

function monthsAgoIso(months: number, dayOffset = 0): string {
  const d = new Date();
  d.setMonth(d.getMonth() - months);
  d.setDate(d.getDate() + dayOffset);
  return d.toISOString();
}

export function seedPestsOnly(db: DatabaseSync): void {
  const insertPest = db.prepare(`
    INSERT OR IGNORE INTO pests (
      slug, common_name, scientific_name, category, risk_level, description,
      body_type, size_mm_min, size_mm_max, size_label, colors_json, has_wings,
      legs_label, active_time_json, common_locations_json, signs_json,
      damage_summary, health_risks, diy_treatments_json, prevention_tips_json,
      when_to_call_pro, is_custom
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0)
  `);

  for (const p of PEST_SEEDS) {
    insertPest.run(
      p.slug,
      p.common_name,
      p.scientific_name,
      p.category,
      p.risk_level,
      p.description,
      p.body_type,
      p.size_mm_min,
      p.size_mm_max,
      p.size_label,
      JSON.stringify(p.colors),
      p.has_wings ? 1 : 0,
      p.legs_label,
      JSON.stringify(p.active_time),
      JSON.stringify(p.common_locations),
      JSON.stringify(p.signs),
      p.damage_summary,
      p.health_risks,
      JSON.stringify(p.diy_treatments),
      JSON.stringify(p.prevention_tips),
      p.when_to_call_pro
    );
  }
}

export function seedDatabase(db: DatabaseSync, force = false): void {
  const pestCountRow = db.prepare('SELECT COUNT(*) as cnt FROM pests').get() as { cnt: number };
  const roomCountRow = db.prepare('SELECT COUNT(*) as cnt FROM rooms').get() as { cnt: number };

  if (!force && pestCountRow.cnt > 0 && roomCountRow.cnt > 0) {
    return;
  }

  db.exec('BEGIN');
  try {
    if (force) {
      db.exec(`
        DELETE FROM prevention_logs;
        DELETE FROM prevention_tasks;
        DELETE FROM treatments;
        DELETE FROM sightings;
        DELETE FROM rooms;
        DELETE FROM pests;
        DELETE FROM sqlite_sequence WHERE name IN ('rooms', 'pests', 'sightings', 'treatments', 'prevention_tasks', 'prevention_logs');
        UPDATE settings SET
          home_name = 'Oakridge Family Home',
          home_type = 'Single-Family House',
          climate_zone = 'Temperate',
          square_feet = 2100,
          has_pets = 1,
          has_children = 1,
          currency = 'USD',
          updated_at = datetime('now')
        WHERE id = 1;
      `);
    }

    seedPestsOnly(db);

    const rooms: Array<[string, string, string, string]> = [
      ['Kitchen', 'Ground Floor', 'Food & Prep', 'Main cooking area, under-sink plumbing, dishwasher toe-kick'],
      ['Pantry', 'Ground Floor', 'Storage', 'Walk-in dry goods closet, cereal and baking shelves'],
      ['Living Room', 'Ground Floor', 'Living', 'Hardwood floor, sofa, sliding patio door'],
      ['Master Bedroom', 'Second Floor', 'Sleeping', 'King mattress, wool area rug, bay window'],
      ['Hall Bathroom', 'Second Floor', 'Wet Zone', 'Dual vanity sink, shower drain, linen cabinet'],
      ['Basement', 'Lower Level', 'Utility', 'Sump pump, furnace, unfinished storage shelving'],
      ['Garage', 'Ground Floor', 'Utility', 'Attached two-car garage, trash bins, tool bench'],
      ['Attic', 'Upper Level', 'Storage', 'Blown-in insulation, gable vents, seasonal boxes'],
      ['Exterior Perimeter', 'Outdoor', 'Exterior', 'Foundation line, deck eaves, downspout drains'],
    ];

    const insertRoom = db.prepare(
      'INSERT OR IGNORE INTO rooms (name, floor, zone_type, notes) VALUES (?, ?, ?, ?)'
    );
    for (const r of rooms) {
      insertRoom.run(r[0], r[1], r[2], r[3]);
    }

    const roomIdByName = (name: string): number | null => {
      const row = db.prepare('SELECT id FROM rooms WHERE name = ?').get(name) as { id: number } | undefined;
      return row?.id ?? null;
    };
    const pestIdBySlug = (slug: string): number | null => {
      const row = db.prepare('SELECT id FROM pests WHERE slug = ?').get(slug) as { id: number } | undefined;
      return row?.id ?? null;
    };

    const existingSightings = db.prepare('SELECT COUNT(*) as cnt FROM sightings').get() as { cnt: number };
    if (existingSightings.cnt === 0) {
      const sightings: Array<{
        pest: string;
        room: string;
        title: string;
        severity: string;
        status: string;
        quantity: number;
        spot: string;
        notes: string;
        spotted_at: string;
        resolved_at: string | null;
      }> = [
        {
          pest: 'odorous-house-ant',
          room: 'Kitchen',
          title: 'Sugar ant trail near coffee station',
          severity: 'moderate',
          status: 'treating',
          quantity: 18,
          spot: 'Behind countertop backsplash beside window',
          notes: 'Small dark ants emerging from caulk hairline gap after morning rain.',
          spotted_at: monthsAgoIso(0, -3),
          resolved_at: null,
        },
        {
          pest: 'house-mouse',
          room: 'Basement',
          title: 'Rodent droppings behind utility shelf',
          severity: 'high',
          status: 'investigating',
          quantity: 1,
          spot: 'Northwest corner near water main pipe',
          notes: 'Found roughly 12 rice-sized dark droppings and chewed cardboard edge.',
          spotted_at: monthsAgoIso(0, -5),
          resolved_at: null,
        },
        {
          pest: 'drain-fly',
          room: 'Hall Bathroom',
          title: 'Drain flies hovering by guest shower',
          severity: 'low',
          status: 'open',
          quantity: 5,
          spot: 'Shower drain grate and mirror tile',
          notes: 'Tape test overnight caught 3 fuzzy flies emerging from the drain.',
          spotted_at: monthsAgoIso(0, -2),
          resolved_at: null,
        },
        {
          pest: 'paper-wasp',
          room: 'Exterior Perimeter',
          title: 'Small umbrella nest under back deck eave',
          severity: 'high',
          status: 'open',
          quantity: 6,
          spot: 'South-facing soffit above patio grill',
          notes: 'Golf-ball sized papery nest active during sunny afternoons.',
          spotted_at: monthsAgoIso(0, -7),
          resolved_at: null,
        },
        {
          pest: 'indian-meal-moth',
          room: 'Pantry',
          title: 'Webbing inside opened oat canister',
          severity: 'moderate',
          status: 'resolved',
          quantity: 3,
          spot: 'Top dry-goods shelf',
          notes: 'Discarded oats and two nearby paper bags; vacuumed peg holes and set pheromone trap.',
          spotted_at: monthsAgoIso(1, -4),
          resolved_at: monthsAgoIso(1, 2),
        },
        {
          pest: 'fruit-fly',
          room: 'Kitchen',
          title: 'Fruit flies near banana bowl',
          severity: 'low',
          status: 'resolved',
          quantity: 12,
          spot: 'Center island fruit basket',
          notes: 'Cleared overripe produce and ran vinegar soap trap for 5 days.',
          spotted_at: monthsAgoIso(1, -12),
          resolved_at: monthsAgoIso(1, -6),
        },
        {
          pest: 'silverfish',
          room: 'Hall Bathroom',
          title: 'Silverfish spotted along linen baseboard',
          severity: 'low',
          status: 'resolved',
          quantity: 2,
          spot: 'Behind wicker hamper',
          notes: 'Fan timer installed to lower post-shower humidity.',
          spotted_at: monthsAgoIso(2, -8),
          resolved_at: monthsAgoIso(2, -2),
        },
        {
          pest: 'carpet-beetle',
          room: 'Master Bedroom',
          title: 'Beetle larvae casings under bed edge',
          severity: 'moderate',
          status: 'resolved',
          quantity: 4,
          spot: 'Beneath wool rug border near window',
          notes: 'Deep vacuumed and steam-cleaned rug; replaced tight screen latch.',
          spotted_at: monthsAgoIso(3, -5),
          resolved_at: monthsAgoIso(3, 1),
        },
        {
          pest: 'cellar-spider',
          room: 'Garage',
          title: 'Heavy cobwebs above workbench corner',
          severity: 'low',
          status: 'resolved',
          quantity: 3,
          spot: 'Ceiling rafters beside garage door track',
          notes: 'Cleared cobwebs and switched exterior bulb to warm yellow LED.',
          spotted_at: monthsAgoIso(4, -3),
          resolved_at: monthsAgoIso(4, -1),
        },
        {
          pest: 'odorous-house-ant',
          room: 'Pantry',
          title: 'Scouting ants near maple syrup shelf',
          severity: 'moderate',
          status: 'resolved',
          quantity: 9,
          spot: 'Lower cabinet hinge side',
          notes: 'Borax bait station cleared colony activity within 6 days.',
          spotted_at: monthsAgoIso(5, -6),
          resolved_at: monthsAgoIso(5, 0),
        },
      ];

      const insertSighting = db.prepare(`
        INSERT INTO sightings (
          pest_id, room_id, title, severity, status, quantity, exact_spot, notes, photo_path, spotted_at, resolved_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, NULL, ?, ?)
      `);
      for (const s of sightings) {
        insertSighting.run(
          pestIdBySlug(s.pest),
          roomIdByName(s.room),
          s.title,
          s.severity,
          s.status,
          s.quantity,
          s.spot,
          s.notes,
          s.spotted_at,
          s.resolved_at
        );
      }

      const antSighting = db
        .prepare("SELECT id FROM sightings WHERE title LIKE '%Sugar ant trail%' LIMIT 1")
        .get() as { id: number } | undefined;
      const mouseSighting = db
        .prepare("SELECT id FROM sightings WHERE title LIKE '%Rodent droppings%' LIMIT 1")
        .get() as { id: number } | undefined;
      const mothSighting = db
        .prepare("SELECT id FROM sightings WHERE title LIKE '%Webbing inside opened oat%' LIMIT 1")
        .get() as { id: number } | undefined;
      const beetleSighting = db
        .prepare("SELECT id FROM sightings WHERE title LIKE '%Beetle larvae casings%' LIMIT 1")
        .get() as { id: number } | undefined;

      const insertTreatment = db.prepare(`
        INSERT INTO treatments (
          pest_id, room_id, sighting_id, name, method, product_name, active_ingredient,
          status, pet_safe, child_safe, cost, applied_at, follow_up_date,
          effectiveness_rating, instructions, outcome_notes
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `);

      insertTreatment.run(
        pestIdBySlug('odorous-house-ant'),
        roomIdByName('Kitchen'),
        antSighting?.id ?? null,
        'Liquid borax ant bait stations',
        'bait_gel',
        'Terro T300 Liquid Ant Baits',
        'Borax 5.4%',
        'active',
        0,
        0,
        14.99,
        daysFromNowIso(-2),
        daysFromNowIso(5),
        4,
        'Place two enclosed bait stations tucked behind toaster away from dog and kids. Leave trail undisturbed for 72h.',
        'Foraging count dropped by ~70% by day 2.'
      );

      insertTreatment.run(
        pestIdBySlug('house-mouse'),
        roomIdByName('Basement'),
        mouseSighting?.id ?? null,
        'Enclosed snap traps + copper mesh sealing',
        'trap_mechanical',
        'Tomcat Enclosed Traps + Xcluder Mesh',
        'Mechanical (Chemical-free)',
        'active',
        1,
        1,
        34.5,
        daysFromNowIso(-4),
        daysFromNowIso(3),
        null,
        'Set 3 enclosed traps along foundation sill. Stuff copper mesh around cable conduit and foam-seal.',
        'Inspect traps every morning and log captures.'
      );

      insertTreatment.run(
        pestIdBySlug('drain-fly'),
        roomIdByName('Hall Bathroom'),
        null,
        'Enzyme drain biofilm treatment',
        'eco_natural',
        'Bio-Clean Drain Enzyme Gel',
        'Natural bacteria & enzymes',
        'planned',
        1,
        1,
        19.95,
        null,
        daysFromNowIso(2),
        null,
        'Scrub drain walls with stiff brush, then pour 4 oz enzyme gel nightly before bed for 5 days.',
        ''
      );

      insertTreatment.run(
        pestIdBySlug('paper-wasp'),
        roomIdByName('Exterior Perimeter'),
        null,
        'Dusk foaming wasp knock-down spray',
        'spray_chemical',
        'Spectracide Wasp & Hornet Foaming Spray',
        'Lambda-cyhalothrin 0.01%',
        'planned',
        0,
        0,
        11.49,
        null,
        daysFromNowIso(1),
        null,
        'Keep pets and children indoors. Spray from 15 ft after sunset once colony settles; knock nest down next afternoon.',
        ''
      );

      insertTreatment.run(
        pestIdBySlug('indian-meal-moth'),
        roomIdByName('Pantry'),
        mothSighting?.id ?? null,
        'Pheromone pantry moth traps',
        'trap_mechanical',
        'Dr. Killigan Pantry Moth Traps',
        'Species-specific pheromone',
        'completed',
        1,
        1,
        16.99,
        daysFromNowIso(-36),
        daysFromNowIso(-22),
        5,
        'Clean all shelves with vinegar water, freeze dry grains 48h, hang two traps on opposite pantry walls.',
        'Zero new moths caught for 3 consecutive weeks.'
      );

      insertTreatment.run(
        pestIdBySlug('carpet-beetle'),
        roomIdByName('Master Bedroom'),
        beetleSighting?.id ?? null,
        'Steam clean & baseboard DE barrier',
        'eco_natural',
        'Food-Grade Diatomaceous Earth',
        'Amorphous silica',
        'completed',
        1,
        1,
        22.0,
        daysFromNowIso(-92),
        daysFromNowIso(-78),
        5,
        'HEPA vacuum rug edges, steam treat wool pile, apply razor-thin dust line under baseboards.',
        'No further shed skins observed.'
      );

      const insertTask = db.prepare(`
        INSERT INTO prevention_tasks (
          room_id, target_pest_id, title, description, category, frequency, season, priority, due_date, last_completed_at, completed_count
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `);

      const tasks: Array<[string | null, string | null, string, string, string, string, string, string, number, string | null, number]> = [
        ['Kitchen', 'odorous-house-ant', 'Reseal backsplash caulk gap', 'Apply fresh silicone sealant behind coffee maker and along window trim.', 'exclusion', 'seasonal', 'spring', 'high', -4, null, 0],
        ['Basement', 'house-mouse', 'Inspect pipe & conduit entry seals', 'Check water main, dryer vent, and cable holes for gaps larger than 6 mm.', 'exclusion', 'quarterly', 'fall', 'high', -1, daysFromNowIso(-92), 2],
        ['Hall Bathroom', 'drain-fly', 'Brush & flush guest shower drain', 'Clear hair catcher and run hot enzyme cleaner through P-trap.', 'sanitation', 'monthly', 'year_round', 'moderate', 2, daysFromNowIso(-28), 4],
        ['Exterior Perimeter', 'subterranean-termite', 'Pull mulch 6 inches back from siding', 'Ensure soil and wood mulch do not touch house foundation or wood trim.', 'exterior', 'seasonal', 'spring', 'high', 5, daysFromNowIso(-175), 1],
        ['Pantry', 'indian-meal-moth', 'Audit dry goods & airtight lids', 'Check flour, nuts, oats, and pet food for webbing or broken seals.', 'storage', 'monthly', 'year_round', 'moderate', 9, daysFromNowIso(-21), 5],
        ['Kitchen', 'fruit-fly', 'Empty & sanitize compost bin', 'Wash caddy lid, gasket, and underneath trash liner.', 'sanitation', 'weekly', 'summer', 'low', 1, daysFromNowIso(-6), 14],
        ['Basement', 'silverfish', 'Verify dehumidifier below 50% RH', 'Clean intake filter and test condensate pump float switch.', 'moisture', 'monthly', 'year_round', 'moderate', 12, daysFromNowIso(-18), 6],
        ['Garage', 'norway-rat', 'Inspect garage door bottom sweep', 'Confirm rubber weatherstripping seals flush across concrete floor.', 'exclusion', 'quarterly', 'fall', 'high', 18, daysFromNowIso(-72), 3],
        ['Master Bedroom', 'carpet-beetle', 'Vacuum under bed & wool rug edges', 'Use crevice tool along baseboards and beneath heavy furniture.', 'sanitation', 'monthly', 'year_round', 'low', 14, daysFromNowIso(-16), 4],
        ['Exterior Perimeter', 'paper-wasp', 'Walk eaves & roofline for starter nests', 'Look under gutters, shutters, and porch railings each warm morning.', 'monitoring', 'monthly', 'summer', 'moderate', 6, daysFromNowIso(-24), 3],
        ['Attic', 'carpenter-ant', 'Check roof flashing & soffit screens', 'Inspect for damp wood staining or torn gable vent mesh.', 'moisture', 'annual', 'winter', 'high', 45, daysFromNowIso(-320), 1],
        ['Exterior Perimeter', 'subterranean-termite', 'Clean gutters & extend downspouts', 'Route rainwater at least 4–6 feet away from basement walls.', 'exterior', 'seasonal', 'fall', 'moderate', 26, daysFromNowIso(-150), 2],
      ];

      for (const t of tasks) {
        insertTask.run(
          t[0] ? roomIdByName(t[0]) : null,
          t[1] ? pestIdBySlug(t[1]) : null,
          t[2],
          t[3],
          t[4],
          t[5],
          t[6],
          t[7],
          daysFromNowIso(t[8]),
          t[9],
          t[10]
        );
      }

      const firstWeekly = db
        .prepare("SELECT id FROM prevention_tasks WHERE title LIKE '%compost%' LIMIT 1")
        .get() as { id: number } | undefined;
      const pantryTask = db
        .prepare("SELECT id FROM prevention_tasks WHERE title LIKE '%Audit dry goods%' LIMIT 1")
        .get() as { id: number } | undefined;
      const insertLog = db.prepare(
        'INSERT INTO prevention_logs (task_id, completed_at, notes) VALUES (?, ?, ?)'
      );
      if (firstWeekly) {
        insertLog.run(firstWeekly.id, daysFromNowIso(-6), 'Washed bin with warm soapy water and vinegar rinse.');
        insertLog.run(firstWeekly.id, daysFromNowIso(-13), 'Routine weekly sanitize.');
      }
      if (pantryTask) {
        insertLog.run(pantryTask.id, daysFromNowIso(-21), 'Checked all jars and transferred new brown rice to glass canister.');
      }
    }

    db.exec('COMMIT');
  } catch (err) {
    db.exec('ROLLBACK');
    throw err;
  }
}
