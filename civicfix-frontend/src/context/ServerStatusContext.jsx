import React, { createContext, useContext, useState, useEffect } from 'react';

const ServerStatusContext = createContext();

export const ServerStatusProvider = ({ children }) => {
  const [isServerAwake, setIsServerAwake] = useState(false);

  useEffect(() => {
    let isMounted = true;
    let timeoutId;

    const checkServerStatus = async () => {
      try {
        let rawUrl = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
        let baseUrl = rawUrl.trim().replace(/\/+$/, '');
        if (!baseUrl.endsWith('/api')) {
          baseUrl += '/api';
        }

        const response = await fetch(`${baseUrl}/wakeup`, {
          method: 'GET',
          headers: { 'Accept': 'application/json' }
        });

        if (response.ok && isMounted) {
          setIsServerAwake(true);
        } else if (isMounted) {
          // Retry ping if server is still starting up
          timeoutId = setTimeout(checkServerStatus, 3000);
        }
      } catch (error) {
        console.warn('Backend waking up...', error.message);
        if (isMounted) {
          // Retry polling until Render service finishes spin-up
          timeoutId = setTimeout(checkServerStatus, 3000);
        }
      }
    };

    checkServerStatus();

    return () => {
      isMounted = false;
      if (timeoutId) clearTimeout(timeoutId);
    };
  }, []);

  return (
    <ServerStatusContext.Provider value={{ isServerAwake }}>
      {children}
    </ServerStatusContext.Provider>
  );
};

export const useServerStatus = () => {
  const context = useContext(ServerStatusContext);
  if (!context) {
    throw new Error('useServerStatus must be used within a ServerStatusProvider');
  }
  return context;
};
