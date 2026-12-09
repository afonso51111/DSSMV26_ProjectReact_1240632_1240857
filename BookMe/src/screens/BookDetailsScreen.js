import React, { useCallback, useContext } from 'react';
import {
  View,
  Text,
  Image,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  StyleSheet,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import AppContext from '../context/AppContext';
import { fetchBookDetails, requestLoan, toggleFavorite } from '../context/Actions';
import { LOAN_DAYS, today, addDays } from '../services/LibraryRules';

// Detalhes de um livro (UC2), requisitar (UC4) e favoritos (UC12)
const BookDetailsScreen = ({ route }) => {
  // O livro vem do ecrã anterior
  const { book } = route.params;

  const { state, dispatch } = useContext(AppContext);
  const { loading, error, totalCopies, availableCopies, favorite } = state.details;
  const busy = state.operation.loading;

  // Sempre que o ecrã fica visível, atualiza os exemplares e o favorito
  useFocusEffect(
    useCallback(() => {
      fetchBookDetails(dispatch, book);
    }, [dispatch, book]),
  );

  // Pede confirmação antes de requisitar
  const onRequest = () => {
    const dueDate = addDays(today(), LOAN_DAYS);
    Alert.alert(
      'Confirmar requisição',
      'Queres requisitar "' + book.title + '"?\n\nPrazo: ' + LOAN_DAYS + ' dias (devolver até ' + dueDate + ').',
      [
        { text: 'Cancelar', style: 'cancel' },
        { text: 'Requisitar', onPress: confirmRequest },
      ],
    );
  };

  const confirmRequest = async () => {
    const result = await requestLoan(dispatch, book);
    Alert.alert(result.ok ? 'Livro requisitado!' : 'Não foi possível requisitar', result.message);
  };

  const onToggleFavorite = async () => {
    const result = await toggleFavorite(dispatch, book, favorite);
    if (!result.ok) {
      Alert.alert('Erro', result.message);
    }
  };

  // Texto da disponibilidade
  let availabilityText = '';
  if (loading) {
    availabilityText = 'A verificar disponibilidade...';
  } else if (error) {
    availabilityText = error;
  } else if (availableCopies > 0) {
    availabilityText = availableCopies + ' de ' + totalCopies
      + (totalCopies === 1 ? ' exemplar disponível' : ' exemplares disponíveis');
  } else {
    availabilityText = 'Indisponível (todos os exemplares estão requisitados)';
  }

  const canRequest = !loading && !error && !busy && availableCopies > 0;

  return (
    <ScrollView contentContainerStyle={styles.container}>
      {book.coverUrl ? (
        <Image source={{ uri: book.coverUrl }} style={styles.cover} />
      ) : (
        <View style={[styles.cover, styles.noCover]} />
      )}

      <Text style={styles.title}>{book.title}</Text>
      <Text style={styles.authors}>{book.authors}</Text>
      {book.pageCount ? <Text style={styles.info}>{book.pageCount} páginas</Text> : null}

      <Text style={styles.availability}>{availabilityText}</Text>

      <TouchableOpacity
        style={[styles.button, !canRequest && styles.buttonDisabled]}
        onPress={onRequest}
        disabled={!canRequest}>
        <Text style={styles.buttonText}>Requisitar</Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={[styles.button, styles.buttonOutline, (loading || busy) && styles.buttonDisabled]}
        onPress={onToggleFavorite}
        disabled={loading || busy}>
        <Text style={[styles.buttonText, styles.buttonOutlineText]}>
          {favorite ? 'Remover dos favoritos' : 'Adicionar aos favoritos'}
        </Text>
      </TouchableOpacity>

      {busy && <ActivityIndicator style={styles.spinner} />}

      {book.description ? (
        <View style={styles.descriptionBox}>
          <Text style={styles.descriptionTitle}>Descrição</Text>
          <Text style={styles.description}>{book.description}</Text>
        </View>
      ) : null}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    padding: 24,
    alignItems: 'center',
  },
  cover: {
    width: 140,
    height: 210,
    borderRadius: 6,
    marginBottom: 16,
  },
  noCover: {
    backgroundColor: '#DDDDDD',
  },
  title: {
    fontSize: 22,
    fontWeight: 'bold',
    textAlign: 'center',
  },
  authors: {
    fontSize: 16,
    color: '#555555',
    marginTop: 8,
    textAlign: 'center',
  },
  info: {
    fontSize: 14,
    color: '#777777',
    marginTop: 8,
  },
  availability: {
    fontSize: 16,
    fontWeight: 'bold',
    marginTop: 16,
    marginBottom: 24,
    textAlign: 'center',
  },
  button: {
    alignSelf: 'stretch',
    backgroundColor: '#3F51B5',
    paddingVertical: 16,
    borderRadius: 8,
    alignItems: 'center',
    marginBottom: 12,
  },
  buttonOutline: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#3F51B5',
  },
  buttonDisabled: {
    opacity: 0.4,
  },
  buttonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
  buttonOutlineText: {
    color: '#3F51B5',
  },
  spinner: {
    marginTop: 8,
  },
  descriptionBox: {
    alignSelf: 'stretch',
    marginTop: 24,
  },
  descriptionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  description: {
    fontSize: 15,
    lineHeight: 22,
  },
});

export default BookDetailsScreen;
