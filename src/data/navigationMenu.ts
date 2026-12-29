export type NavigationMenuItem = {
  label: string;
  href: string;
  children?: NavigationMenuItem[];
};

const page = (slug: string) => `https://www.medipflege.in/${slug}.htm`;

export const navigationMenu: NavigationMenuItem[] = [
  { label: 'Home', href: 'https://www.medipflege.in' },
  { label: 'About Us', href: page('about-us') },
  {
    label: 'BIPAP',
    href: page('bipap'),
    children: [
      {
        label: 'S9 SERIES',
        href: page('s9-series'),
        children: [
          { label: 'AUTO 25', href: page('auto-25') },
          { label: 'IVAPs', href: page('ivaps') },
          { label: 'VPAP S', href: page('vpap-s') },
          { label: 'VPAP ST', href: page('vpap-st') },
          { label: 'VPAP T', href: page('vpap-t') },
        ],
      },
      {
        label: 'S10 SERIES',
        href: page('s10-series'),
        children: [
          { label: 'AIRCURVE VAUTO', href: page('aircurve-vauto') },
          { label: 'LUMIS 100', href: page('lumis-100') },
          { label: 'LUMIS 150', href: page('lumis-150') },
        ],
      },
    ],
  },
  {
    label: 'CPAP',
    href: page('cpap'),
    children: [
      {
        label: 'S9 SERIES',
        href: page('s9-series'),
        children: [
          { label: 'AUTOSET', href: page('autoset') },
          { label: 'ELITE CPAP', href: page('elite-cpap') },
          { label: 'ESCAPE AUTO', href: page('escape-auto') },
        ],
      },
      {
        label: 'S10 SERIES',
        href: page('s10-series'),
        children: [
          { label: 'AIRSENSE 10 AUTOSET', href: page('airsense-10-autoset') },
          { label: 'AIRSENSE 10 ELITE', href: page('airsense-10-elite') },
        ],
      },
    ],
  },
  {
    label: 'Mask',
    href: page('mask'),
    children: [
      { label: 'Airfit N20 For Her', href: page('airfit-n20-for-her') },
      { label: 'Airfit F20', href: page('airfit-f20') },
      { label: 'Airfit N20', href: page('airfit-n20') },
      { label: 'Airfit P10', href: page('airfit-p10') },
      { label: 'AIRFIT P20', href: page('airfit-p20') },
      { label: 'AIRFIT F30', href: page('airfit-f30') },
      { label: 'AIRTOUCH F20', href: page('airtouch-f20') },
      { label: 'AIRFIT P10 FOR AIRMINI', href: page('airfit-p10-for-airmini') },
      { label: 'AIRFIT F20 FOR HER', href: page('airfit-f20-for-her') },
      { label: 'AIRFIT P10 FOR HER', href: page('airfit-p10-for-her') },
      { label: 'FILTERS', href: page('filters') },
    ],
  },
  {
    label: 'OTHERS',
    href: page('others'),
    children: [
      { label: 'PULSE OXIMETER', href: page('pulse-oximeter') },
      { label: 'AKASH SYRINGE PUMP', href: page('akash-syringe-pump') },
      { label: 'PATIENT MONITOR', href: page('patient-monitor') },
      {
        label: 'ECG MACHINE',
        href: page('ecg-machine'),
        children: [
          { label: 'SINGLE CHANNEL ECG MACHINE', href: page('single-channel-ecg-machine') },
          { label: 'SIX CHANNEL ECG MACHINE', href: page('six-channel-ecg-machine') },
          { label: 'THREE CHANNEL ECG MACHINE', href: page('three-channel-ecg-machine') },
          { label: 'TWELVE CHANNEL ECG MACHINE', href: page('twelve-channel-ecg-machine') },
        ],
      },
      {
        label: 'FETAL DOPPLER',
        href: page('fetal-doppler'),
        children: [
          { label: 'DESKTOP FETAL DOPPLER', href: page('desktop-fetal-doppler') },
          { label: 'POCKET FETAL DOPPLER', href: page('pocket-fetal-doppler') },
        ],
      },
      { label: 'MANUAL BREAST PUMP', href: page('manual-breast-pump') },
      { label: 'BLOOD PRESSURE MACHINE', href: page('blood-pressure-machine') },
      { label: 'INFUSION PUMP', href: page('infusion-pump') },
      { label: 'INFRARED MEDICAL LAMP', href: page('infrared-medical-lamp') },
      { label: 'DIGITAL THERMOMETER', href: page('digital-thermometer') },
      {
        label: 'NEBULIZER',
        href: page('nebulizer'),
        children: [
          { label: 'NORMAL NEBULIZER', href: page('normal-nebulizer') },
          { label: 'ULTRASONIC NEBULIZER', href: page('ultrasonic-nebulizer') },
        ],
      },
    ],
  },
  {
    label: 'OXYGEN CONCENTRATOR',
    href: page('oxygen-concentrator'),
    children: [
      { label: '5 LPM OXYGEN CONCENTRATOR', href: page('5-lpm-oxygen-concentrator') },
      { label: '9 LPM OXYGEN CONCENTRATOR', href: page('9-lpm-oxygen-concentrator') },
    ],
  },
  {
    label: 'SUCTION MACHINE',
    href: page('suction-machine'),
    children: [
      { label: 'HAND SUCTION', href: page('hand-suction') },
      { label: 'PEDAL SUCTION', href: page('pedal-suction') },
      { label: 'PORTABLE SUCTION', href: page('portable-suction') },
      { label: 'TROLLEY MODEL SUCTION', href: page('trolley-model-suction') },
    ],
  },
  { label: 'Contact Us', href: page('contact-us') },
];
