import { CTGFeatures, FetalHealthClass } from '../types';

export interface PredictionOutput {
  predictionClass: FetalHealthClass;
  confidenceScore: number;
  classProbabilities: {
    Normal: number;
    Suspect: number;
    Pathological: number;
  };
  keyRiskFactors: string[];
  clinicalRecommendation: string;
  shapImpacts: { feature: string; impact: number; description: string }[];
}

export function evaluateCTG(features: CTGFeatures): PredictionOutput {
  // Score accumulators for ensemble simulation based on Random Forest feature importances
  let normalScore = 0;
  let suspectScore = 0;
  let pathoScore = 0;
  const riskFactors: string[] = [];
  const shapImpacts: { feature: string; impact: number; description: string }[] = [];

  // 1. Prolonged Decelerations (DP) - Very high importance in pathology
  if (features.DP >= 2) {
    pathoScore += 45;
    suspectScore += 10;
    riskFactors.push(`Multiple Prolonged Decelerations (DP=${features.DP}) detected`);
    shapImpacts.push({ feature: 'DP', impact: 0.35, description: 'Severe distress trigger (Prolonged deceleration)' });
  } else if (features.DP === 1) {
    pathoScore += 20;
    suspectScore += 25;
    riskFactors.push(`Prolonged Deceleration (DP=1) present`);
    shapImpacts.push({ feature: 'DP', impact: 0.18, description: 'Elevated risk marker' });
  } else {
    normalScore += 15;
  }

  // 2. Severe Decelerations (DS)
  if (features.DS > 0) {
    pathoScore += 35;
    riskFactors.push(`Severe Decelerations (DS=${features.DS}) identified`);
    shapImpacts.push({ feature: 'DS', impact: 0.25, description: 'Direct pathological deceleration' });
  }

  // 3. Abnormal Short-Term Variability (ASTV)
  if (features.ASTV >= 70) {
    pathoScore += 30;
    suspectScore += 30;
    riskFactors.push(`Critical ASTV (${features.ASTV}%) > 70% threshold`);
    shapImpacts.push({ feature: 'ASTV', impact: 0.28, description: 'Severely impaired short-term autonomic control' });
  } else if (features.ASTV >= 55) {
    suspectScore += 35;
    pathoScore += 10;
    riskFactors.push(`Elevated ASTV (${features.ASTV}%) in suspect range`);
    shapImpacts.push({ feature: 'ASTV', impact: 0.15, description: 'Mild to moderate short-term variability drop' });
  } else if (features.ASTV <= 40) {
    normalScore += 30;
  } else {
    normalScore += 15;
    suspectScore += 10;
  }

  // 4. Percentage of Abnormal Long-Term Variability (ALTV)
  if (features.ALTV >= 50) {
    pathoScore += 35;
    suspectScore += 20;
    riskFactors.push(`Marked ALTV (${features.ALTV}%) indicates loss of long-term cycles`);
    shapImpacts.push({ feature: 'ALTV', impact: 0.22, description: 'Long term variability depression' });
  } else if (features.ALTV >= 20) {
    suspectScore += 30;
    riskFactors.push(`Moderate ALTV (${features.ALTV}%)`);
    shapImpacts.push({ feature: 'ALTV', impact: 0.12, description: 'Sub-optimal long-term reactivity' });
  } else if (features.ALTV === 0) {
    normalScore += 25;
  }

  // 5. Accelerations (AC) - Strong indicator of fetal wellbeing
  if (features.AC >= 3) {
    normalScore += 35;
    pathoScore -= 10;
  } else if (features.AC === 0) {
    suspectScore += 15;
    pathoScore += 15;
    riskFactors.push('Non-reactive tracing (Zero accelerations detected)');
    shapImpacts.push({ feature: 'AC', impact: 0.14, description: 'Absence of reactive heart rate accelerations' });
  } else {
    normalScore += 15;
  }

  // 6. Mean Short-Term Variability (MSTV)
  if (features.MSTV < 0.6) {
    suspectScore += 20;
    pathoScore += 20;
    riskFactors.push(`Diminished MSTV (${features.MSTV} bpm)`);
  } else if (features.MSTV > 1.2 && features.MSTV < 4.0) {
    normalScore += 20;
  } else if (features.MSTV >= 4.0 && features.DP > 0) {
    pathoScore += 20;
    riskFactors.push(`Chaotic FHR pattern with extreme MSTV (${features.MSTV} bpm)`);
  }

  // 7. Baseline FHR (LB)
  if (features.LB > 160) {
    suspectScore += 15;
    pathoScore += 10;
    riskFactors.push(`Fetal Tachycardia (LB=${features.LB} bpm > 160 bpm)`);
    shapImpacts.push({ feature: 'LB', impact: 0.12, description: 'Tachycardic baseline' });
  } else if (features.LB < 110) {
    suspectScore += 15;
    pathoScore += 15;
    riskFactors.push(`Fetal Bradycardia (LB=${features.LB} bpm < 110 bpm)`);
    shapImpacts.push({ feature: 'LB', impact: 0.15, description: 'Bradycardic baseline' });
  } else {
    normalScore += 20;
  }

  // 8. Histogram Variance & Width
  if (features.Variance > 100) {
    if (features.DP > 0 || features.DL > 5) {
      pathoScore += 25;
      riskFactors.push(`High FHR dispersion (Variance=${features.Variance})`);
    } else {
      suspectScore += 15;
    }
  } else if (features.Variance < 5 && (features.ASTV > 60 || features.ALTV > 40)) {
    pathoScore += 20;
    riskFactors.push(`Saltatory/flat tracing (Extreme low variance ${features.Variance} with high abnormal variability)`);
  }

  // 9. Light Decelerations (DL)
  if (features.DL >= 6) {
    suspectScore += 20;
    pathoScore += 10;
    riskFactors.push(`Frequent light decelerations (DL=${features.DL})`);
  }

  // Normalize scores to probabilities
  const total = Math.max(1, normalScore + suspectScore + pathoScore);
  let pNormal = Math.max(0.01, normalScore / total);
  let pSuspect = Math.max(0.01, suspectScore / total);
  let pPatho = Math.max(0.01, pathoScore / total);

  // Rebalance to sum 1.0
  const sumP = pNormal + pSuspect + pPatho;
  pNormal = Number((pNormal / sumP).toFixed(4));
  pSuspect = Number((pSuspect / sumP).toFixed(4));
  pPatho = Number((1.0 - pNormal - pSuspect).toFixed(4));

  // Determine winning class
  let predClass: FetalHealthClass = 'Normal';
  let conf = pNormal;

  if (pPatho > pNormal && pPatho > pSuspect) {
    predClass = 'Pathological';
    conf = pPatho;
  } else if (pSuspect > pNormal && pSuspect >= pPatho) {
    predClass = 'Suspect';
    conf = pSuspect;
  } else {
    predClass = 'Normal';
    conf = pNormal;
  }

  // Overrides for deterministic clinical threshold rules
  if (features.DP >= 2 && (features.ASTV > 25 || features.Variance > 100)) {
    predClass = 'Pathological';
    pPatho = Math.max(pPatho, 0.88);
    pNormal = Number(((1 - pPatho) * 0.3).toFixed(4));
    pSuspect = Number((1 - pPatho - pNormal).toFixed(4));
    conf = pPatho;
  } else if (features.ASTV > 80 && features.AC === 0) {
    predClass = 'Pathological';
    pPatho = Math.max(pPatho, 0.84);
    pNormal = Number(((1 - pPatho) * 0.2).toFixed(4));
    pSuspect = Number((1 - pPatho - pNormal).toFixed(4));
    conf = pPatho;
  }

  let recommendation = '';
  if (predClass === 'Normal') {
    recommendation = 'Tracing indicates physiological fetal wellbeing. Continue standard antenatal monitoring schedule.';
  } else if (predClass === 'Suspect') {
    recommendation = 'Sub-optimal reactivity observed. Recommend maternal repositioning, hydration, and repeat CTG examination in 60-90 minutes or biophysical profile.';
  } else {
    recommendation = 'CRITICAL ALERT: CTG displays high-risk pathological features of fetal distress. Immediate obstetrician consultation and urgent clinical evaluation required.';
  }

  return {
    predictionClass: predClass,
    confidenceScore: Math.round(conf * 1000) / 10,
    classProbabilities: {
      Normal: Math.round(pNormal * 1000) / 10,
      Suspect: Math.round(pSuspect * 1000) / 10,
      Pathological: Math.round(pPatho * 1000) / 10
    },
    keyRiskFactors: riskFactors.length > 0 ? riskFactors : ['No high-risk physiological anomalies detected (Reactive healthy CTG)'],
    clinicalRecommendation: recommendation,
    shapImpacts: shapImpacts.length > 0 ? shapImpacts : [
      { feature: 'AC', impact: 0.32, description: 'Presence of healthy accelerations' },
      { feature: 'ASTV', impact: 0.25, description: 'Short-term variability within normal range' },
      { feature: 'LB', impact: 0.15, description: 'Normal baseline heart rate' }
    ]
  };
}
