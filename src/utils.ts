import { InterpretationResult, DiagnosisResults, AppState } from './types';

export const pN = (v: string): number | null => {
  const n = parseFloat(v);
  return isNaN(n) ? null : n;
};

export const I = {
  LVO(v: number | string | null): InterpretationResult | null {
    const n = typeof v === 'string' ? pN(v) : v;
    if (n === null) return null;
    if (n > 300) return { c: 'dn', t: 'HIGH >300 — Overcirculation' };
    if (n >= 150) return { c: 'ok', t: 'Normal (150–300 ml/kg/min)' };
    if (n >= 100) return { c: 'wn', t: 'Low-Normal (100–150)' };
    return { c: 'dn', t: 'LOW <100 — Low Output State' };
  },
  SVC(v: number | string | null): InterpretationResult | null {
    const n = typeof v === 'string' ? pN(v) : v;
    if (n === null) return null;
    if (n < 40) return { c: 'dn', t: `SHOCK <40 — ${n} ml/kg/min` };
    if (n < 80) return { c: 'ok', t: 'Normal (40–80 ml/kg/min)' };
    return { c: 'ok', t: 'Normal-High >80' };
  },
  PDA(v: number | string | null): InterpretationResult | null {
    const n = typeof v === 'string' ? pN(v) : v;
    if (n === null) return null;
    if (n >= 2.0) return { c: 'dn', t: 'Large PDA ≥2.0 mm' };
    if (n >= 1.5) return { c: 'wn', t: 'Significant 1.5–2.0 mm' };
    return { c: 'ok', t: 'Small / Restrictive <1.5 mm' };
  },
  LAAO(v: number | string | null): InterpretationResult | null {
    const n = typeof v === 'string' ? pN(v) : v;
    if (n === null) return null;
    if (n >= 1.5) return { c: 'dn', t: 'Severely Dilated ≥1.5' };
    if (n >= 1.4) return { c: 'wn', t: 'Dilated 1.4–1.5' };
    return { c: 'ok', t: 'Normal <1.4' };
  },
  IVRT(v: number | string | null): InterpretationResult | null {
    const n = typeof v === 'string' ? pN(v) : v;
    if (n === null) return null;
    if (n < 25) return { c: 'dn', t: 'SHORT <25ms — ↑ LAP / Vol Overload' };
    if (n < 35) return { c: 'wn', t: 'Borderline short 25–35ms' };
    if (n <= 65) return { c: 'ok', t: 'Normal 35–65ms' };
    return { c: 'wn', t: 'PROLONGED >65ms — Impaired Relaxation' };
  },
  MEA(v: number | string | null, ip: boolean): InterpretationResult | null {
    const n = typeof v === 'string' ? pN(v) : v;
    if (n === null) return null;
    if (ip) {
      if (n < 0.60) return { c: 'dn', t: 'Impaired Relaxation <0.60 (preterm)' };
      if (n > 0.85) return { c: 'wn', t: 'Vol Overload Pattern >0.85 (preterm)' };
      return { c: 'ok', t: 'Normal Preterm (0.60–0.85)' };
    }
    if (n < 0.70) return { c: 'dn', t: 'Impaired Relaxation <0.70 (term)' };
    if (n > 2.0) return { c: 'dn', t: '↑ LAP / Elevated Filling Pressure' };
    return { c: 'ok', t: 'Normal Term' };
  },
  TR(v: number | string | null): InterpretationResult | null {
    const n = typeof v === 'string' ? pN(v) : v;
    if (n === null) return null;
    const r = n + 5;
    if (n >= 60) return { c: 'dn', t: `Severe PH — RVSP≈${r} mmHg` };
    if (n >= 40) return { c: 'wn', t: `Moderate PH — RVSP≈${r} mmHg` };
    if (n >= 30) return { c: 'wn', t: `Borderline PH — RVSP≈${r} mmHg` };
    return { c: 'ok', t: `Normal — RVSP≈${r} mmHg` };
  },
  TAPSE(v: number | string | null): InterpretationResult | null {
    const n = typeof v === 'string' ? pN(v) : v;
    if (n === null) return null;
    if (n < 4) return { c: 'dn', t: 'Severely Reduced <4mm' };
    if (n < 6) return { c: 'wn', t: 'Reduced (4–6mm)' };
    return { c: 'ok', t: 'Normal ≥6mm' };
  },
  TVEA(v: number | string | null): InterpretationResult | null {
    const n = typeof v === 'string' ? pN(v) : v;
    if (n === null) return null;
    if (n < 0.50) return { c: 'dn', t: 'Severe RV Diastolic Dysfunction <0.50' };
    if (n < 0.70) return { c: 'wn', t: 'Mildly Reduced (0.50–0.70)' };
    return { c: 'ok', t: 'Normal ≥0.70' };
  },
  PR(v: number | string | null): InterpretationResult | null {
    const n = typeof v === 'string' ? pN(v) : v;
    if (n === null) return null;
    if (n < 0.20) return { c: 'dn', t: 'Severe PPHN <0.20' };
    if (n < 0.31) return { c: 'dn', t: 'PPHN (0.20–0.31)' };
    if (n < 0.40) return { c: 'wn', t: 'Borderline (0.31–0.40)' };
    return { c: 'ok', t: 'Normal >0.40' };
  },
  D12(v: number | string | null): InterpretationResult | null {
    const n = typeof v === 'string' ? pN(v) : v;
    if (n === null) return null;
    if (n < 0.70) return { c: 'dn', t: 'Crescent LV <0.70 — Severe' };
    if (n < 0.90) return { c: 'wn', t: 'D-Shape (0.70–0.90) — Moderate' };
    return { c: 'ok', t: 'Circular / Normal ≥0.90' };
  },
  EF(v: number | string | null): InterpretationResult | null {
    const n = typeof v === 'string' ? pN(v) : v;
    if (n === null) return null;
    if (n < 40) return { c: 'dn', t: 'Severely Reduced <40%' };
    if (n < 55) return { c: 'wn', t: 'Mildly Reduced (40–55%)' };
    return { c: 'ok', t: 'Normal ≥55%' };
  },
  FS(v: number | string | null): InterpretationResult | null {
    const n = typeof v === 'string' ? pN(v) : v;
    if (n === null) return null;
    if (n < 20) return { c: 'dn', t: 'Severely Reduced <20%' };
    if (n < 28) return { c: 'wn', t: 'Mildly Reduced (20–28%)' };
    return { c: 'ok', t: 'Normal ≥28%' };
  },
  IVC(v: number | string | null): InterpretationResult | null {
    const n = typeof v === 'string' ? pN(v) : v;
    if (n === null) return null;
    if (n > 50) return { c: 'wn', t: 'Fluid Responsive >50% — Hypovolemia' };
    if (n > 35) return { c: 'wn', t: 'Borderline (35–50%)' };
    return { c: 'ok', t: 'Adequate Preload <35%' };
  },
  MR(v: number | string | null): InterpretationResult | null {
    const n = typeof v === 'string' ? pN(v) : v;
    if (n === null) return null;
    if (n < 20) return { c: 'dn', t: 'Very Low LVSP <20 mmHg' };
    if (n < 30) return { c: 'wn', t: 'Low LVSP (20–30 mmHg)' };
    return { c: 'ok', t: 'Adequate LVSP ≥30 mmHg' };
  },
  LPA(v: number | string | null): InterpretationResult | null {
    const n = typeof v === 'string' ? pN(v) : v;
    if (n === null) return null;
    if (n >= 3.0) return { c: 'dn', t: 'Severe PH ≥3.0 m/s' };
    if (n >= 2.5) return { c: 'wn', t: 'Moderate PH (2.5–3.0 m/s)' };
    if (n >= 2.0) return { c: 'wn', t: 'Borderline (2.0–2.5 m/s)' };
    return { c: 'ok', t: 'Normal <2.0 m/s' };
  },
  SMA(v: number | string | null): InterpretationResult | null {
    const n = typeof v === 'string' ? pN(v) : v;
    if (n === null) return null;
    if (n > 0.85) return { c: 'wn', t: 'High RI >0.85 — ↑ NEC Risk' };
    if (n >= 0.60) return { c: 'ok', t: 'Normal (0.60–0.85)' };
    return { c: 'if', t: 'Low RI <0.60 — Evaluate' };
  },
};

