import React from 'react';
import { TouchableOpacity, Text, StyleSheet } from 'react-native';
import { COLORS } from '../theme';

// Botão grande usado nos menus e formulários
// outline = botão só com contorno (ex.: "Terminar sessão")
const MenuButton = (props) => {
  const { title, onPress, outline = false, disabled = false } = props;

  return (
    <TouchableOpacity
      style={[styles.button, outline && styles.outline, disabled && styles.disabled]}
      onPress={onPress}
      disabled={disabled}>
      <Text style={[styles.text, outline && styles.outlineText]}>{title}</Text>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  button: {
    alignSelf: 'stretch',
    height: 60,
    backgroundColor: COLORS.primary,
    borderRadius: 30,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  outline: {
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.primary,
  },
  disabled: {
    opacity: 0.4,
  },
  text: {
    color: COLORS.white,
    fontSize: 16,
    fontWeight: 'bold',
  },
  outlineText: {
    color: COLORS.primary,
  },
});

export default MenuButton;
