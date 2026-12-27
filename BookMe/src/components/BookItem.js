import React from 'react';
import { View, Text, Image, TouchableOpacity, StyleSheet } from 'react-native';
import { COLORS } from '../theme';

// Linha da lista de livros (clicável)
const BookItem = (props) => {
  const { book, onPress } = props;

  return (
    <TouchableOpacity style={styles.container} onPress={onPress}>
      {book.coverUrl ? (
        <Image source={{ uri: book.coverUrl }} style={styles.cover} />
      ) : (
        <View style={[styles.cover, styles.noCover]} />
      )}
      <View style={styles.info}>
        <Text style={styles.title} numberOfLines={2}>{book.title}</Text>
        <Text style={styles.authors} numberOfLines={1}>{book.authors}</Text>
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    padding: 12,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  cover: {
    width: 50,
    height: 75,
    borderRadius: 4,
  },
  noCover: {
    backgroundColor: COLORS.border,
  },
  info: {
    flex: 1,
    marginLeft: 12,
    justifyContent: 'center',
  },
  title: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  authors: {
    fontSize: 14,
    color: COLORS.text,
    marginTop: 4,
  },
});

export default BookItem;