export const runDx = (state: Partial<AppState>): DiagnosisResults => {
  const { pda, rv, lv, str, isPreterm, lvoFlow, svcFlow, ivcIdx, d1d2, paatRatio, rvsp } = state;
  let sev: string[] = [], wrn: string[] = [], nrm: string[] = [], sug: string[] = [];

  if (!pda || !rv || !lv || !str) return { sev, wrn, nrm, sug };

  // — Structural —
  if (str.aoValve === 'Stenosis')    wrn.push('Aortic Valve Stenosis — evaluate gradient');
  if (str.aoValve === 'Atresia')     sev.push('⚠ AORTIC ATRESIA — Critical CHD');
  if (str.aoValve === 'Bicuspid')    wrn.push('Bicuspid Aortic Valve (BAV)');
  if (str.aoValve === 'Regurgitation') wrn.push('Aortic Regurgitation (AR)');
  if (str.pulmoValve === 'Stenosis') wrn.push('Pulmonary Valve Stenosis — evaluate gradient');
  if (str.pulmoValve === 'Atresia')  sev.push('⚠ PULMONARY ATRESIA — Critical CHD');
  if (str.pulmoValve === 'Regurgitation') wrn.push('Pulmonary Regurgitation (PR)');
  if (str.arcus === 'Coarctation')   sev.push('Coarctation of the Aorta (CoA)');
  if (str.arcus === 'Interrupted')   sev.push('⚠ Interrupted Aortic Arch (IAA) — Critical CHD');
  if (str.arcus === 'Right')         wrn.push('Right Aortic Arch — further anatomy evaluation');
  if (str.situs === 'Inversus')      wrn.push('Situs Inversus — full anatomy evaluation');
  if (str.situs === 'Ambiguous')     sev.push('Situs Ambiguus / Heterotaxy — comprehensive CHD workup');
  if (str.pfoType === 'Patent')      wrn.push(`PFO${str.pfoSize ? ' ' + str.pfoSize + 'mm' : ''} — Shunt ${str.pfoDir}`);
  if (str.asdType !== 'Intact')      wrn.push(`ASD ${str.asdType}${str.asdSize ? ' ' + str.asdSize + 'mm' : ''} — Shunt ${str.asdDir}`);
  if (str.vsdType !== 'Intact')      wrn.push(`VSD ${str.vsdType}${str.vsdSize ? ' ' + str.vsdSize + 'mm' : ''} — Shunt ${str.vsdDir}`);

  // — LV Systolic —
  const fsN = pN(lv.fs), efN = pN(lv.ef);
  const lvSev = (fsN !== null && fsN < 20) || (efN !== null && efN < 40) || lv.ct === 'Poor';
  const lvDysf = (fsN !== null && fsN < 28) || (efN !== null && efN < 55) || lv.ct === 'Mildly Reduced';
  if (lvSev) {
    sev.push('Severe LV Systolic Dysfunction (EF/FS markedly reduced)');
    sug.push('🔴 INOTROPE: Dobutamine 5–10 mcg/kg/min IV or Epinephrine 0.05–0.1 mcg/kg/min. Investigate cause (sepsis, asphyxia, metabolic).');
  } else if (lvDysf) {
    wrn.push('LV Systolic Dysfunction — EF/FS mildly reduced');
    sug.push('⚠ Monitor LV function closely. Consider inotrope support if SVC Flow is low.');
  }

  // — LV Diastolic —
  const eaN = pN(pda.mitralEa), ivrtN = pN(pda.ivrt);
  if (eaN !== null) {
    if (isPreterm && eaN < 0.60) wrn.push('LV Diastolic Dysfunction — impaired relaxation (E/A <0.60, preterm)');
    if (isPreterm && eaN > 0.85) wrn.push('LV Volume Overload Pattern (E/A >0.85, preterm) — suspect hsPDA');
    if (!isPreterm && eaN < 0.70) wrn.push('LV Diastolic Dysfunction — impaired relaxation (E/A <0.70, term)');
  }
  if (ivrtN !== null) {
    if (ivrtN < 30) wrn.push('Shortened IVRT (<30ms) — elevated Left Atrial Pressure');
    if (ivrtN > 65) wrn.push('Prolonged IVRT (>65ms) — LV Impaired Relaxation');
  }

  // — RV Systolic —
  const tapseN = pN(rv.tapse);
  if (tapseN !== null) {
    if (tapseN < 4) {
      sev.push('Severe RV Systolic Dysfunction (TAPSE <4mm)');
      sug.push('🔴 RV Failure: Milrinone 0.25–0.75 mcg/kg/min or Dobutamine. Avoid hyperventilation and hypoxia.');
    } else if (tapseN < 6) {
      wrn.push('RV Systolic Dysfunction (TAPSE 4–6mm)');
    }
  }
  const tvEaN = pN(rv.tvEa);
  if (tvEaN !== null && tvEaN < 0.50) wrn.push('RV Diastolic Dysfunction (TV E/A <0.50)');

  // — PPHN Assessment —
  const trN = pN(rv.trGrad), lpaVelN = pN(pda.lpaVel);
  const ppFlags = [
    trN !== null && trN >= 30,
    paatRatio !== null && paatRatio < 0.40,
    lpaVelN !== null && lpaVelN >= 2.0,
    rv.paDoppler.includes('Notched') || rv.paDoppler.includes('Triangl'),
    rv.septum.includes('Paradoxical') || rv.septum.includes('LV Diastole'),
    d1d2 !== null && d1d2 < 0.90,
  ];
  const ppN = ppFlags.filter(Boolean).length;
  if (ppN >= 1) {
    const isSev = (trN !== null && trN >= 60) || (paatRatio !== null && (paatRatio as number) < 0.20);
    const isMod = (trN !== null && trN >= 40) || (paatRatio !== null && (paatRatio as number) < 0.31) || (lpaVelN !== null && lpaVelN >= 2.5);
    const rl = pda.flow.includes('R-L') || pda.flow === 'Bidirectional';
    const rs = rvsp ? ` — RVSP est. ${rvsp} mmHg` : '';
    if (isSev || ppN >= 3) {
      sev.push(`Severe PPHN${rs} (${ppN}/6 criteria met)`);
      if (rl) sev.push('PDA R-L / Bidirectional Shunt — Persistent Fetal Circulation');
      sug.push('🔴 Severe PPHN: iNO 20 ppm, optimize ventilation (pH 7.35–7.45, PaCO2 40–50), adequate sedation (Morphine/Midazolam). Consider HFO. Evaluate Sildenafil/Bosentan.');
    } else if (isMod || ppN === 2) {
      wrn.push(`Moderate PPHN${rs} (${ppN}/6 criteria)`);
      sug.push('⚠ PPHN: Optimize FiO2 & ventilation. Consider Sildenafil 0.5–1 mg/kg/8h. Serial TR gradient monitoring.');
    } else {
      wrn.push(`Mild Elevated Pulmonary Pressure${rs} (${ppN}/6 criteria)`);
      sug.push('△ Monitor PPHN: Maintain adequate FiO2, avoid hypoxia & acidosis. Repeat echo in 12–24 h.');
    }
  }
  if (d1d2 !== null && d1d2 < 0.90) {
    if (d1d2 < 0.70) sev.push(`Severe Septal Flattening (d1/d2=${d1d2}) — Crescent LV`);
    else wrn.push(`Septal D-Shape (d1/d2=${d1d2}) — ↑ RV Pressure`);
  }

  // — hsPDA Scoring —
  const pdaSz = pN(pda.size), laAoN = pN(pda.laAo);
  const daoAbn = pda.dao.includes('Retrograde') || pda.dao.includes('Absent');
  let hsCrit = 0, hsList = [];
  if (lvoFlow !== null && lvoFlow > 300)        { hsCrit++; hsList.push('LVO >300'); }
  if (pdaSz !== null && pdaSz >= 1.5)           { hsCrit++; hsList.push(`Size ${pdaSz}mm`); }
  if (laAoN !== null && laAoN >= 1.4)           { hsCrit++; hsList.push('LA/Ao ≥1.4'); }
  if (daoAbn)                                   { hsCrit++; hsList.push('dAo steal/absent'); }
  if (isPreterm && eaN !== null && eaN > 0.85)  { hsCrit++; hsList.push('E/A ↑'); }
  if (ivrtN !== null && ivrtN < 30)             { hsCrit++; hsList.push('IVRT <30ms'); }

  if (pda.present === 'Present') {
    if (pdaSz === null) {
      wrn.push('PDA detected — size not measured, hsPDA scoring incomplete');
    } else if (hsCrit >= 2) {
      sev.push(`hsPDA — Hemodynamically Significant PDA (${hsCrit}/6: ${hsList.join(', ')})`);
      sug.push('🔴 hsPDA: Fluid restrict to 80 ml/kg/day. Medical therapy: IV Paracetamol 15mg/kg/6h (3–7 day cycle) OR IV Ibuprofen. Repeat echo in 48–72 h.');
    } else if (hsCrit === 1) {
      wrn.push(`Borderline Significant PDA (${hsCrit}/6: ${hsList.join(', ')})`);
      sug.push('⚠ Borderline PDA: Fluid restrict to 100–120 ml/kg/day. Close monitoring, repeat echo in 24–48 h.');
    } else {
      nrm.push(`Non-significant PDA (0/6 criteria) — ${pdaSz}mm, ${pda.flow}`);
    }
  } else if (pda.present === 'Closed / Ligated') {
    nrm.push('PDA Closed / Post-ligation');
  } else {
    nrm.push('No active PDA identified');
  }

  // — Shock & Systemic Perfusion —
  if (svcFlow !== null && svcFlow < 40) {
    sev.push(`Low Systemic Blood Flow — SVC Flow ${svcFlow} ml/kg/min (SHOCK)`);
    sug.push('🔴 Low SVC Flow: NaCl 0.9% 10 ml/kg bolus if IVC collapsible. Dobutamine/Dopamine. Target SVC Flow >40 ml/kg/min.');
  }
  if (ivcIdx !== null && ivcIdx > 40) {
    wrn.push(`Hypovolemia — IVC-CI ${ivcIdx}% (Fluid Responsive)`);
    sug.push('⚠ Fluid Responsive: NaCl 0.9% bolus 10 ml/kg over 20 min. Reassess post-bolus.');
  }
  const smaRiN = pN(lv.smaRi);
  if (smaRiN !== null && smaRiN > 0.85)
    wrn.push(`Elevated SMA RI (${smaRiN}) — ↓ Intestinal Perfusion / NEC Risk`);
  const mrN = pN(lv.mrJet);
  if (mrN !== null && mrN < 25)
    wrn.push(`Low MR Jet (${mrN} mmHg) — Low LVSP / Volume Overload`);

  if (sev.length === 0 && wrn.length === 0) {
    nrm.push('Cardiac structure and hemodynamic function within normal limits');
    sug.push('✓ Continue routine supportive care. Repeat echo as clinically indicated.');
  }
  return { sev, wrn, nrm, sug };
};

