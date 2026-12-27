import React, { useCallback, useContext, useEffect } from 'react';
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
import { fetchBookDetails, fetchFullBook, requestLoan, toggleFavorite } from '../context/Actions';
import { LOAN_DAYS, today, addDays } from '../services/LibraryRules';
import { showToast } from '../utils/Toast';
import { COLORS } from '../theme';

// Detalhes de um livro (UC2), requisitar (UC4) e favoritos (UC12)
const BookDetailsScreen = ({ route, navigation }) => {
  // O livro vem do ecrã anterior (catálogo, favoritos ou livro do dia)
  const routeBook = route.params.book;

  const { state, dispatch } = useContext(AppContext);
  const { loading, error, totalCopies, availableCopies, favorite } = state.details;
  const busy = state.operation.loading;
  const userId = state.auth.user.uid;

  // Se a Google já enviou o livro completo (caso dos favoritos), mostra esse
  const fullBook = state.details.book;
  const book = fullBook && fullBook.id === routeBook.id ? fullBook : routeBook;

  // Sempre que o ecrã fica visível, atualiza os exemplares e o favorito
  useFocusEffect(
    useCallback(() => {
      fetchBookDetails(dispatch, routeBook, userId);
    }, [dispatch, routeBook, userId]),
  );

  // Os favoritos só guardam título, autores e capa: nesse caso pedimos o resto à Google
  useEffect(() => {
    if (!routeBook.description && !routeBook.pageCount) {
      fetchFullBook(dispatch, routeBook.id);
    }
  }, [dispatch, routeBook]);

  // Antes de requisitar, mostra o prazo e pede confirmação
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
    const result = await requestLoan(dispatch, book, userId);
    showToast(result.message, true);
    if (result.ok) {
      // Como no Android: depois de requisitar, volta ao ecrã anterior
      navigation.goBack();
    } else {
      fetchBookDetails(dispatch, book, userId);
    }
  };

  const onToggleFavorite = async () => {
    const result = await toggleFavorite(dispatch, book, userId, favorite);
    showToast(result.message);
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
    availabilityText = totalCopies === 1
      ? 'Indisponível (o único exemplar está requisitado)'
      : 'Indisponível (os ' + totalCopies + ' exemplares estão requisitados)';
  }

  const canRequest = !loading && !error && !busy && availableCopies > 0;

  // Linha com páginas e ISBN, só com o que existir
  const info = [];
  if (book.pageCount) {
    info.push(book.pageCount + ' páginas');
  }
  if (book.isbn) {
    info.push('ISBN ' + book.isbn);
  }

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.container}>
      {book.coverUrl ? (
        <Image source={{ uri: book.coverUrl }} style={styles.cover} />
      ) : (
        <View style={[styles.cover, styles.noCover]} />
      )}

      <Text style={styles.title}>{book.title}</Text>
      <Text style={styles.authors}>{book.authors}</Text>
      {info.length > 0 ? <Text style={styles.info}>{info.join('  •  ')}</Text> : null}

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
  screen: {
    flex: 1,
    backgroundColor: COLORS.white,
  },
  container: {
    padding: 24,
    alignItems: 'center',
    backgroundColor: COLORS.white,
  },
  cover: {
    width: 140,
    height: 210,
    borderRadius: 6,
    marginBottom: 16,
  },
  noCover: {
    backgroundColor: COLORS.border,
  },
  title: {
    fontSize: 22,
    fontWeight: 'bold',
    textAlign: 'center',
  },
  authors: {
    fontSize: 16,
    color: COLORS.text,
    marginTop: 8,
    textAlign: 'center',
  },
  info: {
    fontSize: 14,
    color: COLORS.hint,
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
    backgroundColor: COLORS.primary,
    height: 60,
    justifyContent: 'center',
    borderRadius: 30,
    alignItems: 'center',
    marginBottom: 12,
  },
  buttonOutline: {
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.primary,
  },
  buttonDisabled: {
    opacity: 0.4,
  },
  buttonText: {
    color: COLORS.white,
    fontSize: 16,
    fontWeight: 'bold',
  },
  buttonOutlineText: {
    color: COLORS.primary,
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
