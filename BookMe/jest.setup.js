/* eslint-env jest */
// Preparação dos testes: troca as partes nativas (que só existem no telemóvel) por versões falsas
import mockSafeAreaContext from 'react-native-safe-area-context/jest/mock';

jest.mock('react-native-safe-area-context', () => mockSafeAreaContext);
