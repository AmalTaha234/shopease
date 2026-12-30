import { useState } from 'react';
import { useLocation, useNavigate } from 'react-router';
import FormField from '../../components/FormField.jsx';
import Logo from '../../components/Logo.jsx';
import { ErrorMessage } from '../../components/StatusMessages.jsx';
import useAuth from '../../hooks/useAuth.js';
import useDocumentTitle from '../../hooks/useDocumentTitle.js';
import { canOpen } from '../../services/auth.js';
import '../Backoffice.css';

/** Sign-in for staff and admins. There is no sign-up: the shop admin creates these accounts. */
export default function SignIn() {
  useDocumentTitle('Staff sign-in');
  const { account, signIn, signOut } = useAuth();
  const navigate = useNavigate();
  const { state } = useLocation();
  const [values, setValues] = useState({ email: '', password: '' });
  const [error, setError] = useState(null);
  const [sending, setSending] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    if (sending) return;
    setSending(true);
    setError(null);
    try {
      const signedIn = await signIn(values.email, values.password);
      if (signedIn.role === 'admin') navigate(state?.from ?? '/admin');
      else if (signedIn.role === 'staff') navigate(state?.from?.startsWith('/staff') ? state.from : '/staff/stock');
      else setError('This account is not a staff account.');
    } catch (signInError) {
      setError(signInError.message);
    } finally {
      setSending(false);
    }
  }

  const handleChange = (event) => setValues((v) => ({ ...v, [event.target.name]: event.target.value }));
  const wrongRole = state?.signedIn && account && !canOpen(account.role, state.needed);

  return (
    <div className="backoffice backoffice--center">
      <div className="backoffice__card backoffice__signin">
        <Logo />
        <h1>Staff sign-in</h1>
        <p className="backoffice__muted">For ShopEase staff and admins. Accounts are made by the shop admin.</p>
        {wrongRole && (
          <p role="status">
            You are signed in as {account.email}, which cannot open that page.{' '}
            <button type="button" className="btn btn--outline" onClick={signOut}>Sign out</button>
          </p>
        )}
        {error && <ErrorMessage title="Sign-in failed" text={error} />}
        <form onSubmit={handleSubmit} noValidate>
          <FormField id="email" label="Email" type="email" autoComplete="username" required
            value={values.email} onChange={handleChange} />
          <FormField id="password" label="Password" type="password" autoComplete="current-password" required
            value={values.password} onChange={handleChange} />
          <button type="submit" className="btn btn--primary backoffice__wide" disabled={sending}>
            {sending ? 'Signing in…' : 'Sign in'}
          </button>
        </form>
      </div>
    </div>
  );
}
