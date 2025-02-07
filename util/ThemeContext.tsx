import React, { createContext, useState, useContext } from 'react';
import { Color, LightColor } from '../screens/styles/GlobalStyles';

export const ThemeContext = createContext({
  isDarkTheme: true,
  toggleTheme: () => {},
  theme: Color,
});

export const ThemeProvider = ({ children }) => {
  const [isDarkTheme, setIsDarkTheme] = useState(true);
  const theme = isDarkTheme ? Color : LightColor;

  const toggleTheme = () => {
    setIsDarkTheme(!isDarkTheme);
  };

  return (
    <ThemeContext.Provider value={{ isDarkTheme, toggleTheme, theme }}>
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = () => useContext(ThemeContext);