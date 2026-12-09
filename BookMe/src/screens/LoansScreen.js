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
import LoanItem from '../components/LoanItem';

// Os meus empréstimos: ativos (UC6) e histórico (UC7)
const LoansScreen = () => {
  const { state, dispatch } = useContext(AppContext);
  const { loading, error, data } = state.loans;

  // Separador escolhido (estado só deste ecrã)
  const [showHistory, setShowHistory] = useState(false);
  const status = showHistory ? STATUS_RETURNED : STATUS_ACTIVE;

  // Carrega a lista quando o ecrã fica visível ou quando se muda de separador
  useFocusEffect(
    useCallback(() => {
      fetchLoans(dispatch, status);
    }, [dispatch, status]),
  );

  // Só os empréstimos ativos podem ser devolvidos (UC5) ou renovados (UC14)
  const onLoanPress = (loan) => {
    Alert.alert(loan.title, 'Devolver até ' + loan.dueDate, [
      { text: 'Renovar', onPress: () => showResult(renewLoan(dispatch, loan)) },
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Devolver', onPress: () => showResult(returnLoan(dispatch, loan)) },
    ]);
  };

  const showResult = async (promise) => {
    const result = await promise;
    Alert.alert(result.ok ? 'Feito' : 'Erro', result.message);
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
    backgroundColor: '#E0E0E0',
    marginHorizontal: 4,
  },
  tabSelected: {
    backgroundColor: '#3F51B5',
  },
  tabText: {
    color: '#555555',
    fontWeight: 'bold',
  },
  tabTextSelected: {
    color: '#FFFFFF',
  },
  message: {
    textAlign: 'center',
    marginTop: 24,
  },
});

export default LoansScreen;
