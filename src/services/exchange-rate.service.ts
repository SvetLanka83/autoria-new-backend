import { Currency } from '../enums/currency.enum';

interface ExchangeRatesResult {
  base: Currency;
  date: Date;
  source: string;
  rates: Record<Currency, number>;
}

// In real-world we would call PrivatBank API here.
// For KR we use static mock values but keep the structure flexible.
class ExchangeRateService {
  async getRates(): Promise<ExchangeRatesResult> {
    // Представим, что это ответ от Приватбанка на сегодня.
    const now = new Date();

    return {
      base: Currency.UAH,
      date: now,
      source: 'MOCK_PRIVATBANK',
      rates: {
        [Currency.UAH]: 1,
        [Currency.USD]: 41, // 1 USD = 41 UAH
        [Currency.EUR]: 45, // 1 EUR = 45 UAH
      },
    };
  }

  // Convert amount from one currency to another using given rates.
  convert(
    amount: number,
    from: Currency,
    to: Currency,
    rates: Record<Currency, number>,
  ): number {
    if (from === to) {
      return amount;
    }

    // All rates defined relative to UAH.
    // Example: rates.USD = 41 => 1 USD = 41 UAH.
    const amountInUAH = amount * rates[from]; // convert from "from" to UAH
    const result = amountInUAH / rates[to]; // convert from UAH to "to"

    return result;
  }
}

export const exchangeRateService = new ExchangeRateService();
