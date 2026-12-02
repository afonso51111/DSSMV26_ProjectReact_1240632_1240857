import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

// Componente principal da aplicação.
// Por agora só mostra o nome da app; nas próximas fases vai ter o Flux e a navegação.
const App = () => {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>BookMe</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
  },
});

export default App;
