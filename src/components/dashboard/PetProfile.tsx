import { CalendarDays, Heart, MapPin, PawPrint, Weight } from 'lucide-react';
import { calculateAge, type PetProfileData } from '@/lib/petProfile';

export default function PetProfile({ profile }: { profile: Partial<PetProfileData> }) {
  const name = profile.name?.trim() || 'Mi mascota';
  const sex = profile.sex === 'Macho' ? '♂' : profile.sex === 'Hembra' ? '♀' : '';
  const facts = [
    { label: 'Edad', value: profile.birthDate && calculateAge(profile.birthDate), Icon: CalendarDays },
    { label: 'Peso', value: profile.weight, Icon: Weight },
    { label: 'Microchip', value: profile.microchip, Icon: MapPin },
  ].filter(({ value }) => Boolean(value?.trim()));

  return (
    <section className="pet-profile" aria-labelledby="pet-profile-title">
      <div className="pet-profile__photo-wrap">
        {profile.photo ? (
          <img className="pet-profile__photo" src={profile.photo} alt={name} />
        ) : (
          <div className="pet-profile__photo-fallback" aria-hidden="true">
            <PawPrint />
          </div>
        )}
      </div>
      <div className="pet-profile__body">
        <div className="pet-profile__heading">
          <div>
            <p className="pet-profile__eyebrow">Perfil de mascota</p>
            <h2 id="pet-profile-title">{name}{sex && <span> {sex}</span>}</h2>
            {profile.breed && <p className="pet-profile__breed">{profile.breed}</p>}
          </div>
          <span className="pet-profile__tag"><Heart aria-hidden="true" /> Mi compañero</span>
        </div>
        {facts.length > 0 && <div className="pet-profile__facts">
          {facts.map(({ label, value, Icon }) => (
            <div key={label}><Icon aria-hidden="true" /><span><small>{label}</small><strong>{value}</strong></span></div>
          ))}
        </div>}
      </div>
    </section>
  );
}
