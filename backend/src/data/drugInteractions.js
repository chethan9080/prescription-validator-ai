/**
 * Mock drug interaction dataset.
 *
 * Each entry defines a pair of drugs and the severity of their interaction.
 * severity: 'HIGH' | 'MEDIUM'
 *
 * In production, replace with a real drug interaction API
 * (e.g. OpenFDA, DrugBank, RxNorm).
 */
export const DRUG_INTERACTIONS = [
  // Anticoagulants
  { drugs: ['warfarin', 'aspirin'],        severity: 'HIGH',   reason: 'Increased bleeding risk' },
  { drugs: ['warfarin', 'ibuprofen'],      severity: 'HIGH',   reason: 'Increased bleeding risk' },
  { drugs: ['warfarin', 'naproxen'],       severity: 'HIGH',   reason: 'Increased bleeding risk' },
  { drugs: ['warfarin', 'fluconazole'],    severity: 'HIGH',   reason: 'Elevated warfarin levels' },

  // Serotonin syndrome
  { drugs: ['sertraline', 'tramadol'],     severity: 'HIGH',   reason: 'Serotonin syndrome risk' },
  { drugs: ['fluoxetine', 'tramadol'],     severity: 'HIGH',   reason: 'Serotonin syndrome risk' },
  { drugs: ['sertraline', 'linezolid'],    severity: 'HIGH',   reason: 'Serotonin syndrome risk' },
  { drugs: ['amitriptyline', 'tramadol'],  severity: 'HIGH',   reason: 'Serotonin syndrome risk' },

  // QT prolongation
  { drugs: ['azithromycin', 'amiodarone'], severity: 'HIGH',   reason: 'QT prolongation risk' },
  { drugs: ['ciprofloxacin', 'amiodarone'],severity: 'HIGH',   reason: 'QT prolongation risk' },
  { drugs: ['haloperidol', 'methadone'],   severity: 'HIGH',   reason: 'QT prolongation risk' },

  // Hypoglycaemia
  { drugs: ['metformin', 'alcohol'],       severity: 'MEDIUM', reason: 'Lactic acidosis risk' },
  { drugs: ['glibenclamide', 'fluconazole'],severity:'HIGH',   reason: 'Severe hypoglycaemia risk' },

  // CNS depression
  { drugs: ['diazepam', 'codeine'],        severity: 'HIGH',   reason: 'CNS/respiratory depression' },
  { drugs: ['alprazolam', 'oxycodone'],    severity: 'HIGH',   reason: 'CNS/respiratory depression' },
  { drugs: ['lorazepam', 'morphine'],      severity: 'HIGH',   reason: 'CNS/respiratory depression' },

  // Moderate interactions
  { drugs: ['metformin', 'ibuprofen'],     severity: 'MEDIUM', reason: 'Reduced renal function risk' },
  { drugs: ['lisinopril', 'potassium'],    severity: 'MEDIUM', reason: 'Hyperkalaemia risk' },
  { drugs: ['atorvastatin', 'clarithromycin'], severity: 'MEDIUM', reason: 'Increased statin levels' },
  { drugs: ['simvastatin', 'amlodipine'],  severity: 'MEDIUM', reason: 'Increased myopathy risk' },
  { drugs: ['digoxin', 'amiodarone'],      severity: 'MEDIUM', reason: 'Elevated digoxin levels' },
  { drugs: ['lithium', 'ibuprofen'],       severity: 'MEDIUM', reason: 'Elevated lithium levels' },
  { drugs: ['methotrexate', 'ibuprofen'],  severity: 'HIGH',   reason: 'Methotrexate toxicity' },
];

/**
 * Normalise a drug name for comparison:
 * lowercase, strip trailing 's', remove common suffixes.
 */
export const normaliseDrug = (name) =>
  name
    .toLowerCase()
    .trim()
    .replace(/\s+\d+.*$/, '')   // strip dosage appended to name
    .replace(/s$/, '');          // naive plural strip
