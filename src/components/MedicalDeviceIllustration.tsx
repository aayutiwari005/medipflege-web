export type MedicalDeviceKind =
  | 'cpap'
  | 'concentrator'
  | 'mask'
  | 'ecg'
  | 'monitor'
  | 'defibrillator'
  | 'cabinet'
  | 'therapy';

interface MedicalDeviceIllustrationProps {
  kind: MedicalDeviceKind;
  className?: string;
}

export function MedicalDeviceIllustration({
  kind,
  className = '',
}: MedicalDeviceIllustrationProps) {
  if (kind === 'mask') {
    return (
      <svg viewBox="0 0 320 240" className={className} aria-hidden="true">
        <ellipse cx="164" cy="210" rx="94" ry="12" fill="#d9e2e8" />
        <path d="M75 76C37 31 39 15 71 25c44 13 61 47 73 66" fill="none" stroke="#90a5b4" strokeWidth="9" />
        <path d="M245 76c38-45 36-61 4-51-44 13-61 47-73 66" fill="none" stroke="#90a5b4" strokeWidth="9" />
        <path d="M95 95c13-34 40-51 68-51s55 17 68 51l-19 78c-3 13-14 22-27 22h-44c-13 0-24-9-27-22L95 95Z" fill="#f8fbfc" stroke="#a9bac5" strokeWidth="7" />
        <path d="M108 101c16-16 32-23 55-23s39 7 55 23l-13 57c-2 8-9 13-17 13h-50c-8 0-15-5-17-13l-13-57Z" fill="#d7eef6" stroke="#b6c8d0" strokeWidth="4" />
        <path d="M144 118h38l12 27-31 16-31-16 12-27Z" fill="#34476f" />
        <path d="M163 161v24" stroke="#738896" strokeWidth="7" strokeLinecap="round" />
      </svg>
    );
  }

  if (kind === 'cabinet') {
    return (
      <svg viewBox="0 0 320 240" className={className} aria-hidden="true">
        <ellipse cx="164" cy="213" rx="94" ry="12" fill="#d9e2e8" />
        <path d="M84 195V49h152v146" fill="#fff" stroke="#aabac4" strokeWidth="7" />
        <path d="M97 64h126v67H97z" fill="#dff1f7" stroke="#95acb8" strokeWidth="5" />
        <path d="M105 122h110M111 136v56m98-56v56" stroke="#9eafb8" strokeWidth="5" />
        <path d="M74 195h172m-147 0-8 16m121-16 8 16" stroke="#7f929d" strokeWidth="7" strokeLinecap="round" />
        <path d="M113 78c23 13 48 13 72 0" stroke="#36a5c7" strokeWidth="5" />
      </svg>
    );
  }

  if (kind === 'therapy') {
    return (
      <svg viewBox="0 0 320 240" className={className} aria-hidden="true">
        <ellipse cx="162" cy="207" rx="104" ry="13" fill="#d9e2e8" />
        <path d="M73 144 98 72q8-20 30-20h94q24 0 29 22l16 70q5 22-19 28l-139 25q-32 6-36-17Z" fill="#fff" stroke="#aebdc6" strokeWidth="7" />
        <rect x="113" y="77" width="93" height="48" rx="7" fill="#34476f" />
        <rect x="122" y="85" width="75" height="32" rx="4" fill="#d4f1f2" />
        <path d="M132 104h14l8-10 13 17 9-11h13" fill="none" stroke="#18a394" strokeWidth="4" strokeLinecap="round" />
        <circle cx="229" cy="151" r="13" fill="#eaf0f2" stroke="#92a5af" strokeWidth="5" />
        <path d="M88 173c-25-23-30-45-12-62" fill="none" stroke="#8195a0" strokeWidth="5" />
        <path d="M77 112c-12-8-19-6-21 7m20-6c8-11 17-11 22-1" fill="none" stroke="#8195a0" strokeWidth="4" strokeLinecap="round" />
      </svg>
    );
  }

  if (kind === 'ecg' || kind === 'monitor' || kind === 'defibrillator') {
    const compact = kind === 'defibrillator';
    return (
      <svg viewBox="0 0 320 240" className={className} aria-hidden="true">
        <ellipse cx="160" cy="210" rx="104" ry="12" fill="#d9e2e8" />
        <path d={compact ? 'M73 82q0-15 17-15h140q17 0 17 15v92q0 17-17 17H90q-17 0-17-17Z' : 'M62 47q0-15 17-15h162q17 0 17 15v111q0 16-17 16H79q-17 0-17-16Z'} fill="#fff" stroke="#aebdc6" strokeWidth="7" />
        <rect x="84" y={compact ? 85 : 53} width="147" height={compact ? 62 : 83} rx="7" fill="#243b5f" />
        <rect x="93" y={compact ? 94 : 62} width="129" height={compact ? 44 : 65} rx="4" fill="#d9f0f2" />
        <path d={compact ? 'M102 117h19l9-12 15 25 12-16h52' : 'M102 94h22l10-17 16 42 17-29 12 16h31'} fill="none" stroke="#24a998" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
        <circle cx="104" cy={compact ? 164 : 181} r="7" fill="#32b59c" />
        <circle cx="129" cy={compact ? 164 : 181} r="7" fill="#ccd6dc" />
        <circle cx="154" cy={compact ? 164 : 181} r="7" fill="#ccd6dc" />
        {!compact && <path d="M127 174v27m66-27v27m-80 0h94" stroke="#8397a1" strokeWidth="6" strokeLinecap="round" />}
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 320 240" className={className} aria-hidden="true">
      <ellipse cx="163" cy="216" rx="110" ry="13" fill="#d9e2e8" />
      {kind === 'concentrator' ? (
        <>
          <rect x="88" y="33" width="145" height="170" rx="16" fill="#fff" stroke="#aebdc6" strokeWidth="7" />
          <path d="M126 33v-12a35 35 0 0 1 70 0v12" fill="none" stroke="#9eafb8" strokeWidth="8" strokeLinecap="round" />
          <rect x="107" y="55" width="107" height="54" rx="7" fill="#34476f" />
          <rect x="116" y="63" width="89" height="37" rx="4" fill="#d9f0f2" />
          <path d="M123 83h17l8-10 12 21 11-14h26" fill="none" stroke="#24a998" strokeWidth="4" strokeLinecap="round" />
          <path d="M107 128h107m-107 19h107m-107 19h107" stroke="#dce4e8" strokeWidth="7" strokeLinecap="round" />
          <circle cx="111" cy="205" r="12" fill="#91a2ab" />
          <circle cx="210" cy="205" r="12" fill="#91a2ab" />
        </>
      ) : (
        <>
          <path d="M61 133 80 67q7-20 30-20h102q22 0 28 20l20 66q7 25-18 33l-150 38q-32 8-39-18Z" fill="#fff" stroke="#aebdc6" strokeWidth="7" />
          <rect x="94" y="67" width="101" height="58" rx="8" fill="#243b5f" />
          <rect x="103" y="76" width="83" height="40" rx="4" fill="#d9f0f2" />
          <path d="M111 98h16l8-11 13 22 10-14h17" fill="none" stroke="#24a998" strokeWidth="4" strokeLinecap="round" />
          <circle cx="216" cy="141" r="15" fill="#edf2f4" stroke="#8da0aa" strokeWidth="6" />
          <path d="M77 168h66" stroke="#e0e7eb" strokeWidth="7" strokeLinecap="round" />
        </>
      )}
    </svg>
  );
}
