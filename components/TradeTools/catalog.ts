export const toolGroups = [
  ['fba-relabel', 'volumetric-weight', 'storage-cost', 'unit-converter'],
  ['warehouse-inquiry', 'trial-checklist'],
] as const;

export type ToolSlug = (typeof toolGroups)[number][number];
export const toolSlugs = toolGroups.flat();
