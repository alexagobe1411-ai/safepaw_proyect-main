export interface PetProfileData {
  photo?: string;
  name: string; nickname: string; breed: string; birthDate: string; weight: string; sex: string;
  microchip: string; passport: string; sterilized: boolean; microchipActive: boolean;
  vaccinations: string; allergies: string; conditions: string;
  clinic: string; phone: string; address: string;
  food: string; grams: string; schedule: string; temperament: string;
}

export const BLANK_PET: PetProfileData = { name: 'Nueva mascota', nickname: '', breed: '', birthDate: '', weight: '', sex: '', microchip: '', passport: '', sterilized: false, microchipActive: false, vaccinations: '', allergies: '', conditions: '', clinic: '', phone: '', address: '', food: '', grams: '', schedule: '', temperament: '' };

export interface PetRow { id: string; profile_data: Partial<PetProfileData> | null; }

export function calculateAge(dateValue: string) {
  const born = new Date(dateValue + 'T12:00:00');
  if (!dateValue || Number.isNaN(born.getTime())) return 'Sin fecha';
  const today = new Date();
  if (dateValue > new Intl.DateTimeFormat('sv-SE').format(today)) return 'Sin fecha';
  let years = today.getFullYear() - born.getFullYear();
  let months = today.getMonth() - born.getMonth();
  if (today.getDate() < born.getDate()) months -= 1;
  if (months < 0) { years -= 1; months += 12; }
  return `${years} ${years === 1 ? 'año' : 'años'}${months ? `, ${months} ${months === 1 ? 'mes' : 'meses'}` : ''}`;
}

