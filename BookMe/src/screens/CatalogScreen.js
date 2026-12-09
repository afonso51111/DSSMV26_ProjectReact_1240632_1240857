import React, { useContext, useEffect, useState } from 'react';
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
import { fetchBooks } from '../context/Actions';
import BookItem from '../components/BookItem';

// Pesquisa inicial
const DEFAULT_QUERY = 'subject:fiction';

const CatalogScreen = ({ navigation }) => {
  // Estado global
  const { state, dispatch } = useContext(AppContext);
  const { loading, error, data } = state.books;

  // Texto da pesquisa
  const [query, setQuery] = useState('');

  // Ao abrir o ecrã
  useEffect(() => {
    fetchBooks(dispatch, DEFAULT_QUERY);
  }, [dispatch]);

  const onSearch = () => {
    const text = query.trim();
    fetchBooks(dispatch, text.length > 0 ? text : DEFAULT_QUERY);
  };

  return (
    <View style={styles.container}>
      <View style={styles.searchBar}>
        <TextInput
          style={styles.input}
          placeholder="Pesquisar por título, autor..."
          value={query}
          onChangeText={setQuery}
          onSubmitEditing={onSearch}
          returnKeyType="search"
        />
        <TouchableOpacity style={styles.button} onPress={onSearch}>
          <Text style={styles.buttonText}>Procurar</Text>
        </TouchableOpacity>
      </View>

      {loading && <ActivityIndicator size="large" style={styles.message} />}

      {!loading && error && <Text style={styles.message}>{error}</Text>}

      {!loading && !error && data.length === 0 && (
        <Text style={styles.message}>Nenhum resultado encontrado.</Text>
      )}

      {!loading && !error && (
        <FlatList
          data={data}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <BookItem
              book={item}
              onPress={() => navigation.navigate('BookDetails', { book: item })}
            />
          )}
        />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  searchBar: {
    flexDirection: 'row',
    padding: 12,
  },
  input: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#AAAAAA',
    borderRadius: 8,
    paddingHorizontal: 12,
  },
  button: {
    backgroundColor: '#3F51B5',
    borderRadius: 8,
    paddingHorizontal: 16,
    justifyContent: 'center',
    marginLeft: 8,
  },
  buttonText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
  },
  message: {
    textAlign: 'center',
    marginTop: 24,
  },
});

export default CatalogScreen;
