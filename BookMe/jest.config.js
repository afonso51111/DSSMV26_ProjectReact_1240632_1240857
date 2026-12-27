module.exports = {
  preset: '@react-native/jest-preset',
  // As bibliotecas de navegação vêm em ES modules: o Jest tem de as converter com o Babel
  transformIgnorePatterns: [
    'node_modules/(?!((jest-)?react-native|@react-native(-community)?|@react-navigation|react-native-screens|react-native-safe-area-context)/)',
  ],
  setupFiles: ['./jest.setup.js'],
  // Ficheiros de apoio aos testes (não são testes)
  testPathIgnorePatterns: ['/node_modules/', '/__tests__/helpers/'],
};
