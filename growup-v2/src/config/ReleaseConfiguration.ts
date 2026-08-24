export const RELEASE_CONFIGURATION = {
  experienceId: "contemporary-v1",
  launchEraId: "contemporary_age",
  visibleModeIds: ["normal", "random"] as const,
  legacyEraSelectionEnabled: false,
  legacyModesEnabled: false,
} as const;

export function isLaunchModeVisible(modeId: string): boolean {
  return RELEASE_CONFIGURATION.visibleModeIds.some((id) => id === modeId);
}

