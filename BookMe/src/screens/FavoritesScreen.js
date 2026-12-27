import React, { useCallback, useContext } from 'react';
import { View, Text, FlatList, ActivityIndicator, StyleSheet } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import AppContext from '../context/AppContext';
import { fetchFavorites } from '../context/Actions';
import BookItem from '../components/BookItem';
import { COLORS } from '../theme';

// Os meus favoritos (UC13)
const FavoritesScreen = ({ navigation }) => {
  const { state, dispatch } = useContext(AppContext);
  const { loading, error, data } = state.favorites;
  const userId = state.auth.user.uid;

  // Recarrega sempre que o ecrã fica visível (ex.: ao voltar dos detalhes)
  useFocusEffect(
    useCallback(() => {
      fetchFavorites(dispatch, userId);
    }, [dispatch, userId]),
  );

  // Um favorito guarda o id da Google como googleBookId
  const toBook = (favorite) => ({
    id: favorite.googleBookId,
    title: favorite.title,
    authors: favorite.authors,
    coverUrl: favorite.coverUrl,
  });

  return (
    <View style={styles.container}>
      {loading && <ActivityIndicator size="large" style={styles.message} />}

      {!loading && error && <Text style={styles.message}>{error}</Text>}

      {!loading && !error && data.length === 0 && (
        <Text style={styles.message}>Ainda não tens favoritos.</Text>
      )}

      {!loading && !error && (
        <FlatList
          data={data}
          keyExtractor={(item) => item._id}
          renderItem={({ item }) => (
            <BookItem
              book={toBook(item)}
              onPress={() => navigation.navigate('BookDetails', { book: toBook(item) })}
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
    backgroundColor: COLORS.white,
  },
  message: {
    textAlign: 'center',
    marginTop: 24,
  },
});

export default FavoritesScreen;
