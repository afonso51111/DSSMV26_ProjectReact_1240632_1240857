import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

// Ecrã ainda por fazer: vai ser implementado numa das próximas fases.
const DailyBookScreen = () => {
  return (
    <View style={styles.container}>
      <Text style={styles.text}>Livro do dia (em construção)</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  text: {
    fontSize: 18,
  },
});

export default DailyBookScreen;
