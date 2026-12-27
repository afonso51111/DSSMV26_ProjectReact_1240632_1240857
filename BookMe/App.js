import React, { useContext, useEffect } from 'react';
import { View, ActivityIndicator, StyleSheet } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import AppProvider from './src/context/AppProvider';
import AppContext from './src/context/AppContext';
import { restoreSession } from './src/context/Actions';
import LoginScreen from './src/screens/LoginScreen';
import SignupScreen from './src/screens/SignupScreen';
import HomeScreen from './src/screens/HomeScreen';
import CatalogScreen from './src/screens/CatalogScreen';
import LoansScreen from './src/screens/LoansScreen';
import FavoritesScreen from './src/screens/FavoritesScreen';
import DailyBookScreen from './src/screens/DailyBookScreen';
import BookDetailsScreen from './src/screens/BookDetailsScreen';
import { COLORS } from './src/theme';

// Navegação em pilha
const Stack = createNativeStackNavigator();

// Escolhe os ecrãs a mostrar conforme haja ou não sessão iniciada (state.auth.user)
// Sem sessão: entrar / criar conta. Com sessão: Home e restantes ecrãs.
// Ao entrar ou sair, a pilha muda sozinha, por isso o "voltar" nunca regressa a um ecrã sem sessão.
const AppNavigator = () => {
  const { state, dispatch } = useContext(AppContext);
  const { restoring, user } = state.auth;

  // Ao abrir a app, verifica se há uma sessão guardada no telemóvel
  useEffect(() => {
    restoreSession(dispatch);
  }, [dispatch]);

  if (restoring) {
    return (
      <View style={styles.loading}>
        <ActivityIndicator size="large" color={COLORS.primary} />
      </View>
    );
  }

  return (
    <Stack.Navigator screenOptions={{ headerTintColor: COLORS.primary }}>
      {user == null ? (
        <>
          <Stack.Screen name="Login" component={LoginScreen} options={{ headerShown: false }} />
          <Stack.Screen name="Signup" component={SignupScreen} options={{ headerShown: false }} />
        </>
      ) : (
        <>
          <Stack.Screen name="Home" component={HomeScreen} options={{ headerShown: false }} />
          <Stack.Screen name="Catalog" component={CatalogScreen} options={{ title: 'Catálogo' }} />
          <Stack.Screen name="BookDetails" component={BookDetailsScreen} options={{ title: 'Detalhes' }} />
          <Stack.Screen name="Loans" component={LoansScreen} options={{ title: 'Os meus empréstimos' }} />
          <Stack.Screen name="Favorites" component={FavoritesScreen} options={{ title: 'Favoritos' }} />
          <Stack.Screen name="DailyBook" component={DailyBookScreen} options={{ title: 'Livro do dia' }} />
        </>
      )}
    </Stack.Navigator>
  );
};

// Estado global (Flux) + navegação
const App = () => {
  return (
    <AppProvider>
      <NavigationContainer>
        <AppNavigator />
      </NavigationContainer>
    </AppProvider>
  );
};

const styles = StyleSheet.create({
  loading: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: COLORS.white,
  },
});

export default App;
