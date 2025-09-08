import { useState } from 'react';
import { UserContext } from './UserContext';
import axios from 'axios';

export default function UserProvider({ children }) {
  const persisted = sessionStorage.getItem('user');
  const [user, setUser] = useState(persisted ? JSON.parse(persisted) : { email: '', password: '' });

  const signUp = async () => {
    const headers = { headers: { 'Content-Type': 'application/json' } };
    await axios.post(`${import.meta.env.VITE_API_URL}/user/signup`, JSON.stringify({ user }), headers);
    setUser({ email: '', password: '' }); // tyhjennä lomake
  };

  const signIn = async () => {
    const headers = { headers: { 'Content-Type': 'application/json' } };
    const res = await axios.post(`${import.meta.env.VITE_API_URL}/user/signin`, JSON.stringify({ user }), headers);
    setUser(res.data);
    sessionStorage.setItem('user', JSON.stringify(res.data));
  };

  return (
    <UserContext.Provider value={{ user, setUser, signUp, signIn }}>
      {children}
    </UserContext.Provider>
  );
}
