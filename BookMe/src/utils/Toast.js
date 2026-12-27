import { Platform, ToastAndroid, Alert } from 'react-native';

// Mensagem curta no fundo do ecrã, como o Toast da app Android
// (no iOS não há Toast, por isso aparece um Alert)
export const showToast = (message, long = false) => {
  if (Platform.OS === 'android') {
    ToastAndroid.show(message, long ? ToastAndroid.LONG : ToastAndroid.SHORT);
  } else {
    Alert.alert(message);
  }
};
