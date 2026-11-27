import { useEffect, useState, type FormEvent } from 'react';
import { KeyRound, PawPrint, Plus, Save, Trash2, UserRound } from 'lucide-react';
import type { Session } from '@supabase/supabase-js';
import PetProfilePage from '@/components/dashboard/PetProfilePage';
import { supabase } from '@/lib/supabase';
import { BLANK_PET, type PetProfileData, type PetRow } from '@/lib/petProfile';

interface AccountPageProps {
  session: Session | null;
  onLoginRequest: () => void;
  pets: PetRow[];
  selectedPetId: string | null;
  selectPet: (id: string) => void;
  changePets: (update: (pets: PetRow[]) => PetRow[]) => void;
  loadError: boolean;
  loadingPets: boolean;
}
export default function AccountPage({ session, onLoginRequest, pets, selectedPetId, selectPet, changePets, loadError, loadingPets }: AccountPageProps) {
  const user = session?.user ?? null;
  const [fullName, setFullName] = useState(String(user?.user_metadata?.full_name ?? ''));
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  useEffect(() => { setFullName(String(user?.user_metadata?.full_name ?? '')); }, [user?.id, user?.user_metadata?.full_name]);
  const selectedPet = pets.find((pet) => pet.id === selectedPetId);

  const savePet = async (petId: string, profile: PetProfileData) => {
    if (!supabase || !user) return false;
    const { data, error } = await supabase.from('pet_profiles')
      .update({ profile_data: profile, updated_at: new Date().toISOString() })
      .eq('id', petId).eq('user_id', user.id).select('id').maybeSingle();
    if (error || !data) return false;
    changePets((current) => current.map((pet) => pet.id === petId ? { ...pet, profile_data: profile } : pet));
    return true;
  };

  const saveUserProfile = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!supabase || !user) return;
    setBusy(true); setMessage(''); setError('');
    const { error: updateError } = await supabase.auth.updateUser({ data: { full_name: fullName.trim() } });
    if (updateError) setError(updateError.message); else setMessage('Tu perfil se ha guardado.');
    setBusy(false);
  };

  const changePassword = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!supabase || !user) return;
    if (password.length < 8) { setError('La contraseña debe tener al menos 8 caracteres.'); return; }
    if (password !== confirmPassword) { setError('Las contraseñas no coinciden.'); return; }
    setBusy(true); setMessage(''); setError('');
    const { error: updateError } = await supabase.auth.updateUser({ password });
    if (updateError) setError(updateError.message); else { setMessage('Tu contraseña se ha cambiado.'); setPassword(''); setConfirmPassword(''); }
    setBusy(false);
  };

  const addPet = async () => {
    if (!supabase || !user) return;
    setBusy(true); setError(''); setMessage('');
    const { data, error: insertError } = await supabase.from('pet_profiles').insert({ user_id: user.id, profile_data: BLANK_PET }).select('id,profile_data').single();
    if (insertError) setError('No se pudo añadir la mascota. Comprueba que aplicaste la migración de SafePaw en Supabase.');
    else { const row = data as PetRow; changePets((current) => [...current, row]); selectPet(row.id); setMessage('Mascota añadida. Completa sus datos en la ficha.'); }
    setBusy(false);
  };

  const removePet = async (pet: PetRow) => {
    if (!supabase || !user || !window.confirm(`¿Eliminar la ficha de ${pet.profile_data?.name || 'esta mascota'}? Esta acción no se puede deshacer.`)) return;
    setBusy(true); setError('');
    const { error: deleteError } = await supabase.from('pet_profiles').delete().eq('id', pet.id).eq('user_id', user.id);
    if (deleteError) setError('No se pudo eliminar la ficha. Comprueba que aplicaste la migración de SafePaw en Supabase.');
    else { changePets((current) => current.filter((item) => item.id !== pet.id)); setMessage('Ficha eliminada.'); }
    setBusy(false);
  };

  if (!user) return <section className="profile-page-wrap"><header className="page-heading"><h1>Cuenta</h1><p>Inicia sesión para administrar tu perfil y tus mascotas.</p></header><button className="profile-share-button" type="button" onClick={onLoginRequest}>Iniciar sesión</button></section>;

  return <section className="account-page profile-page-wrap" aria-labelledby="account-title">
    <header className="page-heading"><p className="pet-profile__eyebrow">TU ESPACIO SAFEPaw</p><h1 id="account-title">Cuenta</h1><p>Administra tus datos, tu contraseña y las fichas de tus mascotas.</p></header>
    {error && <p className="auth-message auth-message--error" role="alert">{error}</p>}{message && <p className="profile-save-message" role="status">{message}</p>}
    <section className="account-panel" aria-labelledby="user-profile-title"><div className="account-panel__heading"><UserRound aria-hidden="true"/><div><h2 id="user-profile-title">Tu perfil</h2><p>Información de tu cuenta SafePaw.</p></div></div>
      <form className="account-form" onSubmit={saveUserProfile}><label>Nombre<input value={fullName} onChange={(event) => setFullName(event.target.value)} placeholder="Tu nombre" /></label><label>Correo electrónico<input value={user.email ?? ''} readOnly /></label><button className="profile-share-button" type="submit" disabled={busy}><Save aria-hidden="true"/> Guardar perfil</button></form>
    </section>
    <section className="account-panel" aria-labelledby="password-title"><div className="account-panel__heading"><KeyRound aria-hidden="true"/><div><h2 id="password-title">Cambiar contraseña</h2><p>Elige una contraseña nueva de al menos 8 caracteres.</p></div></div>
      <form className="account-form account-form--password" onSubmit={changePassword}><label>Nueva contraseña<input type="password" autoComplete="new-password" minLength={8} required value={password} onChange={(event) => setPassword(event.target.value)} /></label><label>Repite la contraseña<input type="password" autoComplete="new-password" minLength={8} required value={confirmPassword} onChange={(event) => setConfirmPassword(event.target.value)} /></label><button className="profile-share-button" type="submit" disabled={busy}>Guardar contraseña</button></form>
    </section>
    <section className="account-panel" aria-labelledby="pets-title"><div className="account-panel__heading"><PawPrint aria-hidden="true"/><div><h2 id="pets-title">Tus mascotas</h2><p>Añade y administra una ficha para cada mascota.</p></div><button className="profile-share-button account-add-pet" type="button" onClick={() => void addPet()} disabled={busy || loadingPets || loadError}><Plus aria-hidden="true"/> Añadir mascota</button></div>
      {loadingPets ? <p role="status">Cargando tus mascotas…</p> : loadError ? <p role="alert">No se pudieron cargar tus mascotas.</p> : pets.length === 0 ? <p className="account-empty">Aún no hay mascotas vinculadas a tu cuenta. Pulsa «Añadir mascota» para crear la primera ficha.</p> : <><div className="account-pet-list" role="tablist" aria-label="Mascotas de la cuenta">{pets.map((pet) => <div key={pet.id} className={'account-pet-item' + (selectedPetId === pet.id ? ' is-active' : '')}><button type="button" role="tab" aria-selected={selectedPetId === pet.id} onClick={() => selectPet(pet.id)}>{pet.profile_data?.name || 'Mi mascota'}</button><button type="button" className="account-pet-delete" aria-label={`Eliminar ${pet.profile_data?.name || 'mascota'}`} onClick={() => void removePet(pet)} disabled={busy}><Trash2 aria-hidden="true"/></button></div>)}</div>{selectedPet && <PetProfilePage key={selectedPet.id} profile={{ ...BLANK_PET, ...selectedPet.profile_data }} onSave={(profile) => savePet(selectedPet.id, profile)} />}</>}
    </section>
  </section>;
}
