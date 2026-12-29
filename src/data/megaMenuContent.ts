import { navigationMenu, type NavigationMenuItem } from './navigationMenu';

export type MegaMenuItem = {
  label: string;
  href?: string;
  children?: MegaMenuItem[];
};

export type MegaMenuCategory = {
  label: string;
  badge?: { label: string; tone: 'sale' | 'popular' | 'offer' };
  rows: MegaMenuItem[][];
  accessoryRows?: MegaMenuItem[][];
};

function findSourceItem(label: string, items: NavigationMenuItem[]): NavigationMenuItem | undefined {
  for (const item of items) {
    if (item.label.toLowerCase() === label.toLowerCase()) return item;
    const child = findSourceItem(label, item.children ?? []);
    if (child) return child;
  }
}

function cloneSourceItem(item: NavigationMenuItem): MegaMenuItem {
  return {
    label: item.label,
    href: item.href,
    children: item.children?.map(cloneSourceItem),
  };
}

function entry(label: string, sourceLabel?: string, includeChildren = false): MegaMenuItem {
  const source = findSourceItem(sourceLabel ?? label, navigationMenu);

  return {
    label,
    ...(source ? { href: source.href } : {}),
    ...(includeChildren && source?.children?.length
      ? { children: source.children.map(cloneSourceItem) }
      : {}),
  };
}

export const megaMenuContent: MegaMenuCategory[] = [
  {
    label: 'HOMECARE',
    badge: { label: 'Sale', tone: 'sale' },
    rows: [
      [entry('BIPAP & NIV', 'BIPAP', true), entry('CPAP Machine', 'CPAP', true), entry('Nebulizer', 'NEBULIZER', true)],
      [entry('Patient Monitor'), entry('Ventilators'), entry('DVT Pump')],
      [entry('Pulse Oximeter'), entry('Defibrillator & AED'), entry('Multi-Parameter Monitor')],
      [entry('Fetal Monitor'), entry('Fetal Doppler', 'Fetal Doppler', true), entry('')],
    ],
    accessoryRows: [
      [entry('BIPAP Accessories', 'BIPAP'), entry('CPAP Accessories', 'CPAP'), entry('CPAP & BIPAP Mask Accessories', 'Mask')],
      [entry('Defibrillator & AED Accessories'), entry('Diagnostic & Accessories', 'ECG MACHINE'), entry('Machine Part and Power Accessories')],
    ],
  },
  {
    label: 'ICU/CRITICALCARE',
    badge: { label: 'Top Selling', tone: 'popular' },
    rows: [
      [entry('Patient Monitor', 'PATIENT MONITOR'), entry('Ventilators'), entry('Suction Machine', 'SUCTION MACHINE', true)],
      [entry('DVT Pump'), entry('Defibrillator & AED'), entry('Multi-Parameter Monitor')],
      [entry('Infusion Pump'), entry('Pulse Oximeter'), entry('Fetal Monitor')],
    ],
    accessoryRows: [
      [entry('Patient Monitor Accessories', 'PATIENT MONITOR'), entry('Ventilator Accessories'), entry('Suction Machine Accessories', 'SUCTION MACHINE')],
    ],
  },
  {
    label: 'OT EQUIPMENT',
    rows: [[entry('Operation Tables'), entry('Surgical Lights'), entry('AKASH SYRINGE PUMP', 'AKASH SYRINGE PUMP', true)]],
  },
  {
    label: 'DIAGNOSTIC & IMAGING',
    badge: { label: 'Offer', tone: 'offer' },
    rows: [
      [entry('ECG MACHINE', 'ECG MACHINE', true), entry('Fetal Doppler', 'Fetal Doppler', true), entry('Pulse Oximeter')],
      [entry('Blood Pressure Machine'), entry('Digital Thermometer'), entry('Patient Monitor')],
      [entry('Imaging Equipment'), entry('Diagnostic Devices'), entry('')],
    ],
    accessoryRows: [
      [entry('ECG Accessories', 'ECG MACHINE'), entry('Diagnostic & Accessories', 'ECG MACHINE'), entry('Machine Part and Power Accessories')],
    ],
  },
  {
    label: 'SUPPLIES & ACCESSORIES',
    rows: [
      [entry('CPAP & BIPAP Mask', 'Mask'), entry('Filters'), entry('Nebulizer', 'NEBULIZER', true)],
      [entry('Manual Breast Pump'), entry('Medical Consumables'), entry('Accessories')],
    ],
    accessoryRows: [
      [entry('BIPAP Accessories', 'BIPAP'), entry('CPAP Accessories', 'CPAP'), entry('CPAP & BIPAP Mask Accessories', 'Mask')],
    ],
  },
  {
    label: 'HOSPITAL FURNITURE',
    rows: [[entry('Hospital Beds'), entry('Examination Tables'), entry('Hospital Furniture')]],
  },
];
