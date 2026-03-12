export interface PatientDetails {
  name: string;
  rm: string;
  gest: string;
  w: string;
  examiner: string;
  date: string;
  time: string;
  indication: string;
}

export interface LVOData {
  hr: string;
  lvotD: string;
  lvotVti: string;
}

export interface PDAData {
  present: string;
  size: string;
  flow: string;
  laAo: string;
  dao: string;
  mitralEa: string;
  ivrt: string;
  lpaVel: string;
}

export interface RVData {
  trGrad: string;
  tapse: string;
  tvEa: string;
  d1: string;
  d2: string;
  paat: string;
  rvet: string;
  paDoppler: string;
  septum: string;
  ivcMax: string;
  ivcMin: string;
}

export interface LVData {
  ef: string;
  fs: string;
  ct: string;
  mrJet: string;
  smaRi: string;
}

export interface SVCData {
  d: string;
  vti: string;
}

export interface StructuralData {
  situs: string;
  arcus: string;
  aoValve: string;
  pulmoValve: string;
  pfoType: string;
  pfoSize: string;
  pfoDir: string;
  asdType: string;
  asdSize: string;
  asdDir: string;
  vsdType: string;
  vsdSize: string;
  vsdDir: string;
}

export interface LinesData {
  ett: string;
  uvc: string;
  uac: string;
  picc: string;
  other: string;
}

export interface InterpretationResult {
  c: 'ok' | 'wn' | 'dn' | 'if';
  t: string;
}

export interface DiagnosisResults {
  sev: string[];
  wrn: string[];
  nrm: string[];
  sug: string[];
}

export interface AppState {
  pt: PatientDetails;
  lvo: LVOData;
  pda: PDAData;
  rv: RVData;
  lv: LVData;
  svc: SVCData;
  str: StructuralData;
  lines: LinesData;
  notes: string;
  lvoSv: number | null;
  lvoFlow: number | null;
  svcSv: number | null;
  svcFlow: number | null;
  ivcIdx: number | null;
  d1d2: number | null;
  paatRatio: number | null;
  rvsp: number | null;
  isPreterm: boolean;
  dx: DiagnosisResults;
}
