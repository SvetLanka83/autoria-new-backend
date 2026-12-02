import { ApiError } from '../errors/api-error';

class PaymentService {
  // Simulate payment without charging real money.
  public async processPayment(simulateSuccess: boolean): Promise<boolean> {
    if (process.env.MOCK_PAYMENTS_ENABLED !== 'true') {
      throw ApiError.forbidden('Mock payments are disabled');
    }

    return simulateSuccess;
  }
}

export const paymentService = new PaymentService();
