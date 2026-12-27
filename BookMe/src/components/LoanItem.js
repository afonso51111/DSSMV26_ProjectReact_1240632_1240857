import React from 'react';
import { View, Text, Image, TouchableOpacity, StyleSheet } from 'react-native';
import { STATUS_ACTIVE, isBeforeToday } from '../services/LibraryRules';
import { COLORS } from '../theme';

// Linha da lista de empréstimos
const LoanItem = (props) => {
  const { loan, onPress } = props;

  const active = loan.status === STATUS_ACTIVE;
  const late = active && isBeforeToday(loan.dueDate);

  const dateText = active
    ? 'Devolver até ' + loan.dueDate + (late ? ' (em atraso)' : '')
    : 'Devolvido em ' + loan.returnDate;

  return (
    <TouchableOpacity style={styles.container} onPress={onPress} disabled={!onPress}>
      {loan.coverUrl ? (
        <Image source={{ uri: loan.coverUrl }} style={styles.cover} />
      ) : (
        <View style={[styles.cover, styles.noCover]} />
      )}
      <View style={styles.info}>
        <Text style={styles.title} numberOfLines={2}>{loan.title}</Text>
        <Text style={styles.authors} numberOfLines={1}>{loan.authors}</Text>
        <Text style={[styles.date, late && styles.late]}>{dateText}</Text>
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
  date: {
    fontSize: 14,
    fontWeight: 'bold',
    marginTop: 4,
  },
  late: {
    color: COLORS.error,
  },
});

export default LoanItem;
