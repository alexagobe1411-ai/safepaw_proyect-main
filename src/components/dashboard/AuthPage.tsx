import { useState, type FormEvent } from 'react';
import { Eye, EyeOff, LockKeyhole, Mail } from 'lucide-react';
import { supabase } from '@/lib/supabase';

interface AuthPageProps {
  linkError: string;
  recovering: boolean;
  onPasswordUpdated: () => void;
  onAuthenticated: () => void;
}
type AuthMode = 'login' | 'signup' | 'forgot';

export default function AuthPage({ linkError, recovering, onPasswordUpdated, onAuthenticated }: AuthPageProps) {
  const [formMode, setMode] = useState<AuthMode>(linkError ? 'forgot' : 'login');
  const mode = recovering ? 'update-password' : formMode;
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState(linkError);

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!supabase) return;
    setBusy(true); setError(''); setMessage('');
    try {
      if (mode === 'forgot') {
        const { error: authError } = await supabase.auth.resetPasswordForEmail(email.trim(), { redirectTo: `${window.location.origin}/login` });
        if (authError) throw authError;
        setMessage('Si hay una cuenta con ese correo, recibirás un enlace para cambiar la contraseña. Revisa también el spam.');
      } else if (mode === 'update-password') {
        const { error: authError } = await supabase.auth.updateUser({ password });
        if (authError) throw authError;
        setMessage('Contraseña actualizada. Ya puedes continuar en SafePaw.');
        setPassword('');
        setMode('login');
        onPasswordUpdated();
      } else if (mode === 'login') {
        const { error: authError } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
        if (authError) throw authError;
        onAuthenticated();
      } else {
        const { data, error: authError } = await supabase.auth.signUp({ email: email.trim(), password });
        if (authError) throw authError;
        if (data.session) onAuthenticated();
        else setMessage('Cuenta creada. Revisa tu correo para confirmar el registro y luego inicia sesión.');
      }
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'No se pudo completar el acceso. Inténtalo de nuevo.');
    } finally { setBusy(false); }
  };

  return <section className="auth-page" aria-labelledby="auth-title">
    <div className="auth-card">
      <img className="auth-card__mark" src="/safepaw-logo.jpg" alt="SafePaw" width={50} height={50} />
      <p className="pet-profile__eyebrow">TU ESPACIO SAFEPaw</p>
      <h2 id="auth-title">{mode === 'login' ? 'Qué bueno verte' : mode === 'signup' ? 'Crea tu cuenta' : mode === 'forgot' ? 'Recupera tu contraseña' : 'Elige una contraseña nueva'}</h2>
      <p className="auth-card__intro">{mode === 'login' ? 'Inicia sesión para guardar la ficha de tu mascota en tu cuenta.' : mode === 'signup' ? 'Crea una cuenta para tener tu ficha a salvo y disponible en tus dispositivos.' : mode === 'forgot' ? 'Escribe el correo de tu cuenta y te enviaremos un enlace para cambiarla.' : 'Escribe y guarda tu nueva contraseña.'}</p>
      {!supabase ? <div className="auth-config-notice" role="status">Para activar el acceso, configura las variables <code>VITE_SUPABASE_URL</code> y <code>VITE_SUPABASE_ANON_KEY</code> en el archivo <code>.env.local</code> y aplica la migración de SafePaw.</div> : <form className="auth-form" onSubmit={submit}>
        {mode !== 'update-password' && <label>Correo electrónico<span className="auth-field"><Mail aria-hidden="true" /><input type="email" autoComplete="email" required value={email} onChange={(event) => setEmail(event.target.value)} placeholder="tu@correo.com" /></span></label>}
        {mode !== 'forgot' && <label>{mode === 'update-password' ? 'Nueva contraseña' : 'Contraseña'}<span className="auth-field"><LockKeyhole aria-hidden="true" /><input type={showPassword ? 'text' : 'password'} autoComplete={mode === 'login' ? 'current-password' : 'new-password'} minLength={8} required value={password} onChange={(event) => setPassword(event.target.value)} placeholder="Al menos 8 caracteres" /><button className="auth-password-toggle" type="button" onClick={() => setShowPassword((visible) => !visible)} aria-label={showPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'}>{showPassword ? <EyeOff aria-hidden="true" /> : <Eye aria-hidden="true" />}</button></span></label>}
        {error && <p className="auth-message auth-message--error" role="alert">{error}</p>}
        {message && <p className="auth-message auth-message--success" role="status">{message}</p>}
        <button className="profile-share-button auth-submit" type="submit" disabled={busy}>{busy ? 'Un momento…' : mode === 'login' ? 'Iniciar sesión' : mode === 'signup' ? 'Crear cuenta' : mode === 'forgot' ? 'Enviar enlace' : 'Guardar nueva contraseña'}</button>
      </form>}
      {supabase && <div className="auth-links">{mode === 'login' && <button className="auth-mode-toggle" type="button" onClick={() => { setMode('forgot'); setError(''); setMessage(''); }}>¿Olvidaste tu contraseña?</button>}{mode !== 'update-password' && <button className="auth-mode-toggle" type="button" onClick={() => { setMode(mode === 'login' ? 'signup' : 'login'); setError(''); setMessage(''); }}>{mode === 'signup' ? '¿Ya tienes cuenta? Iniciar sesión' : mode === 'login' ? '¿Aún no tienes cuenta? Crear una' : 'Volver a iniciar sesión'}</button>}</div>}
      <p className="auth-card__privacy">Tu ficha solo estará disponible desde tu cuenta.</p>
    </div>
  </section>;
}
