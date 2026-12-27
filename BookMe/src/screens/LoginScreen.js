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
import { login } from '../context/Actions';
import { validateLogin } from '../utils/Validation';
import { showToast } from '../utils/Toast';
import FormInput from '../components/FormInput';
import MenuButton from '../components/MenuButton';
import { COLORS } from '../theme';

// UC10 - Entrar na conta
// Quando o login corre bem, o state.auth.user fica preenchido e o App.js mostra logo a Home
const LoginScreen = ({ navigation }) => {
  const { state, dispatch } = useContext(AppContext);
  const loading = state.auth.loading;

  // Texto dos campos e erros de validação (estado só deste ecrã)
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState({});

  const onLogin = async () => {
    const trimmedEmail = email.trim();
    const validation = validateLogin(trimmedEmail, password);
    setErrors(validation);
    if (Object.keys(validation).length > 0) {
      return;
    }

    const result = await login(dispatch, trimmedEmail, password);
    if (!result.ok) {
      showToast(result.message, true);
    }
  };

  return (
    <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
        <Text style={styles.title}>BookMe</Text>
        <Text style={styles.subtitle}>Entrar na conta</Text>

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
          placeholder="Password"
          value={password}
          onChangeText={setPassword}
          error={errors.password}
          secureTextEntry
          autoComplete="password"
        />

        <View style={styles.space} />
        <MenuButton title="Entrar" onPress={onLogin} disabled={loading} />

        <TouchableOpacity onPress={() => navigation.navigate('Signup')} disabled={loading}>
          <Text style={styles.link}>Não tens conta? Regista-te</Text>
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
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 18,
    color: COLORS.text,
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

export default LoginScreen;
