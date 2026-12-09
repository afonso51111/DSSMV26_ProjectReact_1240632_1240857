import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import AppProvider from './src/context/AppProvider';
import HomeScreen from './src/screens/HomeScreen';
import CatalogScreen from './src/screens/CatalogScreen';
import LoansScreen from './src/screens/LoansScreen';
import FavoritesScreen from './src/screens/FavoritesScreen';
import DailyBookScreen from './src/screens/DailyBookScreen';
import BookDetailsScreen from './src/screens/BookDetailsScreen';

// Navegação em pilha
const Stack = createNativeStackNavigator();

// Estado global + navegação
const App = () => {
  return (
    <AppProvider>
      <NavigationContainer>
        <Stack.Navigator initialRouteName="Home">
          <Stack.Screen name="Home" component={HomeScreen} options={{ title: 'BookMe' }} />
          <Stack.Screen name="Catalog" component={CatalogScreen} options={{ title: 'Catálogo' }} />
          <Stack.Screen name="BookDetails" component={BookDetailsScreen} options={{ title: 'Detalhes' }} />
          <Stack.Screen name="Loans" component={LoansScreen} options={{ title: 'Os meus empréstimos' }} />
          <Stack.Screen name="Favorites" component={FavoritesScreen} options={{ title: 'Favoritos' }} />
          <Stack.Screen name="DailyBook" component={DailyBookScreen} options={{ title: 'Livro do dia' }} />
        </Stack.Navigator>
      </NavigationContainer>
    </AppProvider>
  );
};

export default App;
