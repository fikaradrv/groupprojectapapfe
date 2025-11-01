export enum ServiceEnum {
  FLIGHT = 'FLIGHT',
  ACCOMMODATION = 'ACCOMMODATION',
  RENTALS = 'RENTALS',
  TOUR_PACKAGE = 'TOUR_PACKAGE'
}

export interface InsurancePlan {
  id: string;
  providerId: string;
  planName: string;
  price: number;
  coverage: number;
  coverageDetails: string;
  applicableService: ServiceEnum[];
  expiredByDays: number;
  createdAt: string;
  updatedAt: string;
  deletedAt: string | null;
}

export interface InsurancePlanRequest {
  id?: string;
  providerId?: string;
  planName: string;
  price: number;
  coverage: number;
  coverageDetails: string;
  expiredByDays: number;
  applicableService: ServiceEnum[];
}

