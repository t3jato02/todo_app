import { Link, useNavigate } from 'react-router-dom';
import { useUser } from '../src/context/useUser';

export const AuthenticationMode = Object.freeze({
  SignIn: 'Login',
  SignUp: 'SignUp',
});

export default function Authentication({ authenticationMode }) {
  const { user, setUser, signUp, signIn } = useUser();
  const navigate = useNavigate();
  const isSignIn = authenticationMode === AuthenticationMode.SignIn;

  const handleSubmit = async (e) => {
    e.preventDefault();
    const signFn = isSignIn ? signIn : signUp;

    signFn()
      .then(() => {
        // KORJAUS: käytä AuthenticationMode, ei "Authentication"
        navigate(isSignIn ? '/' : '/signin');
      })
      .catch((err) => alert(err?.response?.data?.error || err.message));
  };

  return (
    <div>
      <h3>{isSignIn ? 'Sign in' : 'Sign up'}</h3>
      <form onSubmit={handleSubmit}>
        <label>Email</label>
        <input
          placeholder="Email"
          value={user.email}
          onChange={(e) => setUser({ ...user, email: e.target.value })}
        />
        <label>Password</label>
        <input
          placeholder="Password"
          type="password"
          value={user.password}
          onChange={(e) => setUser({ ...user, password: e.target.value })}
        />
        <button type="submit">{isSignIn ? 'Login' : 'Submit'}</button>
        <Link to={isSignIn ? '/signup' : '/signin'}>
          {isSignIn ? 'No account? Sign up' : 'Already signed up? Sign in'}
        </Link>
      </form>
    </div>
  );
}
