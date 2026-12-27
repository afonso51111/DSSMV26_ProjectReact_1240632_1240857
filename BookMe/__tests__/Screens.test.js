import React from 'react';
import ReactTestRenderer from 'react-test-renderer';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createFakeServer, googleItem } from './helpers/fakeServer';
import AppContext from '../src/context/AppContext';
import { initialState } from '../src/context/Reducer';
import LoginScreen from '../src/screens/LoginScreen';
import SignupScreen from '../src/screens/SignupScreen';
import HomeScreen from '../src/screens/HomeScreen';
import CatalogScreen from '../src/screens/CatalogScreen';
import BookDetailsScreen from '../src/screens/BookDetailsScreen';
import LoansScreen from '../src/screens/LoansScreen';
import FavoritesScreen from '../src/screens/FavoritesScreen';
import DailyBookScreen from '../src/screens/DailyBookScreen';
import App from '../App';
import { getDailyBookChoice } from '../src/services/GoogleBooksService';
import { today } from '../src/services/LibraryRules';

// Desenha os ecrãs com dados falsos, para confirmar que mostram o que devem

const Stack = createNativeStackNavigator();
const user = { uid: 'u1', name: 'Ana', email: 'ana@isep.pt' };
const book = { id: 'zyTsyAAAQBAJ', title: 'Os Maias', authors: 'Eça de Queirós', pageCount: 700, isbn: '978', description: 'Clássico' };

let server;
beforeEach(() => {
  server = createFakeServer();
  global.fetch = server.fetchMock;
});

// Mostra um só ecrã com um estado inicial já com sessão iniciada
const renderScreen = async (component, params) => {
  const state = { ...initialState, auth: { restoring: false, loading: false, user: user } };
  const Wrapper = () => {
    const [current, dispatch] = React.useReducer(require('../src/context/Reducer').default, state);
    return (
      <AppContext.Provider value={{ state: current, dispatch: dispatch }}>
        <NavigationContainer>
          <Stack.Navigator>
            <Stack.Screen name="Test" component={component} initialParams={params} />
            <Stack.Screen name="BookDetails" component={BookDetailsScreen} />
          </Stack.Navigator>
        </NavigationContainer>
      </AppContext.Provider>
    );
  };
  let renderer;
  await ReactTestRenderer.act(async () => {
    renderer = ReactTestRenderer.create(<Wrapper />);
  });
  // Deixa terminar os pedidos (fetch falso)
  await ReactTestRenderer.act(async () => {
    await new Promise((resolve) => setTimeout(resolve, 0));
  });
  return renderer;
};

const textsOf = (renderer) =>
  renderer.root
    .findAll((node) => node.props && node.props.children != null && typeof node.type === 'string')
    .map((node) => [].concat(node.props.children).join(''));

const hasText = (renderer, text) => textsOf(renderer).some((t) => t.includes(text));

test('Login e criar conta', async () => {
  expect(hasText(await renderScreen(LoginScreen), 'Entrar na conta')).toBe(true);
  const signup = await renderScreen(SignupScreen);
  expect(hasText(signup, 'Confirmar password') || hasText(signup, 'Criar conta')).toBe(true);
});

test('Home mostra o nome do utilizador e o botão de sair', async () => {
  const home = await renderScreen(HomeScreen);
  expect(hasText(home, 'Olá, Ana')).toBe(true);
  expect(hasText(home, 'Terminar sessão')).toBe(true);
});

test('Catálogo mostra os livros da pesquisa inicial', async () => {
  server.google.pages['subject:fiction|0'] = [googleItem('a', 'Livro A'), googleItem('b', 'Livro B')];
  const catalog = await renderScreen(CatalogScreen);
  expect(hasText(catalog, 'Livro A')).toBe(true);
  expect(hasText(catalog, 'Livro B')).toBe(true);
});

test('Detalhes mostram páginas, ISBN e exemplares', async () => {
  const details = await renderScreen(BookDetailsScreen, { book: book });
  expect(hasText(details, '700 páginas')).toBe(true);
  expect(hasText(details, 'ISBN 978')).toBe(true);
  expect(hasText(details, '5 de 5 exemplares disponíveis')).toBe(true);
  expect(hasText(details, 'Adicionar aos favoritos')).toBe(true);
});

test('Empréstimos ativos do utilizador', async () => {
  server.db.loans.push({ _id: 'l1', userId: 'u1', title: 'Os Maias', authors: 'Eça', status: 'ATIVO', dueDate: '2999-01-01' });
  const loans = await renderScreen(LoansScreen);
  expect(hasText(loans, 'Os Maias')).toBe(true);
  expect(hasText(loans, 'Devolver até 2999-01-01')).toBe(true);
});

test('Favoritos vazios', async () => {
  expect(hasText(await renderScreen(FavoritesScreen), 'Ainda não tens favoritos.')).toBe(true);
});

test('Livro do dia sem acelerómetro: o botão revela o livro', async () => {
  const { subject, position } = getDailyBookChoice(today());
  server.google.pages['subject:' + subject + '|0'] = Array.from({ length: 20 }, (_, i) =>
    googleItem('d' + i, 'Livro do dia ' + i),
  );
  const daily = await renderScreen(DailyBookScreen);
  expect(hasText(daily, 'Este telemóvel não tem acelerómetro.')).toBe(true);

  const button = daily.root.findAll(
    (node) => node.props.onPress && [].concat(node.props.children).some((c) => c && c.props && c.props.children === 'Revelar livro do dia'),
  )[0];
  await ReactTestRenderer.act(async () => {
    button.props.onPress();
  });
  expect(hasText(daily, 'Livro do dia ' + position)).toBe(true);
  expect(hasText(daily, 'Ver detalhes')).toBe(true);
});

test('A app completa abre no ecrã de entrar', async () => {
  let renderer;
  await ReactTestRenderer.act(async () => {
    renderer = ReactTestRenderer.create(<App />);
  });
  expect(hasText(renderer, 'Entrar na conta')).toBe(true);
});
