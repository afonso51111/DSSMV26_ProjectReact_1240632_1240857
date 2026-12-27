import React, { useCallback, useContext, useEffect, useRef, useState } from 'react';
import { View, Text, Image, Vibration, StyleSheet } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import AppContext from '../context/AppContext';
import { fetchDailyBook } from '../context/Actions';
import { isAccelerometerAvailable, startAccelerometer } from '../utils/Accelerometer';
import ShakeDetector from '../utils/ShakeDetector';
import MenuButton from '../components/MenuButton';
import { COLORS } from '../theme';

// UC8 - Ver o livro do dia: o utilizador abana o telemóvel para o descobrir
const DailyBookScreen = ({ navigation }) => {
  const { state, dispatch } = useContext(AppContext);
  const { error, data } = state.dailyBook;

  // Estado só deste ecrã
  const [hasAccelerometer, setHasAccelerometer] = useState(null); // null = ainda a verificar
  const [shaken, setShaken] = useState(false); // true depois de o utilizador abanar

  // O livro é mostrado quando o utilizador já abanou e a Google já respondeu
  const revealed = shaken && data != null;

  // Pedimos o livro logo ao abrir, para já estar pronto quando o utilizador abanar
  useEffect(() => {
    fetchDailyBook(dispatch);
    isAccelerometerAvailable().then(setHasAccelerometer);
  }, [dispatch]);

  // Se o pedido falhar (ex.: sem internet), permite um novo abanão, que volta a fazer o pedido
  useEffect(() => {
    if (error) {
      setShaken(false);
    }
  }, [error]);

  const onShake = () => {
    if (shaken) {
      return;
    }
    setShaken(true);
    // Pequena vibração para o utilizador sentir que o abanão foi detetado
    Vibration.vibrate(100);
    if (error) {
      fetchDailyBook(dispatch);
    }
  };

  // O detetor é criado uma vez; chama sempre a versão mais recente do onShake
  const onShakeRef = useRef(onShake);
  onShakeRef.current = onShake;
  const detector = useRef(new ShakeDetector(() => onShakeRef.current()));

  // O sensor só fica ligado enquanto o ecrã está visível e o livro ainda não foi revelado,
  // para não gastar bateria (a função devolvida desliga-o)
  useFocusEffect(
    useCallback(() => {
      if (!hasAccelerometer || revealed) {
        return undefined;
      }
      return startAccelerometer((x, y, z) => detector.current.process(x, y, z));
    }, [hasAccelerometer, revealed]),
  );

  if (revealed) {
    return (
      <View style={styles.container}>
        {data.coverUrl ? (
          <Image source={{ uri: data.coverUrl }} style={styles.cover} />
        ) : (
          <View style={styles.cover} />
        )}
        <Text style={styles.bookTitle}>{data.title}</Text>
        <Text style={styles.authors}>{data.authors}</Text>
        <MenuButton
          title="Ver detalhes"
          onPress={() => navigation.navigate('BookDetails', { book: data })}
        />
      </View>
    );
  }

  let instructions = 'Abana o telemóvel para descobrir o livro do dia!';
  if (shaken) {
    instructions = 'A carregar o livro do dia...';
  } else if (error) {
    instructions = error;
  } else if (hasAccelerometer === false) {
    instructions = 'Este telemóvel não tem acelerómetro.';
  }

  return (
    <View style={styles.container}>
      <Text style={styles.instructions}>{instructions}</Text>

      {/* Se o telemóvel não tiver acelerómetro, mostra um botão em alternativa */}
      {hasAccelerometer === false && !shaken && (
        <View style={styles.reveal}>
          <MenuButton title="Revelar livro do dia" onPress={onShake} />
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 32,
    backgroundColor: COLORS.white,
  },
  instructions: {
    fontSize: 20,
    color: COLORS.text,
    textAlign: 'center',
  },
  reveal: {
    alignSelf: 'stretch',
    marginTop: 24,
  },
  cover: {
    width: 140,
    height: 210,
    borderRadius: 6,
    backgroundColor: COLORS.border,
    marginBottom: 24,
  },
  bookTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: COLORS.black,
    textAlign: 'center',
    marginBottom: 8,
  },
  authors: {
    fontSize: 16,
    color: COLORS.text,
    textAlign: 'center',
    marginBottom: 32,
  },
});

export default DailyBookScreen;
