import { createContext, useContext, useEffect, useState } from 'react';

const Ctx = createContext(null);
export const useAuth = () => useContext(Ctx);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);

  useEffect(() => {
    const out = () => setUser(null);
    window.addEventListener('veloura:signed-out', out);
    return () => window.removeEventListener('veloura:signed-out', out);
  }, []);

  async function login(email, password) {
    const res = await window.veloura.login(email.trim(), password);
    if (!res.ok) {
      throw new Error(res.status === 0
        ? 'The shop server is not reachable. Is it running?'
        : 'Wrong email or password, or this account is not an administrator.');
    }
    setUser(res.user);
  }

  async function logout() {
    await window.veloura.logout();
    setUser(null);
  }

  return <Ctx.Provider value={{ user, login, logout }}>{children}</Ctx.Provider>;
}