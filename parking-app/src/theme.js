import { DefaultTheme } from '@react-navigation/native';

export const DarkTheme = {
  ...DefaultTheme,
  dark: true,
  colors: {
    ...DefaultTheme.colors,
    background: '#000000',
    card: '#0A0A0A',
    text: '#00FF80',
    border: '#1A1A1A',
    notification: '#00FF80',
    primary: '#00FF80'
  },
  fonts: {
    regular: {
      fontFamily: 'System',
      fontWeight: '400',
    },
    medium: {
      fontFamily: 'System',
      fontWeight: '500',
    },
    bold: {
      fontFamily: 'System',
      fontWeight: '700',
    },
    heavy: {
      fontFamily: 'System',
      fontWeight: '900',
    },
  },
};
export const colors = {
  background: '#0B0C10',
  card: '#1F2833',
  text: '#C5C6C7',
  primary: '#66FCF1',
  secondary: '#45A29E',
  danger: '#FF5555',
};

