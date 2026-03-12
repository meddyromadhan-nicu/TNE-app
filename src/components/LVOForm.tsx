import React from 'react';
import { LVOData, InterpretationResult } from '../types';
import { Lbl, Inp, ReadOut, CalcWrap } from './Common';
import { I } from '../utils';

interface LVOFormProps {
  data: LVOData;
  setData: (data: LVOData) => void;
  lvoFlow: number | null;
  lvoSv: number | null;
}

const LVOForm: React.FC<LVOFormProps> = ({ data, setData, lvoFlow, lvoSv }) => {
  const handleChange = (field: keyof LVOData, value: string) => {
    setData({ ...data, [field]: value });
  };

  return (
    <CalcWrap
      title="Left Ventricular Output"
      fmla={`SV (ml)  = 0.785 × D_LVOT(cm)² × VTI(cm)\nLVO      = SV × HR ÷ Weight(kg)\nNormal: 150–300 ml/kg/min  [Evans & Kluckow 2000]`}
    >
      <div className="grid grid-cols-3 gap-2 mb-[10px]">
        <div>
          <Lbl ch="Heart Rate" u="bpm" />
          <Inp 
            type="number" 
            val={data.hr} 
            set={(v) => handleChange('hr', v)} 
            ph="150" 
          />
        </div>
        <div>
          <Lbl ch="D_LVOT" u="⚠ cm" />
          <Inp 
            type="number" 
            step="0.01" 
            val={data.lvotD} 
            set={(v) => handleChange('lvotD', v)} 
            ph="0.50" 
            hi 
          />
        </div>
        <div>
          <Lbl ch="VTI" u="cm" />
          <Inp 
            type="number" 
            step="0.1" 
            val={data.lvotVti} 
            set={(v) => handleChange('lvotVti', v)} 
            ph="10.0" 
          />
        </div>
      </div>
      <ReadOut 
        val={lvoFlow} 
        unit="ml/kg/min" 
        sub={lvoSv !== null ? `SV = ${lvoSv} ml` : null} 
        r={I.LVO(lvoFlow)} 
        color="var(--teal)" 
      />
    </CalcWrap>
  );
};

export default LVOForm;