export const makeRep = (s: AppState): string => {
  const { pt, lvo, pda, rv, lv, svc, str, lines, notes,
    lvoSv, lvoFlow, svcSv, svcFlow, ivcIdx, d1d2, paatRatio, rvsp, isPreterm, dx } = s;
  const SEP = '─'.repeat(34); let t = '';
  t += `*NICU RSUD dr. SOEDONO MADIUN*\n*TARGETED NEONATAL ECHOCARDIOGRAPHY REPORT*\n${SEP}\n`;
  t += `Examiner  : ${pt.examiner}\nDate      : ${pt.date} | Time: ${pt.time}\n`;
  if (pt.indication) t += `Indication: ${pt.indication}\n`;
  t += `\n*PATIENT DETAILS*\n`;
  t += `Name   : ${pt.name || '—'}  |  MRN: ${pt.rm || '—'}\n`;
  t += `Weight : ${pt.w || '—'} kg  |  GA: ${pt.gest || '—'} weeks  (${isPreterm ? 'PRETERM' : 'TERM'})\n\n`;

  t += `${SEP}\n*[A] PDA & LEFT VENTRICULAR OUTPUT*\n${SEP}\n`;
  t += `D_LVOT: ${lvo.lvotD || '—'} cm | VTI: ${lvo.lvotVti || '—'} cm | HR: ${lvo.hr || '—'} bpm\n`;
  if (lvoSv) t += `SV     = 0.785 × ${lvo.lvotD}² × ${lvo.lvotVti} = *${lvoSv} ml*\n`;
  t += lvoFlow !== null
    ? `*LVO   = ${lvoFlow} ml/kg/min* — ${I.LVO(lvoFlow)?.t || ''}\n`
    : `LVO    = — (incomplete data)\n`;
  t += `\nPDA Status: ${pda.present}\n`;
  if (pda.present === 'Present') {
    if (pda.size) t += `Size     : *${pda.size} mm* — ${I.PDA(pda.size)?.t || ''}\n`;
    if (pda.flow) t += `Flow     : ${pda.flow}\n`;
    if (pda.laAo) t += `LA/Ao    : ${pda.laAo} — ${I.LAAO(pda.laAo)?.t || ''}\n`;
    t += `dAo Flow : ${pda.dao}\n`;
  }
  if (pda.mitralEa) t += `MV E/A   : ${pda.mitralEa} — ${I.MEA(pda.mitralEa, isPreterm)?.t || ''}\n`;
  if (pda.ivrt)     t += `IVRT     : ${pda.ivrt} ms — ${I.IVRT(pda.ivrt)?.t || ''}\n`;
  if (pda.lpaVel)   t += `LPA Vel  : ${pda.lpaVel} m/s — ${I.LPA(pda.lpaVel)?.t || ''}\n`;

  t += `\n${SEP}\n*[B] PPHN & RIGHT VENTRICULAR FUNCTION*\n${SEP}\n`;
  if (rv.trGrad) t += `TR Gradient  : *${rv.trGrad} mmHg* → RVSP≈${rvsp} mmHg — ${I.TR(rv.trGrad)?.t || ''}\n`;
  if (paatRatio !== null) t += `PAAT/RVET    : *${paatRatio}* (${rv.paat}/${rv.rvet} ms) — ${I.PR(paatRatio)?.t || ''}\n`;
  if (rv.tapse)  t += `TAPSE        : *${rv.tapse} mm* — ${I.TAPSE(rv.tapse)?.t || ''}\n`;
  if (d1d2 !== null) t += `d1/d2        : *${d1d2}* (d1:${rv.d1} / d2:${rv.d2} mm) — ${I.D12(d1d2)?.t || ''}\n`;
  if (rv.tvEa)   t += `TV E/A       : ${rv.tvEa} — ${I.TVEA(rv.tvEa)?.t || ''}\n`;
  t += `PA Doppler   : ${rv.paDoppler}\nSeptal Config: ${rv.septum}\n`;

  t += `\n${SEP}\n*[C] SHOCK & SYSTEMIC PERFUSION*\n${SEP}\n`;
  t += `D_SVC: ${svc.d || '—'} mm | VTI: ${svc.vti || '—'} cm | HR: ${lvo.hr || '—'} bpm\n`;
  if (svcSv) t += `SV      = 0.785 × (${svc.d}/10)² × ${svc.vti} = *${svcSv} ml*\n`;
  t += svcFlow !== null
    ? `*SVC Flow = ${svcFlow} ml/kg/min* — ${I.SVC(svcFlow)?.t || ''}\n`
    : `SVC Flow  = — (incomplete data)\n`;
  t += `Contractility: ${lv.ct}\n`;
  if (lv.ef)    t += `EF (Simpson): ${lv.ef}% — ${I.EF(lv.ef)?.t || ''}\n`;
  if (lv.fs)    t += `FS          : ${lv.fs}% — ${I.FS(lv.fs)?.t || ''}\n`;
  if (lv.mrJet) t += `MR Jet (CW) : ${lv.mrJet} mmHg — ${I.MR(lv.mrJet)?.t || ''}\n`;
  if (ivcIdx !== null) t += `IVC-CI      : ${ivcIdx}% (max:${rv.ivcMax} / min:${rv.ivcMin} mm) — ${I.IVC(ivcIdx)?.t || ''}\n`;
  if (lv.smaRi) t += `SMA RI      : ${lv.smaRi} — ${I.SMA(lv.smaRi)?.t || ''}\n`;

  t += `\n${SEP}\n*[D] STRUCTURAL ASSESSMENT*\n${SEP}\n`;
  t += `Situs    : ${str.situs} | Aortic Arch: ${str.arcus}\n`;
  t += `Ao Valve : ${str.aoValve} | Pulm Valve: ${str.pulmoValve}\n`;
  if (str.pfoType !== 'Intact') t += `PFO: ${str.pfoType}${str.pfoSize ? ' ' + str.pfoSize + 'mm' : ''} Shunt ${str.pfoDir}\n`;
  if (str.asdType !== 'Intact') t += `ASD: ${str.asdType}${str.asdSize ? ' ' + str.asdSize + 'mm' : ''} Shunt ${str.asdDir}\n`;
  if (str.vsdType !== 'Intact') t += `VSD: ${str.vsdType}${str.vsdSize ? ' ' + str.vsdSize + 'mm' : ''} Shunt ${str.vsdDir}\n`;
  const la = [];
  if (lines.ett)  la.push(`ETT:${lines.ett}`);
  if (lines.uvc)  la.push(`UVC:${lines.uvc}`);
  if (lines.uac)  la.push(`UAC:${lines.uac}`);
  if (lines.picc) la.push(`PICC:${lines.picc}`);
  if (lines.other) la.push(lines.other);
  if (la.length) t += `Lines: ${la.join(' | ')}\n`;

  t += `\n${SEP}\n*CONCLUSIONS & DIAGNOSES*\n${SEP}\n`;
  dx.sev.forEach((d, i) => { t += `${i + 1}. 🔴 ${d}\n`; });
  dx.wrn.forEach((d, i) => { t += `${dx.sev.length + i + 1}. ⚠ ${d}\n`; });
  dx.nrm.forEach((d, i) => { t += `${dx.sev.length + dx.wrn.length + i + 1}. ✓ ${d}\n`; });
  t += `\n*CLINICAL RECOMMENDATIONS*\n`;
  dx.sug.forEach((s, i) => { t += `${i + 1}. ${s}\n`; });
  if (notes) t += `\n*ADDITIONAL NOTES:*\n${notes}\n`;
  t += `\n${SEP}\n_TNE Master Pro v13 | NICU dr. Soedono | Examiner: dr. MDR_`;
  return t;
};
