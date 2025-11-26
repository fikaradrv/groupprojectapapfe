export interface PaymentMethod {
  id: string
  methodName: string
  provider: string
  status: string
  createdAt: string
  updatedAt: string
  deletedAt?: string | null
}


