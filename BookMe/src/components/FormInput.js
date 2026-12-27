import React from 'react';
import { View, Text, TextInput, StyleSheet } from 'react-native';
import { COLORS } from '../theme';

// Campo de texto de um formulário, com a mensagem de erro por baixo (como o setError do Android)
const FormInput = (props) => {
  const { error, ...inputProps } = props;

  return (
    <View style={styles.container}>
      <TextInput
        style={[styles.input, error && styles.inputError]}
        placeholderTextColor={COLORS.hint}
        {...inputProps}
      />
      {error ? <Text style={styles.error}>{error}</Text> : null}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    alignSelf: 'stretch',
    marginBottom: 16,
  },
  input: {
    borderBottomWidth: 1,
    borderBottomColor: COLORS.hint,
    color: COLORS.black,
    fontSize: 16,
    paddingVertical: 8,
  },
  inputError: {
    borderBottomColor: COLORS.error,
  },
  error: {
    color: COLORS.error,
    fontSize: 13,
    marginTop: 4,
  },
});

export default FormInput;
