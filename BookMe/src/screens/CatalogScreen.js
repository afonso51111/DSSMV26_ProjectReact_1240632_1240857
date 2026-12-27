import React, { useCallback, useContext, useEffect, useRef, useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  FlatList,
  ActivityIndicator,
  StyleSheet,
} from 'react-native';
import AppContext from '../context/AppContext';
import { fetchBooks, fetchMoreBooks } from '../context/Actions';
import { showToast } from '../utils/Toast';
import BookItem from '../components/BookItem';
import { COLORS } from '../theme';

// Pesquisa feita ao abrir o ecrã, para o catálogo não aparecer vazio
const DEFAULT_QUERY = 'subject:fiction';

// Pesquisa automática: só a partir de 3 letras e 500 ms depois de parar de escrever
const MIN_QUERY_LENGTH = 3;
const SEARCH_DELAY_MS = 500;

// Catálogo (UC1) e pesquisa (UC3)
const CatalogScreen = ({ navigation }) => {
  const { state, dispatch } = useContext(AppContext);
  const books = state.books;

  // Texto escrito na caixa de pesquisa (estado só deste ecrã)
  const [text, setText] = useState('');

  // Pesquisa que está a ser mostrada, para não repetir o mesmo pedido à Google
  // (useRef: guarda um valor entre redesenhos sem redesenhar o ecrã)
  const currentQuery = useRef(null);

  // Começa uma pesquisa nova (a paginação volta ao início)
  const search = useCallback(
    async (query) => {
      if (query === currentQuery.current) {
        return;
      }
      currentQuery.current = query;
      const result = await fetchBooks(dispatch, query);
      if (!result.ok) {
        // Permite repetir a mesma pesquisa depois de um erro (ex.: sem internet)
        currentQuery.current = null;
        showToast(result.message, true);
      }
    },
    [dispatch],
  );

  // Ao abrir o ecrã
  useEffect(() => {
    search(DEFAULT_QUERY);
  }, [search]);

  // Debounce: cada letra escrita cancela a pesquisa agendada e agenda uma nova,
  // por isso só se pesquisa quando o utilizador para de escrever
  useEffect(() => {
    const timer = setTimeout(() => {
      const query = text.trim();
      if (query.length >= MIN_QUERY_LENGTH) {
        search(query);
      } else if (query.length === 0) {
        search(DEFAULT_QUERY);
      }
    }, SEARCH_DELAY_MS);
    return () => clearTimeout(timer);
  }, [text, search]);

  // Botão "Procurar" ou tecla do teclado: pesquisa logo, sem esperar
  const onSearchNow = () => {
    const query = text.trim();
    if (query.length === 0) {
      showToast('Escreve um livro para pesquisar');
      return;
    }
    search(query);
  };

  // Scroll infinito: perto do fim da lista, carrega a página seguinte
  const onEndReached = async () => {
    const result = await fetchMoreBooks(dispatch, books);
    if (!result.ok) {
      showToast(result.message);
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.searchBar}>
        <TextInput
          style={styles.input}
          placeholder="Pesquisar por título, autor..."
          placeholderTextColor={COLORS.hint}
          value={text}
          onChangeText={setText}
          onSubmitEditing={onSearchNow}
          returnKeyType="search"
        />
        <TouchableOpacity style={styles.button} onPress={onSearchNow}>
          <Text style={styles.buttonText}>Procurar</Text>
        </TouchableOpacity>
      </View>

      {books.loading && <ActivityIndicator size="large" style={styles.message} />}

      {!books.loading && books.error && <Text style={styles.message}>{books.error}</Text>}

      {!books.loading && !books.error && books.data.length === 0 && books.query != null && (
        <Text style={styles.message}>Nenhum resultado encontrado.</Text>
      )}

      {!books.loading && !books.error && (
        <FlatList
          data={books.data}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <BookItem
              book={item}
              onPress={() => navigation.navigate('BookDetails', { book: item })}
            />
          )}
          onEndReached={onEndReached}
          onEndReachedThreshold={0.5}
          ListFooterComponent={
            books.loadingMore ? <ActivityIndicator style={styles.footer} /> : null
          }
        />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.white,
  },
  searchBar: {
    flexDirection: 'row',
    padding: 12,
  },
  input: {
    flex: 1,
    borderWidth: 1,
    borderColor: COLORS.hint,
    borderRadius: 8,
    paddingHorizontal: 12,
    color: COLORS.black,
  },
  button: {
    backgroundColor: COLORS.primary,
    borderRadius: 8,
    paddingHorizontal: 16,
    justifyContent: 'center',
    marginLeft: 8,
  },
  buttonText: {
    color: COLORS.white,
    fontWeight: 'bold',
  },
  message: {
    textAlign: 'center',
    marginTop: 24,
  },
  footer: {
    marginVertical: 16,
  },
});

export default CatalogScreen;
