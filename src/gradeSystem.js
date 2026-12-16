// The grading system the student's school uses (grades.js GRADE_SYSTEMS), from Settings, or by the phone's country
// until one is chosen. useGradeSystem() -> [id, choose(id)]; the choice is saved with the other settings.
import { getLocales } from 'expo-localization';
import { useAuth } from './auth';
import { gradeSystemFor } from './grades';

// the phone's country ('IN'), or null
export const phoneRegion = () => {
  try {
    return (getLocales()[0] || {}).regionCode || null;
  } catch {
    return null;
  }
};

export function useGradeSystem() {
  const { settings, updateSettings } = useAuth();
  return [gradeSystemFor(settings, phoneRegion()), (gradeSystem) => updateSettings({ gradeSystem })];
}
