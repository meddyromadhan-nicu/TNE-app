import React, { useState, useMemo, useRef } from 'react';
import { PatientDetails, LVOData, PDAData, RVData, LVData, SVCData, StructuralData, LinesData, AppState } from './types';
import { pN, I, runDx, makeRep } from './utils';
import { Lbl, Inp, Sel, Bdg, ReadOut, CalcWrap, SectBox, Card } from './components/Common';
import LVOForm from './components/LVOForm';

const App: React.FC = () => {
  const [tab, setTab] = useState('A');
  const prevRef = useRef<HTMLTextAreaElement>(null);
  const now = new Date();
  const initDate = now.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
  const initTime = now.getHours().toString().padStart(2, '0') + ':' + now.getMinutes().toString().padStart(2, '0');

  const [pt, setPt] = useState<PatientDetails>({
    name: '',
    rm: '',
    gest: '',
    w: '',
    examiner: 'dr. Meddy Romadhan SpA SubspNeo (K)',
    date: initDate,
    time: initTime,
    indication: ''
  });
  const [lvo, setLvo] = useState<LVOData>({ hr: '', lvotD: '', lvotVti: '' });
  const [pda, setPda] = useState<PDAData>({
    present: 'Present',
    size: '',
    flow: 'L-R Pulsatile',
    laAo: '',
    dao: 'Antegrade (Normal)',
    mitralEa: '',
    ivrt: '',
    lpaVel: ''
  });
  const [rv, setRv] = useState<RVData>({
    trGrad: '',
    tapse: '',
    tvEa: '',
    d1: '',
    d2: '',
    paat: '',
    rvet: '',
    paDoppler: 'Laminar (Normal)',
    septum: 'Normal (Round LV)',
    ivcMax: '',
    ivcMin: ''
  });
  const [lv, setLv] = useState<LVData>({ ef: '', fs: '', ct: 'Good', mrJet: '', smaRi: '' });
  const [svc, setSvc] = useState<SVCData>({ d: '', vti: '' });
  const [str, setStr] = useState<StructuralData>({
    situs: 'Solitus',
    arcus: 'Left (Normal)',
    aoValve: 'Normal',
    pulmoValve: 'Normal',
    pfoType: 'Intact',
    pfoSize: '',
    pfoDir: 'L-R',
    asdType: 'Intact',
    asdSize: '',
    asdDir: 'L-R',
    vsdType: 'Intact',
    vsdSize: '',
    vsdDir: 'L-R'
  });
  const [lines, setLines] = useState<LinesData>({ ett: '', uvc: '', uac: '', picc: '', other: '' });
  const [notes, setNotes] = useState('');

  // Derived calculations
  const isPreterm = pN(pt.gest) !== null && (pN(pt.gest) as number) < 37;
  const W = pN(pt.w), HR = pN(lvo.hr);
  const lvotD = pN(lvo.lvotD), lvotVti = pN(lvo.lvotVti);
  const lvoSv = lvotD !== null && lvotVti !== null ? +(0.785398 * lvotD * lvotD * lvotVti).toFixed(3) : null;
  const lvoFlow = lvoSv !== null && HR !== null && W !== null && W > 0 ? +(lvoSv * HR / W).toFixed(0) : null;
  
  const svcD = pN(svc.d), svcVti = pN(svc.vti);
  const svcSv = svcD !== null && svcVti !== null ? +(0.785398 * Math.pow(svcD / 10, 2) * svcVti).toFixed(3) : null;
  const svcFlow = svcSv !== null && HR !== null && W !== null && W > 0 ? +(svcSv * HR / W).toFixed(0) : null;
  
  const ivcMax = pN(rv.ivcMax), ivcMin = pN(rv.ivcMin);
  const ivcIdx = ivcMax !== null && ivcMin !== null && ivcMax > 0 ? +((ivcMax - ivcMin) / ivcMax * 100).toFixed(0) : null;
  
  const d1n = pN(rv.d1), d2n = pN(rv.d2);
  const d1d2 = d1n !== null && d2n !== null && d2n > 0 ? +(d1n / d2n).toFixed(2) : null;
  
  const paatn = pN(rv.paat), rvetn = pN(rv.rvet);
  const paatRatio = paatn !== null && rvetn !== null && rvetn > 0 ? +(paatn / rvetn).toFixed(2) : null;
  
  const rvsp = pN(rv.trGrad) !== null ? (pN(rv.trGrad) as number) + 5 : null;

  const engineState: Partial<AppState> = {
    pt, lvo, pda, rv, lv, svc, str, lines, notes,
    lvoSv, lvoFlow, svcSv, svcFlow, ivcIdx, d1d2, paatRatio, rvsp, isPreterm
  };

  const dx = useMemo(() => runDx(engineState), [
    pt.gest, pt.w, lvo.hr, lvo.lvotD, lvo.lvotVti,
    pda.present, pda.size, pda.flow, pda.laAo, pda.dao, pda.mitralEa, pda.ivrt, pda.lpaVel,
    rv.trGrad, rv.tapse, rv.tvEa, rv.d1, rv.d2, rv.paat, rv.rvet, rv.paDoppler, rv.septum, rv.ivcMax, rv.ivcMin,
    lv.ef, lv.fs, lv.ct, lv.mrJet, lv.smaRi,
    svc.d, svc.vti,
    str.situs, str.arcus, str.aoValve, str.pulmoValve,
    str.pfoType, str.pfoSize, str.pfoDir, str.asdType, str.asdSize, str.asdDir,
    str.vsdType, str.vsdSize, str.vsdDir,
    lvoSv, lvoFlow, svcSv, svcFlow, ivcIdx, d1d2, paatRatio, rvsp, isPreterm
  ]);

  const copyRep = async () => {
    const fullState: AppState = { ...engineState as AppState, dx };
    const text = makeRep(fullState);
    try {
      await navigator.clipboard.writeText(text);
      alert('✅ Report copied to clipboard!');
    } catch (e) {
      if (prevRef.current) {
        prevRef.current.select();
        document.execCommand('copy');
        alert('✅ Copied!');
      }
    }
  };

  const totalAlerts = dx.sev.length + dx.wrn.length;
  const TAB_ORDER = ['A', 'B', 'C', 'D', 'DX', 'R'];
  const TABS = [
    { id: 'A', label: '📡 PDA & LVO' },
    { id: 'B', label: '⚡ PPHN & RV' },
    { id: 'C', label: '💉 Shock' },
    { id: 'D', label: '🏗️ Structural' },
    { id: 'DX', label: `🩺 Dx${totalAlerts ? ' (' + totalAlerts + ')' : ''}`, alert: totalAlerts > 0 },
    { id: 'R', label: '📋 Report' },
  ];

  const prevTab = () => {
    const i = TAB_ORDER.indexOf(tab);
    if (i > 0) setTab(TAB_ORDER[i - 1]);
  };
  const nextTab = () => {
    const i = TAB_ORDER.indexOf(tab);
    if (i < TAB_ORDER.length - 1) setTab(TAB_ORDER[i + 1]);
  };

  return (
    <div className="max-w-[560px] mx-auto">
      {/* HEADER */}
      <div className="hdr">
        <div className="flex items-center justify-between gap-2">
          <div>
            <div className="text-[#0ea5e9] font-mono font-extrabold text-[0.62rem] tracking-[0.18em]">
              <span className="pulse inline-block w-[7px] h-[7px] bg-[#22c55e] rounded-full mr-[7px] align-middle" />
              NICU · RSUD dr. SOEDONO
            </div>
            <div className="text-[#6a8faa] text-[0.56rem] mt-[2px] tracking-wider">
              Targeted Neonatal Echocardiography · v14
            </div>
          </div>
          <div className="text-right shrink-0 flex items-center gap-[6px]">
            {isPreterm ? (
              <span className="bdg wn text-[0.56rem] px-[7px] py-[3px]">👶 PRETERM</span>
            ) : pt.gest ? (
              <span className="bdg ok text-[0.56rem] px-[7px] py-[3px]">🍼 TERM</span>
            ) : (
              <span className="bdg if text-[0.56rem] px-[7px] py-[3px]">GA —</span>
            )}
            {pt.w && <div className="font-mono text-[0.62rem] text-[#0ea5e9] mt-[3px]">Wt {pt.w} kg</div>}
          </div>
        </div>
        <div className="tabs">
          {TABS.map((t) => (
            <button
              key={t.id}
              className={`tab-btn${tab === t.id ? ' on' : ''}${t.alert && tab !== t.id ? ' alert-tab' : ''}`}
              onClick={() => setTab(t.id)}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      <div className="p-[13px] px-3 fu" key={tab}>
        {/* TAB A — PDA & LVO */}
        {tab === 'A' && (
          <>
            <Card accent="var(--teal)" icon="📋" label="Patient Details">
              <div className="mb-[10px]">
                <Lbl ch="Examiner" />
                <Inp val={pt.examiner} set={(v) => setPt({ ...pt, examiner: v })} />
              </div>
              <div className="mb-[10px]">
                <Lbl ch="Indication" />
                <Inp val={pt.indication} set={(v) => setPt({ ...pt, indication: v })} ph="e.g. PDA evaluation, PPHN, Low output state..." />
              </div>
              <div className="grid grid-cols-2 gap-[10px] mb-[10px]">
                <div>
                  <Lbl ch="Patient Name" />
                  <Inp val={pt.name} set={(v) => setPt({ ...pt, name: v })} ph="Patient name..." />
                </div>
                <div>
                  <Lbl ch="MRN" />
                  <Inp val={pt.rm} set={(v) => setPt({ ...pt, rm: v })} ph="MRN-..." />
                </div>
              </div>
              <div className="grid grid-cols-3 gap-2">
                <div>
                  <Lbl ch="Weight" u="kg" />
                  <Inp type="number" step="0.01" val={pt.w} set={(v) => setPt({ ...pt, w: v })} ph="1.00" />
                </div>
                <div>
                  <Lbl ch="Gestation" u="wks" />
                  <Inp type="number" val={pt.gest} set={(v) => setPt({ ...pt, gest: v })} ph="28" />
                </div>
                <div>
                  <Lbl ch="Time" />
                  <input type="time" className="fld" value={pt.time} onChange={(e) => setPt({ ...pt, time: e.target.value })} />
                </div>
              </div>
            </Card>

            <Card accent="var(--teal2)" icon="📊" label="LVO Calculator">
              <LVOForm 
                data={lvo} 
                setData={setLvo} 
                lvoFlow={lvoFlow} 
                lvoSv={lvoSv} 
              />
            </Card>

            <Card accent="var(--teal2)" icon="❤️" label="PDA Assessment">
              <div className="grid grid-cols-2 gap-[10px] mb-[10px]">
                <div>
                  <Lbl ch="PDA Status" />
                  <Sel val={pda.present} set={(v) => setPda({ ...pda, present: v })} opts={['Present', 'Not Identified', 'Closed / Ligated']} />
                </div>
                <div>
                  <Lbl ch="PDA Size" u="mm" />
                  <Inp type="number" step="0.1" val={pda.size} set={(v) => setPda({ ...pda, size: v })} ph="1.5" />
                  <Bdg r={I.PDA(pda.size)} />
                </div>
              </div>
              <div className="mb-[10px]">
                <Lbl ch="Flow Pattern" />
                <Sel val={pda.flow} set={(v) => setPda({ ...pda, flow: v })} opts={['L-R Pulsatile', 'L-R Continuous', 'Bidirectional', 'R-L (PPHN)', 'Closed']} />
              </div>
              <div className="grid grid-cols-2 gap-[10px] mb-[10px]">
                <div>
                  <Lbl ch="LA/Ao Ratio" />
                  <Inp type="number" step="0.01" val={pda.laAo} set={(v) => setPda({ ...pda, laAo: v })} ph="1.3" />
                  <Bdg r={I.LAAO(pda.laAo)} />
                </div>
                <div>
                  <Lbl ch="dAo Diastolic Flow" />
                  <Sel val={pda.dao} set={(v) => setPda({ ...pda, dao: v })} opts={['Antegrade (Normal)', 'Absent Diastolic Flow', 'Retrograde (Steal!)']} />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-[10px] mb-[10px]">
                <div>
                  <Lbl ch="Mitral E/A" />
                  <Inp type="number" step="0.01" val={pda.mitralEa} set={(v) => setPda({ ...pda, mitralEa: v })} ph="0.70" />
                  <Bdg r={I.MEA(pda.mitralEa, isPreterm)} />
                </div>
                <div>
                  <Lbl ch="IVRT" u="ms" />
                  <Inp type="number" val={pda.ivrt} set={(v) => setPda({ ...pda, ivrt: v })} ph="40" />
                  <Bdg r={I.IVRT(pda.ivrt)} />
                </div>
              </div>
              <div>
                <Lbl ch="LPA Systolic Velocity" u="m/s" />
                <Inp type="number" step="0.1" val={pda.lpaVel} set={(v) => setPda({ ...pda, lpaVel: v })} ph="1.8" />
                <Bdg r={I.LPA(pda.lpaVel)} />
              </div>
              <div className="note">LPA Vel: PPHN marker — normal &lt;2.0 m/s [van Loon 1996]</div>
            </Card>
          </>
        )}

        {/* TAB B — PPHN & RV */}
        {tab === 'B' && (
          <>
            <Card accent="var(--red)" icon="⚡" label="PPHN Assessment">
              <div className="grid grid-cols-2 gap-3 mb-3">
                <div>
                  <Lbl ch="TR Gradient" u="mmHg" />
                  <Inp type="number" val={rv.trGrad} set={(v) => setRv({ ...rv, trGrad: v })} ph="25" />
                  <Bdg r={I.TR(rv.trGrad)} />
                  {rvsp && <div className="rvsp-pill">📐 RVSP ≈ {rvsp} mmHg</div>}
                </div>
                <div>
                  <Lbl ch="TAPSE" u="mm" />
                  <Inp type="number" step="0.1" val={rv.tapse} set={(v) => setRv({ ...rv, tapse: v })} ph="8" />
                  <Bdg r={I.TAPSE(rv.tapse)} />
                </div>
              </div>

              <CalcWrap title="PAAT / RVET Ratio" fmla={`>0.40 Normal | 0.31–0.40 Borderline | <0.31 PPHN | <0.20 Severe\n[Jain & Shah 2011]`}>
                <div className="grid grid-cols-2 gap-2 mb-2">
                  <div>
                    <Lbl ch="PAAT" u="ms" />
                    <Inp type="number" val={rv.paat} set={(v) => setRv({ ...rv, paat: v })} ph="90" />
                  </div>
                  <div>
                    <Lbl ch="RVET" u="ms" />
                    <Inp type="number" val={rv.rvet} set={(v) => setRv({ ...rv, rvet: v })} ph="210" />
                  </div>
                </div>
                {paatRatio !== null && <ReadOut val={paatRatio} unit="PAAT/RVET" r={I.PR(paatRatio)} color="var(--red)" />}
              </CalcWrap>

              <CalcWrap title="d1 / d2 Septal Ratio" fmla={`>0.90 Circular LV — Normal\n0.70–0.90 D-Shape — Elevated RV Pressure\n<0.70 Crescent LV — Severe RV Overload`}>
                <div className="grid grid-cols-2 gap-2 mb-2">
                  <div>
                    <Lbl ch="d1" u="mm (long axis)" />
                    <Inp type="number" step="0.1" val={rv.d1} set={(v) => setRv({ ...rv, d1: v })} ph="14" />
                  </div>
                  <div>
                    <Lbl ch="d2" u="mm (short axis)" />
                    <Inp type="number" step="0.1" val={rv.d2} set={(v) => setRv({ ...rv, d2: v })} ph="14" />
                  </div>
                </div>
                {d1d2 !== null && <ReadOut val={d1d2} unit="d1/d2 ratio" r={I.D12(d1d2)} color="var(--purple)" />}
              </CalcWrap>

              <div className="grid grid-cols-2 gap-[10px] mb-[10px]">
                <div>
                  <Lbl ch="PA Doppler Pattern" />
                  <Sel val={rv.paDoppler} set={(v) => setRv({ ...rv, paDoppler: v })} opts={['Laminar (Normal)', 'Triangle / Early peak', 'Notched / Flying-W (PPHN)']} />
                </div>
                <div>
                  <Lbl ch="TV E/A" />
                  <Inp type="number" step="0.01" val={rv.tvEa} set={(v) => setRv({ ...rv, tvEa: v })} ph="0.75" />
                  <Bdg r={I.TVEA(rv.tvEa)} />
                </div>
              </div>
              <div>
                <Lbl ch="Septal Configuration" />
                <Sel val={rv.septum} set={(v) => setRv({ ...rv, septum: v })} opts={['Normal (Round LV)', 'Flat (Mild RV Pressure)', 'Bowing in LV Diastole (Vol+Press)', 'Paradoxical (Severe RV Overload)']} />
              </div>
              <div className="note">Neonatal TAPSE normal ≥6mm [Koestenberger 2011] · TV E/A normal ≥0.70</div>
            </Card>
          </>
        )}

        {/* TAB C — SHOCK */}
        {tab === 'C' && (
          <>
            <Card accent="var(--purple)" icon="💉" label="SVC Flow — Systemic Venous Return">
              <CalcWrap title="SVC Flow Calculator" fmla={`SV (ml)  = 0.785 × (D_mm/10)² × VTI(cm)\nFlow     = SV × HR ÷ Weight(kg)\nNormal: >40 ml/kg/min  [Kluckow & Evans 2000]`}>
                <div className="grid grid-cols-2 gap-[10px] mb-[10px]">
                  <div>
                    <Lbl ch="D_SVC" u="⚠ mm" />
                    <Inp type="number" step="0.1" val={svc.d} set={(v) => setSvc({ ...svc, d: v })} ph="6.5" hi />
                  </div>
                  <div>
                    <Lbl ch="VTI_SVC" u="cm" />
                    <Inp type="number" step="0.1" val={svc.vti} set={(v) => setSvc({ ...svc, vti: v })} ph="8.5" />
                  </div>
                </div>
                <ReadOut val={svcFlow} unit="ml/kg/min" sub={svcSv !== null ? `SV = ${svcSv} ml` : null} r={I.SVC(svcFlow)} color="var(--purple)" />
              </CalcWrap>
            </Card>

            <Card accent="var(--purple)" icon="❤️" label="LV Function">
              <div className="grid grid-cols-2 gap-[10px] mb-[10px]">
                <div>
                  <Lbl ch="EF (Simpson)" u="%" />
                  <Inp type="number" val={lv.ef} set={(v) => setLv({ ...lv, ef: v })} ph="60" />
                  <Bdg r={I.EF(lv.ef)} />
                </div>
                <div>
                  <Lbl ch="FS" u="%" />
                  <Inp type="number" val={lv.fs} set={(v) => setLv({ ...lv, fs: v })} ph="35" />
                  <Bdg r={I.FS(lv.fs)} />
                </div>
              </div>
              <div className="mb-[10px]">
                <Lbl ch="Contractility (Eyeball)" />
                <Sel val={lv.ct} set={(v) => setLv({ ...lv, ct: v })} opts={['Good', 'Mildly Reduced', 'Poor']} />
              </div>
              <div className="grid grid-cols-2 gap-[10px] mb-[10px]">
                <div>
                  <Lbl ch="MR Jet (CW)" u="mmHg" />
                  <Inp type="number" val={lv.mrJet} set={(v) => setLv({ ...lv, mrJet: v })} ph="35" />
                  <Bdg r={I.MR(lv.mrJet)} />
                </div>
                <div>
                  <Lbl ch="SMA Resistive Index" />
                  <Inp type="number" step="0.01" val={lv.smaRi} set={(v) => setLv({ ...lv, smaRi: v })} ph="0.72" />
                  <Bdg r={I.SMA(lv.smaRi)} />
                </div>
              </div>

              <CalcWrap title="IVC Collapsibility Index" fmla={`IVC-CI = (D_max − D_min) / D_max × 100%\n>40%: Fluid Responsive | <35%: Adequate Filling\n⚠ Limited validation in mechanically ventilated neonates`}>
                <div className="grid grid-cols-2 gap-2 mb-2">
                  <div>
                    <Lbl ch="IVC Max" u="mm (expiration)" />
                    <Inp type="number" step="0.1" val={rv.ivcMax} set={(v) => setRv({ ...rv, ivcMax: v })} ph="6.0" />
                  </div>
                  <div>
                    <Lbl ch="IVC Min" u="mm (inspiration)" />
                    <Inp type="number" step="0.1" val={rv.ivcMin} set={(v) => setRv({ ...rv, ivcMin: v })} ph="3.0" />
                  </div>
                </div>
                {ivcIdx !== null && <ReadOut val={ivcIdx + '%'} unit="IVC-CI" r={I.IVC(ivcIdx)} color="var(--teal2)" />}
              </CalcWrap>
            </Card>
          </>
        )}

        {/* TAB D — STRUCTURAL */}
        {tab === 'D' && (
          <>
            <Card accent="#94a3b8" icon="🏗️" label="Structural Assessment">
              <div className="grid grid-cols-2 gap-[10px] mb-[10px]">
                <div>
                  <Lbl ch="Situs" />
                  <Sel val={str.situs} set={(v) => setStr({ ...str, situs: v })} opts={['Solitus', 'Inversus', 'Ambiguous']} />
                </div>
                <div>
                  <Lbl ch="Aortic Arch" />
                  <Sel val={str.arcus} set={(v) => setStr({ ...str, arcus: v })} opts={['Left (Normal)', 'Right', 'Coarctation', 'Interrupted']} />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3 mb-3">
                <div>
                  <Lbl ch="Aortic Valve" />
                  <Sel val={str.aoValve} set={(v) => setStr({ ...str, aoValve: v })} opts={['Normal', 'Stenosis', 'Atresia', 'Bicuspid', 'Regurgitation']} />
                </div>
                <div>
                  <Lbl ch="Pulmonary Valve" />
                  <Sel val={str.pulmoValve} set={(v) => setStr({ ...str, pulmoValve: v })} opts={['Normal', 'Stenosis', 'Atresia', 'Regurgitation']} />
                </div>
              </div>
              <hr className="border-none border-t border-[#253548] my-3" />

              <SectBox label="Foramen Ovale / PFO">
                <Sel val={str.pfoType} set={(v) => setStr({ ...str, pfoType: v })} opts={[{ v: 'Intact', l: 'Intact / Closed' }, { v: 'Patent', l: 'Patent (PFO)' }]} />
                {str.pfoType === 'Patent' && (
                  <div className="grid grid-cols-2 gap-[10px] mt-2">
                    <div>
                      <Lbl ch="Size" u="mm" />
                      <Inp type="number" step="0.1" val={str.pfoSize} set={(v) => setStr({ ...str, pfoSize: v })} ph="3.0" />
                    </div>
                    <div>
                      <Lbl ch="Shunt Direction" />
                      <Sel val={str.pfoDir} set={(v) => setStr({ ...str, pfoDir: v })} opts={['L-R', 'Bidirectional', 'R-L']} />
                    </div>
                  </div>
                )}
              </SectBox>

              <SectBox label="Atrial Septal Defect (ASD)">
                <Sel
                  val={str.asdType}
                  set={(v) => setStr({ ...str, asdType: v })}
                  opts={[
                    { v: 'Intact', l: 'Intact' },
                    { v: 'Secundum', l: 'ASD Secundum' },
                    { v: 'Primum', l: 'ASD Primum' },
                    { v: 'Sinus Venosus', l: 'Sinus Venosus' }
                  ]}
                />
                {str.asdType !== 'Intact' && (
                  <div className="grid grid-cols-2 gap-[10px] mt-2">
                    <div>
                      <Lbl ch="Size" u="mm" />
                      <Inp type="number" step="0.1" val={str.asdSize} set={(v) => setStr({ ...str, asdSize: v })} ph="4.0" />
                    </div>
                    <div>
                      <Lbl ch="Shunt Direction" />
                      <Sel val={str.asdDir} set={(v) => setStr({ ...str, asdDir: v })} opts={['L-R', 'Bidirectional', 'R-L']} />
                    </div>
                  </div>
                )}
              </SectBox>

              <SectBox label="Ventricular Septal Defect (VSD)">
                <Sel
                  val={str.vsdType}
                  set={(v) => setStr({ ...str, vsdType: v })}
                  opts={[
                    { v: 'Intact', l: 'Intact' },
                    { v: 'Perimembranous', l: 'Perimembranous' },
                    { v: 'Muscular', l: 'Muscular' },
                    { v: 'Inlet', l: 'Inlet' },
                    { v: 'Outlet/Subarterial', l: 'Outlet / Subarterial' }
                  ]}
                />
                {str.vsdType !== 'Intact' && (
                  <div className="grid grid-cols-2 gap-[10px] mt-2">
                    <div>
                      <Lbl ch="Size" u="mm" />
                      <Inp type="number" step="0.1" val={str.vsdSize} set={(v) => setStr({ ...str, vsdSize: v })} ph="3.0" />
                    </div>
                    <div>
                      <Lbl ch="Shunt Direction" />
                      <Sel val={str.vsdDir} set={(v) => setStr({ ...str, vsdDir: v })} opts={['L-R', 'Bidirectional', 'R-L']} />
                    </div>
                  </div>
                )}
              </SectBox>

              <hr className="border-none border-t border-[#253548] my-3" />
              <div className="text-center text-[0.57rem] font-black text-[#6a8faa] tracking-widest uppercase mb-[10px]">LINE POSITIONS</div>
              <div className="grid grid-cols-2 gap-2 mb-2">
                <div>
                  <Lbl ch="ETT" />
                  <Inp val={lines.ett} set={(v) => setLines({ ...lines, ett: v })} ph="e.g. 1cm above carina" />
                </div>
                <div>
                  <Lbl ch="UVC" />
                  <Inp val={lines.uvc} set={(v) => setLines({ ...lines, uvc: v })} ph="Position..." />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-2 mb-2">
                <div>
                  <Lbl ch="UAC" />
                  <Inp val={lines.uac} set={(v) => setLines({ ...lines, uac: v })} ph="High / Low" />
                </div>
                <div>
                  <Lbl ch="PICC" />
                  <Inp val={lines.picc} set={(v) => setLines({ ...lines, picc: v })} ph="Tip position" />
                </div>
              </div>
              <div>
                <Lbl ch="Other Lines" />
                <Inp val={lines.other} set={(v) => setLines({ ...lines, other: v })} ph="CVC, PA catheter, etc..." />
              </div>
            </Card>
          </>
        )}

        {/* TAB DX — DIAGNOSIS */}
        {tab === 'DX' && (
          <>
            <Card accent="var(--red)" icon="🩺" label="Automated Hemodynamic Diagnosis">
              <div className="note mb-3">
                Based on entered echo data. Always validate against the full clinical picture. Ref: Evans/Kluckow 2000, Sehgal 2012, Jain & Shah 2011, Koestenberger 2011.
              </div>
              {dx.sev.length > 0 && (
                <>
                  <div className="dxlbl ls">🔴 Critical / Significant ({dx.sev.length})</div>
                  {dx.sev.map((d, i) => (
                    <div key={i} className="dxi dxs">
                      <span>🔴</span>
                      <span>{d}</span>
                    </div>
                  ))}
                </>
              )}
              {dx.wrn.length > 0 && (
                <>
                  <div className="dxlbl lw">⚠ Attention ({dx.wrn.length})</div>
                  {dx.wrn.map((d, i) => (
                    <div key={i} className="dxi dxw">
                      <span>⚠</span>
                      <span>{d}</span>
                    </div>
                  ))}
                </>
              )}
              {dx.nrm.length > 0 && (
                <>
                  <div className="dxlbl ln">✓ Normal</div>
                  {dx.nrm.map((d, i) => (
                    <div key={i} className="dxi dxn">
                      <span>✓</span>
                      <span>{d}</span>
                    </div>
                  ))}
                </>
              )}
              {dx.sug.length > 0 && (
                <>
                  <div className="dxlbl la mt-4">💡 Clinical Recommendations</div>
                  {dx.sug.map((s, i) => (
                    <div key={i} className="advi">
                      <span>→</span>
                      <span>{s}</span>
                    </div>
                  ))}
                </>
              )}
            </Card>

            <Card accent="var(--teal)" icon="📝" label="Additional Notes">
              <textarea
                className="w-full p-[11px] bg-[#1d2e40] border-[1.5px] border-[#2f4560] rounded-[9px] text-[14px] min-h-[90px] font-sans resize-y outline-none text-[#dceaf7]"
                placeholder="Additional clinical notes, context, or findings..."
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
              />
            </Card>
          </>
        )}

        {/* TAB R — REPORT */}
        {tab === 'R' && (
          <>
            <div className="card">
              <div className="card-hdr text-green-400">📋 Report Preview</div>
              <div className="cbody">
                <textarea ref={prevRef} className="rprev" value={makeRep({ ...engineState as AppState, dx })} readOnly />
              </div>
            </div>
            <div className="text-center text-[0.49rem] font-black text-[#1a3045] tracking-[0.3em] uppercase mb-20">TNE MASTER PRO v14 — NICU dr. SOEDONO — BY DR. MDR</div>
          </>
        )}
      </div>

      {/* STICKY FOOTER */}
      <div className="foot">
        {tab === 'R' ? (
          <button className="btnp" onClick={copyRep}>
            📋 COPY REPORT
          </button>
        ) : (
          <>
            {TAB_ORDER.indexOf(tab) > 0 && (
              <button className="btng" onClick={prevTab}>
                ← Back
              </button>
            )}
            <button className="btnp" onClick={nextTab}>
              {tab === 'DX' ? '📋 View Report' : tab === 'D' ? '🩺 View Diagnosis' : 'Next →'}
            </button>
          </>
        )}
      </div>
    </div>
  );
};

export default App;
