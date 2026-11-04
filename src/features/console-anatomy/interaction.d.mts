export interface AnatomyData {
  apps: { key: string; name: string; route: string }[]
  geometry: unknown
  projectProfiles: unknown
}

export function mountAnatomy(root: HTMLElement, options: AnatomyData & {
  onNavigate: (path: string) => void
}): () => void
