import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import MenuButton from '../components/MenuButton';

// Ecrã principal. O "navigation" é dado pelo React Navigation a todos os ecrãs:
// navigation.navigate('Nome') abre o ecrã com esse nome (definido no App.js).
const HomeScreen = ({ navigation }) => {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>BookMe</Text>

      <MenuButton title="Catálogo" onPress={() => navigation.navigate('Catalog')} />
      <MenuButton title="Os meus empréstimos" onPress={() => navigation.navigate('Loans')} />
      <MenuButton title="Favoritos" onPress={() => navigation.navigate('Favorites')} />
      <MenuButton title="Livro do dia" onPress={() => navigation.navigate('DailyBook')} />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    padding: 32,
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 48,
  },
});

export default HomeScreen;
