import React, { useCallback, useContext, useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  FlatList,
  ActivityIndicator,
  Alert,
  StyleSheet,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import AppContext from '../context/AppContext';
import { fetchLoans, returnLoan, renewLoan } from '../context/Actions';
import { STATUS_ACTIVE, STATUS_RETURNED } from '../services/LibraryRules';
import { showToast } from '../utils/Toast';
import LoanItem from '../components/LoanItem';
import { COLORS } from '../theme';

// Os meus empréstimos: ativos (UC6) e histórico (UC7)
const LoansScreen = () => {
  const { state, dispatch } = useContext(AppContext);
  const { loading, error, data } = state.loans;
  const userId = state.auth.user.uid;

  // Separador escolhido (estado só deste ecrã)
  const [showHistory, setShowHistory] = useState(false);
  const status = showHistory ? STATUS_RETURNED : STATUS_ACTIVE;

  // Carrega a lista quando o ecrã fica visível ou quando se muda de separador
  useFocusEffect(
    useCallback(() => {
      fetchLoans(dispatch, userId, status);
    }, [dispatch, userId, status]),
  );

  // Só os empréstimos ativos podem ser devolvidos (UC5) ou renovados (UC14)
  const onLoanPress = (loan) => {
    Alert.alert(loan.title, 'Devolver até ' + loan.dueDate, [
      { text: 'Renovar', onPress: () => showResult(renewLoan(dispatch, loan, userId)) },
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Devolver', onPress: () => showResult(returnLoan(dispatch, loan, userId)) },
    ]);
  };

  const showResult = async (promise) => {
    const result = await promise;
    showToast(result.message, !result.ok);
  };

  return (
    <View style={styles.container}>
      <View style={styles.tabs}>
        <TouchableOpacity
          style={[styles.tab, !showHistory && styles.tabSelected]}
          onPress={() => setShowHistory(false)}>
          <Text style={[styles.tabText, !showHistory && styles.tabTextSelected]}>Ativos</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tab, showHistory && styles.tabSelected]}
          onPress={() => setShowHistory(true)}>
          <Text style={[styles.tabText, showHistory && styles.tabTextSelected]}>Histórico</Text>
        </TouchableOpacity>
      </View>

      {loading && <ActivityIndicator size="large" style={styles.message} />}

      {!loading && error && <Text style={styles.message}>{error}</Text>}

      {!loading && !error && data.length === 0 && (
        <Text style={styles.message}>
          {showHistory ? 'Ainda não devolveste nenhum livro.' : 'Não tens empréstimos ativos.'}
        </Text>
      )}

      {!loading && !error && (
        <FlatList
          data={data}
          keyExtractor={(item) => item._id}
          renderItem={({ item }) => (
            <LoanItem loan={item} onPress={showHistory ? null : () => onLoanPress(item)} />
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
  tabs: {
    flexDirection: 'row',
    padding: 12,
  },
  tab: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 20,
    alignItems: 'center',
    backgroundColor: COLORS.inactive,
    marginHorizontal: 4,
  },
  tabSelected: {
    backgroundColor: COLORS.primary,
  },
  tabText: {
    color: COLORS.text,
    fontWeight: 'bold',
  },
  tabTextSelected: {
    color: COLORS.white,
  },
  message: {
    textAlign: 'center',
    marginTop: 24,
  },
});

export default LoansScreen;
