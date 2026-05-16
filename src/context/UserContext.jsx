import { createContext, useContext, useState, useCallback } from 'react';

const UserContext = createContext({});

export const UserProvider = ({ children }) => {
  const [userName, setUserNameState] = useState(
    () => localStorage.getItem('userName') || ''
  );

  const setUserName = useCallback((name) => {
    const trimmed = name.trim();
    setUserNameState(trimmed);
    localStorage.setItem('userName', trimmed);
  }, []);

  const clearUserName = useCallback(() => {
    setUserNameState('');
    localStorage.removeItem('userName');
  }, []);

  return (
    <UserContext.Provider value={{ userName, setUserName, clearUserName }}>
      {children}
    </UserContext.Provider>
  );
};

export const useUser = () => useContext(UserContext);
