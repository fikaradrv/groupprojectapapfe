export interface TopUpTransaction {
  id: string
  endUserId: string
  amount: number
  paymentMethodId: string
  paymentMethodName: string | null
  paymentMethodProvider: string | null
  date: string
  status: 'PENDING' | 'SUCCESS' | 'FAILED' | string
  createdAt: string
  updatedAt: string
  deletedAt?: string | null
}

