/**
 * Drug → condition mapping dataset.
 *
 * Each entry maps a normalised drug name to one or more conditions it treats.
 * weight: how strongly this drug indicates the condition (0–1).
 * A condition needs cumulative weight ≥ threshold to be reported.
 */
export const DRUG_CONDITIONS = [
  // Diabetes
  { drug: 'metformin',      condition: 'Type 2 Diabetes',         weight: 0.9 },
  { drug: 'glibenclamide',  condition: 'Type 2 Diabetes',         weight: 0.9 },
  { drug: 'glipizide',      condition: 'Type 2 Diabetes',         weight: 0.9 },
  { drug: 'sitagliptin',    condition: 'Type 2 Diabetes',         weight: 0.85 },
  { drug: 'insulin',        condition: 'Diabetes',                weight: 0.95 },
  { drug: 'empagliflozin',  condition: 'Type 2 Diabetes',         weight: 0.85 },

  // Hypertension
  { drug: 'lisinopril',     condition: 'Hypertension',            weight: 0.85 },
  { drug: 'amlodipine',     condition: 'Hypertension',            weight: 0.85 },
  { drug: 'atenolol',       condition: 'Hypertension',            weight: 0.8 },
  { drug: 'losartan',       condition: 'Hypertension',            weight: 0.85 },
  { drug: 'ramipril',       condition: 'Hypertension',            weight: 0.85 },
  { drug: 'hydrochlorothiazide', condition: 'Hypertension',       weight: 0.8 },
  { drug: 'valsartan',      condition: 'Hypertension',            weight: 0.85 },

  // Cholesterol
  { drug: 'atorvastatin',   condition: 'Hypercholesterolaemia',   weight: 0.9 },
  { drug: 'simvastatin',    condition: 'Hypercholesterolaemia',   weight: 0.9 },
  { drug: 'rosuvastatin',   condition: 'Hypercholesterolaemia',   weight: 0.9 },
  { drug: 'ezetimibe',      condition: 'Hypercholesterolaemia',   weight: 0.8 },

  // Infections
  { drug: 'amoxicillin',    condition: 'Bacterial Infection',     weight: 0.75 },
  { drug: 'azithromycin',   condition: 'Bacterial Infection',     weight: 0.75 },
  { drug: 'ciprofloxacin',  condition: 'Bacterial Infection',     weight: 0.8 },
  { drug: 'doxycycline',    condition: 'Bacterial Infection',     weight: 0.75 },
  { drug: 'metronidazole',  condition: 'Bacterial/Parasitic Infection', weight: 0.8 },
  { drug: 'fluconazole',    condition: 'Fungal Infection',        weight: 0.9 },
  { drug: 'clindamycin',    condition: 'Bacterial Infection',     weight: 0.75 },

  // Pain / Inflammation
  { drug: 'ibuprofen',      condition: 'Pain / Inflammation',     weight: 0.6 },
  { drug: 'naproxen',       condition: 'Pain / Inflammation',     weight: 0.6 },
  { drug: 'diclofenac',     condition: 'Pain / Inflammation',     weight: 0.65 },
  { drug: 'celecoxib',      condition: 'Arthritis / Inflammation',weight: 0.75 },
  { drug: 'tramadol',       condition: 'Moderate-Severe Pain',    weight: 0.8 },
  { drug: 'morphine',       condition: 'Severe Pain',             weight: 0.9 },
  { drug: 'oxycodone',      condition: 'Severe Pain',             weight: 0.9 },
  { drug: 'codeine',        condition: 'Mild-Moderate Pain',      weight: 0.7 },

  // Mental health
  { drug: 'sertraline',     condition: 'Depression / Anxiety',    weight: 0.85 },
  { drug: 'fluoxetine',     condition: 'Depression / Anxiety',    weight: 0.85 },
  { drug: 'amitriptyline',  condition: 'Depression / Neuropathic Pain', weight: 0.8 },
  { drug: 'diazepam',       condition: 'Anxiety / Seizures',      weight: 0.8 },
  { drug: 'alprazolam',     condition: 'Anxiety',                 weight: 0.85 },
  { drug: 'lorazepam',      condition: 'Anxiety / Seizures',      weight: 0.8 },
  { drug: 'lithium',        condition: 'Bipolar Disorder',        weight: 0.95 },
  { drug: 'haloperidol',    condition: 'Psychosis / Schizophrenia', weight: 0.9 },
  { drug: 'quetiapine',     condition: 'Bipolar / Schizophrenia', weight: 0.85 },

  // Cardiac
  { drug: 'warfarin',       condition: 'Thrombosis / Atrial Fibrillation', weight: 0.9 },
  { drug: 'aspirin',        condition: 'Cardiovascular Disease',  weight: 0.7 },
  { drug: 'clopidogrel',    condition: 'Cardiovascular Disease',  weight: 0.85 },
  { drug: 'digoxin',        condition: 'Heart Failure / Atrial Fibrillation', weight: 0.9 },
  { drug: 'amiodarone',     condition: 'Cardiac Arrhythmia',      weight: 0.95 },
  { drug: 'metoprolol',     condition: 'Hypertension / Heart Failure', weight: 0.8 },
  { drug: 'furosemide',     condition: 'Heart Failure / Oedema',  weight: 0.85 },

  // Respiratory
  { drug: 'salbutamol',     condition: 'Asthma / COPD',           weight: 0.9 },
  { drug: 'budesonide',     condition: 'Asthma / COPD',           weight: 0.85 },
  { drug: 'montelukast',    condition: 'Asthma / Allergic Rhinitis', weight: 0.85 },
  { drug: 'tiotropium',     condition: 'COPD',                    weight: 0.9 },
  { drug: 'prednisolone',   condition: 'Inflammation / Asthma',   weight: 0.7 },

  // GI
  { drug: 'omeprazole',     condition: 'Acid Reflux / Peptic Ulcer', weight: 0.85 },
  { drug: 'pantoprazole',   condition: 'Acid Reflux / Peptic Ulcer', weight: 0.85 },
  { drug: 'ranitidine',     condition: 'Acid Reflux',             weight: 0.8 },
  { drug: 'metoclopramide', condition: 'Nausea / Gastroparesis',  weight: 0.8 },
  { drug: 'ondansetron',    condition: 'Nausea / Vomiting',       weight: 0.85 },
  { drug: 'methotrexate',   condition: 'Rheumatoid Arthritis / Cancer', weight: 0.85 },

  // Thyroid
  { drug: 'levothyroxine',  condition: 'Hypothyroidism',          weight: 0.95 },
  { drug: 'carbimazole',    condition: 'Hyperthyroidism',         weight: 0.95 },

  // Epilepsy
  { drug: 'phenytoin',      condition: 'Epilepsy',                weight: 0.9 },
  { drug: 'valproate',      condition: 'Epilepsy / Bipolar',      weight: 0.9 },
  { drug: 'levetiracetam',  condition: 'Epilepsy',                weight: 0.9 },
  { drug: 'carbamazepine',  condition: 'Epilepsy / Neuropathic Pain', weight: 0.85 },

  // Linezolid (antibiotic)
  { drug: 'linezolid',      condition: 'Serious Bacterial Infection', weight: 0.9 },
  { drug: 'methadone',      condition: 'Opioid Dependence / Pain', weight: 0.9 },
];
