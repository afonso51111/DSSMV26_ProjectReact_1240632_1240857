import React, { useContext } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import AppContext from '../context/AppContext';
import { logout } from '../context/Actions';
import MenuButton from '../components/MenuButton';
import { COLORS } from '../theme';

// Ecrã principal (só aparece com sessão iniciada)
const HomeScreen = ({ navigation }) => {
  const { state, dispatch } = useContext(AppContext);
  const user = state.auth.user;

  return (
    <View style={styles.container}>
      <Text style={styles.title}>BookMe</Text>
      <Text style={styles.welcome}>Olá, {user.name}</Text>

      <MenuButton title="Catálogo" onPress={() => navigation.navigate('Catalog')} />
      <MenuButton title="Os meus empréstimos" onPress={() => navigation.navigate('Loans')} />
      <MenuButton title="Favoritos" onPress={() => navigation.navigate('Favorites')} />
      {/* UC8 - Livro do dia (abanar o telemóvel) */}
      <MenuButton title="Livro do dia" onPress={() => navigation.navigate('DailyBook')} />

      <View style={styles.space} />
      {/* UC11 - Terminar sessão: o App.js volta a mostrar o ecrã de entrar */}
      <MenuButton title="Terminar sessão" outline onPress={() => logout(dispatch)} />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 32,
    backgroundColor: COLORS.white,
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    color: COLORS.black,
    marginBottom: 8,
  },
  welcome: {
    fontSize: 18,
    color: COLORS.text,
    marginBottom: 40,
  },
  space: {
    height: 24,
  },
});

export default HomeScreen;
