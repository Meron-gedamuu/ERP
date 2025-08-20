type Preference = {
  id: string;
  code: string;
  component: string;
  reference: string;
  description: string;
  index: number;
  font: string | null;
  value: string | null;
  parent: string | null;
  isActive: boolean;
  color: string | null;
  remark: string | null;
};

function getParentPreferences(preferences: Preference[]): Preference[] {
  // Collect all codes that appear as a parent
  const parentCodes = new Set(
    preferences
      .map(pref => pref.parent)
      .filter((parentCode): parentCode is string => parentCode !== null)
  );

  // Return only the preferences whose code is in the parentCodes set
  return preferences.filter(pref => parentCodes.has(pref.code));
}
export default getParentPreferences