/* global BigInt */
/* eslint-disable no-bitwise */
// Cópia do java.util.Random do Java
// O livro do dia usa a data como "semente": com a mesma semente o Random dá sempre os mesmos números.
// Como este código faz exatamente as mesmas contas que o Java, a app React escolhe
// o mesmo livro do dia que a app Android (e todos os telemóveis veem o mesmo livro).
// Usa BigInt porque o Java trabalha com números de 48 bits, maiores do que o JavaScript guarda com exatidão.

const MULTIPLIER = 0x5deece66dn;
const ADDEND = 0xbn;
const MASK = (1n << 48n) - 1n;

export default class JavaRandom {
  constructor(seed) {
    this.seed = (BigInt(seed) ^ MULTIPLIER) & MASK;
  }

  // Próximos "bits" bits aleatórios (como o next(bits) do Java)
  next(bits) {
    this.seed = (this.seed * MULTIPLIER + ADDEND) & MASK;
    // >>> do Java seguido de conversão para int (32 bits com sinal)
    return BigInt.asIntN(32, this.seed >> BigInt(48 - bits));
  }

  // Número inteiro entre 0 e bound - 1 (como o nextInt(bound) do Java)
  nextInt(bound) {
    const b = BigInt(bound);
    // bound é potência de 2
    if ((bound & -bound) === bound) {
      return Number(BigInt.asIntN(32, (b * this.next(31)) >> 31n));
    }
    let bits;
    let value;
    do {
      bits = this.next(31);
      value = bits % b;
    } while (BigInt.asIntN(32, bits - value + (b - 1n)) < 0n);
    return Number(value);
  }
}
