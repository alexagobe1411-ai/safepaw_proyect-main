import { useRef, useState, type FormEvent } from 'react';
import {
  AlertCircle, CalendarDays, Check, CheckCircle2, Copy, Heart, MapPin, PawPrint, UserRound,
  Pencil, Phone, Pill, Share2, ShieldCheck, Utensils, X, Save,
} from 'lucide-react';

import { BLANK_PET, calculateAge, type PetProfileData } from '@/lib/petProfile';

const cleanTags = (value: string) => value.split(',').map((tag) => tag.trim()).filter(Boolean);
const vaccineList = (value: string) => value.split('\n').map((line) => line.trim()).filter(Boolean).map((line, index) => {
  const [name, date, state] = line.split('|').map((part) => part.trim());
  const status = state || 'Registrada';
  const tone = /vencid/i.test(status) ? 'expired' : /pr[oó]xim/i.test(status) ? 'soon' : 'ok';
  return { name: name || `Vacuna ${index + 1}`, date: date || 'Fecha no indicada', state: status, tone };
});
interface PetProfilePageProps {
  profile: PetProfileData;
  onSave: (profile: PetProfileData) => Promise<boolean>;
}
export default function PetProfilePage({ profile, onSave }: PetProfilePageProps) {
  const [draft, setDraft] = useState<PetProfileData>(BLANK_PET);
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState('');
  const [copied, setCopied] = useState(false);
  const fileInput = useRef<HTMLInputElement>(null);

  const openEditor = () => { setDraft(profile); setEditing(true); setSaveMessage(''); };
  const updateDraft = (field: keyof PetProfileData, value: string | boolean) => setDraft((current) => ({ ...current, [field]: value }));
  const saveProfile = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSaving(true); setSaveMessage('');
    const next = { ...draft, name: draft.name.trim(), nickname: draft.nickname.trim() };
    const saved = await onSave(next);
    setSaving(false);
    if (saved) {
      setSaveMessage('Ficha guardada en tu cuenta.');
      setEditing(false);
    } else {
      setSaveMessage('No se pudo guardar la ficha. Inténtalo de nuevo.');
    }
  };

  const copyMicrochip = async () => {
    try {
      await navigator.clipboard.writeText(profile.microchip);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch { setCopied(false); }
  };
  const shareMedicalRecord = async () => {
    const text = `Ficha médica de ${profile.name}\n${profile.breed}\nEdad: ${calculateAge(profile.birthDate)}\nPeso: ${profile.weight}\nMicrochip: ${profile.microchip}`;
    if (navigator.share) {
      try { await navigator.share({ title: `Ficha médica de ${profile.name}`, text }); }
      catch { /* The user may close the system share sheet. */ }
    } else window.print();
  };
  const onSelectPhoto = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file || saving || editing) return;

    setSaving(true);
    setSaveMessage('');
    const previewUrl = URL.createObjectURL(file);
    try {
      const image = new Image();
      image.src = previewUrl;
      await image.decode();

      const scale = Math.min(1, 512 / Math.max(image.naturalWidth, image.naturalHeight));
      const canvas = document.createElement('canvas');
      canvas.width = Math.max(1, Math.round(image.naturalWidth * scale));
      canvas.height = Math.max(1, Math.round(image.naturalHeight * scale));
      const context = canvas.getContext('2d');
      if (!context) throw new Error('No se pudo preparar la imagen');
      context.drawImage(image, 0, 0, canvas.width, canvas.height);
      const photo = canvas.toDataURL('image/webp', 0.85);
      const saved = await onSave({ ...profile, photo });
      setSaveMessage(saved ? 'Foto guardada en tu cuenta.' : 'No se pudo guardar la foto. Inténtalo de nuevo.');
    } catch {
      setSaveMessage('No se pudo usar esta imagen. Prueba con una foto en JPG, PNG o WebP.');
    } finally {
      URL.revokeObjectURL(previewUrl);
      setSaving(false);
    }
  };

  return (
    <section className="profile-page" aria-labelledby="pet-profile-name">
      <article className="profile-hero-card" aria-labelledby="pet-profile-name">
        <div className="profile-hero-card__photo-wrap">
          {profile.photo ? <img src={profile.photo} alt={profile.name || "Mi mascota"} /> : <div className="profile-hero-card__photo-fallback"><Heart aria-hidden="true" /></div>}
          <button className="profile-hero-card__edit" type="button" onClick={() => fileInput.current?.click()} aria-label={`Cambiar foto de ${profile.name}`} title="Cambiar foto de perfil" disabled={saving || editing}><Pencil aria-hidden="true" /></button>
          <input ref={fileInput} type="file" accept="image/*" onChange={(event) => void onSelectPhoto(event)} hidden />
        </div>
        <div className="profile-hero-card__identity">
          <p className="profile-hero-card__eyebrow">Mi compañero</p>
          <h1 id="pet-profile-name">{profile.name || 'Mi mascota'}</h1>
          {profile.nickname && <p className="profile-hero-card__nickname">También le dicen <strong>{profile.nickname}</strong></p>}
          <div className="profile-hero-card__badges">
            {profile.sterilized && <span><ShieldCheck aria-hidden="true" /> Esterilizado</span>}
            {profile.microchipActive && <span><CheckCircle2 aria-hidden="true" /> Microchip activo</span>}
          </div>
        </div>
        <div className="profile-hero-card__actions">
          <button className="profile-edit-toggle" type="button" onClick={openEditor} disabled={saving}><Pencil aria-hidden="true" /> Editar ficha</button>
          <button className="profile-share-button profile-page__actions" type="button" onClick={shareMedicalRecord}><Share2 aria-hidden="true" /> Compartir ficha médica</button>
        </div>
      </article>

      {editing && <form className="profile-edit-form" onSubmit={saveProfile}>
        <div className="profile-edit-form__header"><div><p className="pet-profile__eyebrow">EDITAR INFORMACIÓN</p><h2>Ficha de {profile.name || 'tu mascota'}</h2></div><button className="profile-edit-form__close" type="button" onClick={() => { setEditing(false); setSaveMessage(''); }} aria-label="Cerrar formulario"><X /></button></div>
        <fieldset><legend>Datos básicos</legend><div className="profile-form-grid">
          <label>Nombre<input required value={draft.name} onChange={(e) => updateDraft('name', e.target.value)} /></label>
          <label>Apodo<input value={draft.nickname} onChange={(e) => updateDraft('nickname', e.target.value)} /></label>
          <label>Raza<input required value={draft.breed} onChange={(e) => updateDraft('breed', e.target.value)} /></label>
          <label>Fecha de nacimiento<input type="date" value={draft.birthDate} onChange={(e) => updateDraft('birthDate', e.target.value)} /></label>
          <label>Peso<input value={draft.weight} onChange={(e) => updateDraft('weight', e.target.value)} placeholder="7,2 kg" /></label>
          <label>Sexo<select value={draft.sex} onChange={(e) => updateDraft('sex', e.target.value)}><option value="">Sin indicar</option><option>Macho</option><option>Hembra</option></select></label>
          <div className="profile-form-checks"><label><input type="checkbox" checked={draft.sterilized} onChange={(e) => updateDraft('sterilized', e.target.checked)} /> Esterilizado</label><label><input type="checkbox" checked={draft.microchipActive} onChange={(e) => updateDraft('microchipActive', e.target.checked)} /> Microchip activo</label></div>
        </div></fieldset>
        <fieldset><legend>Identificación</legend><div className="profile-form-grid">
          <label>Número de microchip<input value={draft.microchip} onChange={(e) => updateDraft('microchip', e.target.value)} /></label>
          <label>Número de pasaporte<input value={draft.passport} onChange={(e) => updateDraft('passport', e.target.value)} /></label>
        </div></fieldset>
        <fieldset><legend>Salud y veterinaria</legend><div className="profile-form-grid">
          <label className="profile-form-grid__wide">Vacunas y desparasitación <small>Una por línea: nombre | fecha | estado</small><textarea rows={4} value={draft.vaccinations} onChange={(e) => updateDraft('vaccinations', e.target.value)} placeholder={'Rabia | 12 may 2027 | Al día'} /></label>
          <label>Alergias <small>Separa cada una con comas</small><input value={draft.allergies} onChange={(e) => updateDraft('allergies', e.target.value)} placeholder="Alergia al pollo" /></label>
          <label>Condiciones <small>Separa cada una con comas</small><input value={draft.conditions} onChange={(e) => updateDraft('conditions', e.target.value)} placeholder="Condiciones conocidas" /></label>
          <label>Clínica veterinaria<input value={draft.clinic} onChange={(e) => updateDraft('clinic', e.target.value)} /></label>
          <label>Teléfono<input type="tel" value={draft.phone} onChange={(e) => updateDraft('phone', e.target.value)} /></label>
          <label className="profile-form-grid__wide">Dirección<input value={draft.address} onChange={(e) => updateDraft('address', e.target.value)} /></label>
        </div></fieldset>
        <fieldset><legend>Rutina y comportamiento</legend><div className="profile-form-grid">
          <label className="profile-form-grid__wide">Alimentación<input value={draft.food} onChange={(e) => updateDraft('food', e.target.value)} /></label>
          <label>Gramos por toma<input inputMode="decimal" value={draft.grams} onChange={(e) => updateDraft('grams', e.target.value)} /></label>
          <label>Horarios<input value={draft.schedule} onChange={(e) => updateDraft('schedule', e.target.value)} /></label>
          <label className="profile-form-grid__wide">Temperamento <small>Separa las características con comas</small><textarea rows={2} value={draft.temperament} onChange={(e) => updateDraft('temperament', e.target.value)} placeholder="Sociable, juguetón" /></label>
        </div></fieldset>
        <div className="profile-edit-form__actions"><button className="profile-edit-form__cancel" type="button" onClick={() => setEditing(false)}>Cancelar</button><button className="profile-share-button" type="submit" disabled={saving}><Save aria-hidden="true" /> {saving ? 'Guardando…' : 'Guardar cambios'}</button></div>
      </form>}
      {saveMessage && <p className="profile-save-message" role="status">{saveMessage}</p>}

      <section className="profile-section" aria-labelledby="profile-biometrics-title">
        <div className="profile-section__heading"><div><p className="pet-profile__eyebrow">Información básica</p><h2 id="profile-biometrics-title">Datos de {profile.name || 'tu mascota'}</h2></div></div>
        <div className="profile-biometrics">
          <article><PawIcon /><span>Raza</span><strong>{profile.breed}</strong></article>
          <article><CalendarDays aria-hidden="true" /><span>Edad</span><strong>{calculateAge(profile.birthDate)}</strong></article>
          <article><Heart aria-hidden="true" /><span>Peso</span><strong>{profile.weight || 'Sin indicar'}</strong></article>
          <article><UserRound aria-hidden="true" /><span>Sexo</span><strong>{profile.sex}</strong></article>
        </div>
      </section>

      <section className="profile-section" aria-labelledby="profile-health-title">
        <div className="profile-section__heading"><div><p className="pet-profile__eyebrow">Salud y veterinaria</p><h2 id="profile-health-title">Su cuidado</h2></div></div>
        <div className="profile-health-grid">
          <article className="profile-info-card profile-identification"><h3><ShieldCheck aria-hidden="true" /> Identificación</h3>
            <div className="profile-id-row"><span>Microchip</span><strong>{profile.microchip || 'No registrado'}</strong><button type="button" onClick={copyMicrochip} aria-label="Copiar número de microchip">{copied ? <Check aria-hidden="true" /> : <Copy aria-hidden="true" />}{copied && <span>Copiado</span>}</button></div>
            <div className="profile-id-row"><span>Pasaporte</span><strong>{profile.passport || 'No registrado'}</strong></div>
          </article>
          <article className="profile-info-card"><h3><Pill aria-hidden="true" /> Vacunas y desparasitación</h3>
            {vaccineList(profile.vaccinations).length ? <ul className="profile-vaccines">{vaccineList(profile.vaccinations).map((item, index) => <li key={`${item.name}-${index}`}><span className="profile-vaccine__dot" data-tone={item.tone} /><span className="profile-vaccine__name">{item.name}</span><time>{item.date}</time><span className={'profile-vaccine__state profile-vaccine__state--' + item.tone}>{item.state}</span></li>)}</ul> : <p>Sin vacunas registradas.</p>}
          </article>
          <article className="profile-info-card"><h3><AlertCircle aria-hidden="true" /> Alergias y condiciones</h3>
            <div className="profile-tags">{cleanTags(profile.allergies).length ? cleanTags(profile.allergies).map((tag) => <span key={tag} className="profile-tag profile-tag--warm">{tag}</span>) : <span className="profile-tag profile-tag--calm">Sin alergias registradas</span>}{cleanTags(profile.conditions).length ? cleanTags(profile.conditions).map((tag) => <span key={tag} className="profile-tag profile-tag--warm">{tag}</span>) : <span className="profile-tag profile-tag--calm">Sin condiciones declaradas</span>}</div>
          </article>
          <article className="profile-info-card profile-vet-card"><h3><Heart aria-hidden="true" /> Clínica veterinaria</h3><strong>{profile.clinic || 'Clínica no indicada'}</strong>
            {profile.phone && <a href={`tel:${profile.phone.replace(/[^+\d]/g, '')}`}><Phone aria-hidden="true" /> {profile.phone}</a>}
            {profile.address && <p><MapPin aria-hidden="true" /> {profile.address}</p>}
          </article>
        </div>
      </section>

      <section className="profile-section" aria-labelledby="profile-routine-title">
        <div className="profile-section__heading"><div><p className="pet-profile__eyebrow">Rutina y comportamiento</p><h2 id="profile-routine-title">Su día a día</h2></div></div>
        <div className="profile-routine-grid">
          <article className="profile-info-card"><h3><Utensils aria-hidden="true" /> Alimentación</h3><strong>{profile.food || 'Sin dieta indicada'}</strong><p>{profile.grams ? `${profile.grams} g por toma` : 'Cantidad sin indicar'}{profile.schedule ? ` · ${profile.schedule}` : ''}</p></article>
          <article className="profile-info-card"><h3><Heart aria-hidden="true" /> Temperamento</h3>
            <div className="profile-tags">{cleanTags(profile.temperament).length ? cleanTags(profile.temperament).map((tag) => <span key={tag} className="profile-tag">{tag}</span>) : <span className="profile-tag">Sin características registradas</span>}</div>
          </article>
        </div>
      </section>
      <p className="profile-demo-note">Ficha vinculada a tu cuenta</p>
    </section>
  );
}

function PawIcon() { return <PawPrint aria-hidden="true" />; }
