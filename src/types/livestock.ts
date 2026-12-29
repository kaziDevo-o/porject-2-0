export type UserRole = 'Owner' | 'Worker';

export type AnimalType = 'Cattle' | 'Poultry' | 'Goat';
export type AnimalStatus =
  | 'Healthy'
  | 'Lactating'
  | 'Under Treatment'
  | 'Quarantined'
  | 'Dry'
  | 'Pregnant';

export type ProductType = 'Milk' | 'Eggs' | 'Weight';
export type AlertType = 'Vaccination' | 'FeedCost' | 'ProductionDrop' | 'Health';

// 1. USER
export interface User {
  user_id: number;
  name: string;
  email: string;
  password_hash?: string;
  role: UserRole;
}

// 2. ANIMAL
export interface Animal {
  animal_id: number;
  tag_no: string;
  type: AnimalType;
  breed: string;
  birth_date: string;
  weight_kg: number;
  acquired_on: string;
  status: AnimalStatus;
  owner_id: number;
}

// 3. FEED_TYPE
export interface FeedType {
  feed_id: number;
  name: string;
  cost_per_kg: number;
}

// 4. HEALTH_RECORD
export interface HealthRecord {
  record_id: number;
  animal_id: number;
  checkup_date: string;
  illness: string;
  treatment: string;
  vet_name: string;
  tag_no?: string;
  animal_type?: AnimalType;
}

// 5. VACCINATION
export interface Vaccination {
  vacc_id: number;
  animal_id: number;
  vaccine_name: string;
  given_on: string;
  next_due: string;
  tag_no?: string;
  animal_type?: AnimalType;
  is_overdue?: boolean;
  is_due_soon?: boolean;
}

// 6. PRODUCTION
export interface Production {
  prod_id: number;
  animal_id: number;
  prod_date: string;
  product_type: ProductType;
  quantity: number;
  tag_no?: string;
  animal_type?: AnimalType;
}

// 7. FEED_LOG
export interface FeedLog {
  log_id: number;
  animal_id: number;
  feed_id: number;
  fed_on: string;
  quantity_kg: number;
  total_cost: number;
  tag_no?: string;
  feed_name?: string;
  cost_per_kg?: number;
}

// 8. WASTE_ESTIMATE
export interface WasteEstimate {
  waste_id: number;
  animal_id: number;
  calc_date: string;
  manure_kg: number;
  biogas_m3: number;
  fertilizer_kg: number;
  tag_no?: string;
  animal_type?: AnimalType;
}

// 9. ALERT
export interface Alert {
  alert_id: number;
  user_id: number;
  animal_id: number | null;
  alert_type: AlertType;
  message: string;
  created_on: string;
  is_read: boolean;
  tag_no?: string;
}

export interface AnimalHistory {
  animal: Animal;
  healthRecords: HealthRecord[];
  vaccinations: Vaccination[];
  productionLogs: Production[];
  feedLogs: FeedLog[];
  wasteEstimates: WasteEstimate[];
  alerts: Alert[];
}

export interface DashboardSummary {
  totalAnimals: number;
  countsByType: {
    Cattle: number;
    Poultry: number;
    Goat: number;
  };
  activeAlertsCount: number;
  overdueVaccinationsCount: number;
  totalMilkMonth: number;
  totalEggsMonth: number;
  totalFeedCostMonth: number;
  totalManureEstimatedKg: number;
  totalBiogasEstimatedM3: number;
  totalFertilizerEstimatedKg: number;
  dailySeries: Array<{
    date: string;
    milkLiters: number;
    eggsCount: number;
    feedCost: number;
  }>;
  recentAlerts: Alert[];
}

export interface MonthlyReportData {
  month: number;
  year: number;
  monthLabel: string;
  generatedAt: string;
  summary: {
    totalAnimals: number;
    totalMilkLiters: number;
    totalEggsCount: number;
    totalFeedKg: number;
    totalFeedCost: number;
    totalHealthCheckups: number;
    totalVaccinations: number;
    overdueVaccinations: number;
    totalManureKg: number;
    totalBiogasM3: number;
    totalFertilizerKg: number;
    estimatedSavingsBdt: number;
  };
  productionByAnimal: Array<{
    animal_id: number;
    tag_no: string;
    type: AnimalType;
    breed: string;
    milkLiters: number;
    eggsCount: number;
    latestWeightKg: number;
  }>;
  feedCostByType: Array<{
    feed_id: number;
    name: string;
    cost_per_kg: number;
    totalKg: number;
    totalCost: number;
  }>;
  healthRecords: HealthRecord[];
  vaccinations: Vaccination[];
  wasteEstimates: WasteEstimate[];
}
