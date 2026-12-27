import React, { useContext, useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  KeyboardAvoidingView,
  ScrollView,
  Platform,
  StyleSheet,
} from 'react-native';
import AppContext from '../context/AppContext';
import { register } from '../context/Actions';
import { validateSignup } from '../utils/Validation';
import { showToast } from '../utils/Toast';
import FormInput from '../components/FormInput';
import MenuButton from '../components/MenuButton';
import { COLORS } from '../theme';

// UC9 - Criar conta
// Depois de criar a conta, o Firebase já deixa a sessão iniciada, por isso o App.js mostra a Home
const SignupScreen = ({ navigation }) => {
  const { state, dispatch } = useContext(AppContext);
  const loading = state.auth.loading;

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [errors, setErrors] = useState({});

  const onSignup = async () => {
    const trimmedName = name.trim();
    const trimmedEmail = email.trim();
    const validation = validateSignup(trimmedName, trimmedEmail, password, confirmPassword);
    setErrors(validation);
    if (Object.keys(validation).length > 0) {
      return;
    }

    const result = await register(dispatch, trimmedName, trimmedEmail, password);
    showToast(result.message, !result.ok);
  };

  return (
    <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
        <Text style={styles.title}>Criar conta</Text>

        <FormInput placeholder="Nome" value={name} onChangeText={setName} error={errors.name} />
        <FormInput
          placeholder="Email"
          value={email}
          onChangeText={setEmail}
          error={errors.email}
          keyboardType="email-address"
          autoCapitalize="none"
          autoComplete="email"
        />
        <FormInput
          placeholder="Password (mínimo 6 caracteres)"
          value={password}
          onChangeText={setPassword}
          error={errors.password}
          secureTextEntry
        />
        <FormInput
          placeholder="Confirmar password"
          value={confirmPassword}
          onChangeText={setConfirmPassword}
          error={errors.confirmPassword}
          secureTextEntry
        />

        <View style={styles.space} />
        <MenuButton title="Criar conta" onPress={onSignup} disabled={loading} />

        <TouchableOpacity onPress={() => navigation.goBack()} disabled={loading}>
          <Text style={styles.link}>Já tens conta? Entra</Text>
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  flex: {
    flex: 1,
    backgroundColor: COLORS.white,
  },
  container: {
    flexGrow: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 32,
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    color: COLORS.black,
    marginBottom: 40,
  },
  space: {
    height: 16,
  },
  link: {
    color: COLORS.link,
    fontSize: 16,
    padding: 8,
    marginTop: 8,
  },
});

export default SignupScreen;
