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

function getChildPreferences(preferences: Preference[]): Preference[] {
  return preferences.filter(pref => pref.parent !== null);
}
export default getChildPreferences