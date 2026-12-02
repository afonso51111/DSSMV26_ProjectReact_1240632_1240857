import React from 'react';
import { View, Text, Image, StyleSheet } from 'react-native';

// Linha da lista de livros
const BookItem = (props) => {
  const { book } = props;

  return (
    <View style={styles.container}>
      {book.coverUrl ? (
        <Image source={{ uri: book.coverUrl }} style={styles.cover} />
      ) : (
        <View style={[styles.cover, styles.noCover]} />
      )}
      <View style={styles.info}>
        <Text style={styles.title} numberOfLines={2}>{book.title}</Text>
        <Text style={styles.authors} numberOfLines={1}>{book.authors}</Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    padding: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#DDDDDD',
  },
  cover: {
    width: 50,
    height: 75,
    borderRadius: 4,
  },
  noCover: {
    backgroundColor: '#DDDDDD',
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
    color: '#555555',
    marginTop: 4,
  },
});

export default BookItem;
