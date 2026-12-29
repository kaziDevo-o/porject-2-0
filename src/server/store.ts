import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import type {
  Alert,
  Animal,
  FeedLog,
  FeedType,
  HealthRecord,
  Production,
  User,
  WasteEstimate,
  Vaccination,
} from '../types/livestock';

export interface FarmDatabase {
  currency?: 'BDT';
  users: User[];
  animals: Animal[];
  feed_types: FeedType[];
  health_records: HealthRecord[];
  vaccinations: Vaccination[];
  production: Production[];
  feed_logs: FeedLog[];
  waste_estimates: WasteEstimate[];
  alerts: Alert[];
  counters: {
    user_id: number;
    animal_id: number;
    feed_id: number;
    record_id: number;
    vacc_id: number;
    prod_id: number;
    log_id: number;
    waste_id: number;
    alert_id: number;
  };
}

export function hashPassword(plain: string): string {
  return crypto.createHash('sha256').update(`smartfarm:${plain}`).digest('hex');
}

function isoDaysAgo(days: number): string {
  const d = new Date();
  d.setDate(d.getDate() - days);
  return d.toISOString().slice(0, 10);
}

function isoDaysFromNow(days: number): string {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return d.toISOString().slice(0, 10);
}

function createInitialSeed(): FarmDatabase {
  const ownerId = 1;
  return {
    currency: 'BDT',
    users: [
      {
        user_id: 1,
        name: 'Tariqul Islam',
        email: 'owner@farm.local',
        password_hash: hashPassword('pass123'),
        role: 'Owner',
      },
      {
        user_id: 2,
        name: 'Rafiqul Hasan',
        email: 'worker@farm.local',
        password_hash: hashPassword('pass123'),
        role: 'Worker',
      },
      {
        user_id: 3,
        name: 'Nusrat Jahan',
        email: 'nusrat@farm.local',
        password_hash: hashPassword('pass123'),
        role: 'Worker',
      },
    ],
    animals: [
      {
        animal_id: 1,
        tag_no: 'CTL-0101',
        type: 'Cattle',
        breed: 'Holstein-Friesian Cross',
        birth_date: '2022-03-14',
        weight_kg: 528.5,
        acquired_on: '2022-06-10',
        status: 'Lactating',
        owner_id: ownerId,
      },
      {
        animal_id: 2,
        tag_no: 'CTL-0102',
        type: 'Cattle',
        breed: 'Sahiwal Dairy',
        birth_date: '2021-11-02',
        weight_kg: 462.0,
        acquired_on: '2022-01-18',
        status: 'Lactating',
        owner_id: ownerId,
      },
      {
        animal_id: 3,
        tag_no: 'CTL-0103',
        type: 'Cattle',
        breed: 'Red Chittagong',
        birth_date: '2023-05-20',
        weight_kg: 345.0,
        acquired_on: '2023-09-04',
        status: 'Under Treatment',
        owner_id: ownerId,
      },
      {
        animal_id: 4,
        tag_no: 'GOT-0201',
        type: 'Goat',
        breed: 'Black Bengal',
        birth_date: '2024-02-11',
        weight_kg: 31.4,
        acquired_on: '2024-05-19',
        status: 'Healthy',
        owner_id: ownerId,
      },
      {
        animal_id: 5,
        tag_no: 'GOT-0202',
        type: 'Goat',
        breed: 'Jamunapari',
        birth_date: '2023-08-27',
        weight_kg: 46.8,
        acquired_on: '2024-01-12',
        status: 'Pregnant',
        owner_id: ownerId,
      },
      {
        animal_id: 6,
        tag_no: 'PLT-0301',
        type: 'Poultry',
        breed: 'ISA Brown Layer Flock A (120 birds)',
        birth_date: '2025-11-10',
        weight_kg: 218.0,
        acquired_on: '2025-12-01',
        status: 'Healthy',
        owner_id: ownerId,
      },
      {
        animal_id: 7,
        tag_no: 'PLT-0302',
        type: 'Poultry',
        breed: 'Sonali Heritage Flock B (80 birds)',
        birth_date: '2026-01-18',
        weight_kg: 124.0,
        acquired_on: '2026-02-05',
        status: 'Healthy',
        owner_id: ownerId,
      },
    ],
    feed_types: [
      { feed_id: 1, name: 'Super Napier Green Fodder', cost_per_kg: 6.5 },
      { feed_id: 2, name: 'Maize & Legume Silage', cost_per_kg: 12.0 },
      { feed_id: 3, name: 'High-Yield Dairy Concentrate (18% CP)', cost_per_kg: 52.0 },
      { feed_id: 4, name: 'Layer Mash Pellet Ration', cost_per_kg: 48.0 },
      { feed_id: 5, name: 'Mineral & Bypass Fat Premix', cost_per_kg: 150.0 },
    ],
    health_records: [
      {
        record_id: 1,
        animal_id: 3,
        checkup_date: isoDaysAgo(2),
        illness: 'Sub-clinical Mastitis (Left Hind Quarter)',
        treatment: 'Intramammary antibiotic infusion + Meloxicam NSAID; 72h milk withholding',
        vet_name: 'Dr. Mahmudul Karim',
      },
      {
        record_id: 2,
        animal_id: 1,
        checkup_date: isoDaysAgo(9),
        illness: 'Routine Post-Peak Metabolic Check',
        treatment: 'Oral rumen buffer + Vitamin ADE3 booster; nominal body condition',
        vet_name: 'Dr. Mahmudul Karim',
      },
      {
        record_id: 3,
        animal_id: 5,
        checkup_date: isoDaysAgo(5),
        illness: 'Gestation Ultrasound & Deworming',
        treatment: 'Safe pregnancy tonic and trace mineral bolus',
        vet_name: 'Dr. Farhana Rahman',
      },
    ],
    vaccinations: [
      {
        vacc_id: 1,
        animal_id: 1,
        vaccine_name: 'Foot and Mouth Disease (FMD Trivalent)',
        given_on: isoDaysAgo(178),
        next_due: isoDaysFromNow(2),
      },
      {
        vacc_id: 2,
        animal_id: 2,
        vaccine_name: 'Hemorrhagic Septicemia (HS)',
        given_on: isoDaysAgo(185),
        next_due: isoDaysAgo(2),
      },
      {
        vacc_id: 3,
        animal_id: 4,
        vaccine_name: 'PPR (Peste des Petits Ruminants)',
        given_on: isoDaysAgo(40),
        next_due: isoDaysFromNow(140),
      },
      {
        vacc_id: 4,
        animal_id: 6,
        vaccine_name: 'Newcastle Disease (RDV Booster)',
        given_on: isoDaysAgo(28),
        next_due: isoDaysFromNow(18),
      },
    ],
    production: [
      { prod_id: 1, animal_id: 1, prod_date: isoDaysAgo(6), product_type: 'Milk', quantity: 24.5 },
      { prod_id: 2, animal_id: 2, prod_date: isoDaysAgo(6), product_type: 'Milk', quantity: 17.8 },
      { prod_id: 3, animal_id: 6, prod_date: isoDaysAgo(6), product_type: 'Eggs', quantity: 106 },
      { prod_id: 4, animal_id: 1, prod_date: isoDaysAgo(5), product_type: 'Milk', quantity: 25.1 },
      { prod_id: 5, animal_id: 2, prod_date: isoDaysAgo(5), product_type: 'Milk', quantity: 18.2 },
      { prod_id: 6, animal_id: 6, prod_date: isoDaysAgo(5), product_type: 'Eggs', quantity: 109 },
      { prod_id: 7, animal_id: 1, prod_date: isoDaysAgo(4), product_type: 'Milk', quantity: 24.8 },
      { prod_id: 8, animal_id: 2, prod_date: isoDaysAgo(4), product_type: 'Milk', quantity: 17.9 },
      { prod_id: 9, animal_id: 6, prod_date: isoDaysAgo(4), product_type: 'Eggs', quantity: 104 },
      { prod_id: 10, animal_id: 1, prod_date: isoDaysAgo(3), product_type: 'Milk', quantity: 25.6 },
      { prod_id: 11, animal_id: 2, prod_date: isoDaysAgo(3), product_type: 'Milk', quantity: 18.4 },
      { prod_id: 12, animal_id: 6, prod_date: isoDaysAgo(3), product_type: 'Eggs', quantity: 111 },
      { prod_id: 13, animal_id: 1, prod_date: isoDaysAgo(2), product_type: 'Milk', quantity: 25.2 },
      { prod_id: 14, animal_id: 2, prod_date: isoDaysAgo(2), product_type: 'Milk', quantity: 18.0 },
      { prod_id: 15, animal_id: 6, prod_date: isoDaysAgo(2), product_type: 'Eggs', quantity: 108 },
      { prod_id: 16, animal_id: 1, prod_date: isoDaysAgo(1), product_type: 'Milk', quantity: 26.0 },
      { prod_id: 17, animal_id: 2, prod_date: isoDaysAgo(1), product_type: 'Milk', quantity: 18.6 },
      { prod_id: 18, animal_id: 6, prod_date: isoDaysAgo(1), product_type: 'Eggs', quantity: 112 },
      { prod_id: 19, animal_id: 7, prod_date: isoDaysAgo(1), product_type: 'Eggs', quantity: 61 },
      { prod_id: 20, animal_id: 1, prod_date: isoDaysAgo(0), product_type: 'Milk', quantity: 25.8 },
      { prod_id: 21, animal_id: 2, prod_date: isoDaysAgo(0), product_type: 'Milk', quantity: 18.5 },
      { prod_id: 22, animal_id: 6, prod_date: isoDaysAgo(0), product_type: 'Eggs', quantity: 110 },
      { prod_id: 23, animal_id: 4, prod_date: isoDaysAgo(2), product_type: 'Weight', quantity: 31.4 },
    ],
    feed_logs: [
      { log_id: 1, animal_id: 1, feed_id: 1, fed_on: isoDaysAgo(3), quantity_kg: 24, total_cost: 156.0 },
      { log_id: 2, animal_id: 1, feed_id: 3, fed_on: isoDaysAgo(3), quantity_kg: 7.5, total_cost: 390.0 },
      { log_id: 3, animal_id: 2, feed_id: 2, fed_on: isoDaysAgo(2), quantity_kg: 18, total_cost: 216.0 },
      { log_id: 4, animal_id: 2, feed_id: 3, fed_on: isoDaysAgo(2), quantity_kg: 6.0, total_cost: 312.0 },
      { log_id: 5, animal_id: 6, feed_id: 4, fed_on: isoDaysAgo(1), quantity_kg: 14.5, total_cost: 696.0 },
      { log_id: 6, animal_id: 1, feed_id: 3, fed_on: isoDaysAgo(1), quantity_kg: 8.0, total_cost: 416.0 },
      { log_id: 7, animal_id: 2, feed_id: 1, fed_on: isoDaysAgo(0), quantity_kg: 22.0, total_cost: 143.0 },
      { log_id: 8, animal_id: 6, feed_id: 4, fed_on: isoDaysAgo(0), quantity_kg: 14.0, total_cost: 672.0 },
    ],
    waste_estimates: [
      {
        waste_id: 1,
        animal_id: 1,
        calc_date: isoDaysAgo(1),
        manure_kg: 29.1,
        biogas_m3: 1.16,
        fertilizer_kg: 6.4,
      },
      {
        waste_id: 2,
        animal_id: 2,
        calc_date: isoDaysAgo(1),
        manure_kg: 25.4,
        biogas_m3: 1.02,
        fertilizer_kg: 5.6,
      },
      {
        waste_id: 3,
        animal_id: 6,
        calc_date: isoDaysAgo(0),
        manure_kg: 18.0,
        biogas_m3: 1.26,
        fertilizer_kg: 4.0,
      },
    ],
    alerts: [
      {
        alert_id: 1,
        user_id: ownerId,
        animal_id: 2,
        alert_type: 'Vaccination',
        message: 'Overdue vaccination: Hemorrhagic Septicemia (HS) for CTL-0102 was due on ' + isoDaysAgo(2),
        created_on: isoDaysAgo(1),
        is_read: false,
      },
      {
        alert_id: 2,
        user_id: ownerId,
        animal_id: 1,
        alert_type: 'Vaccination',
        message: 'Upcoming vaccination due within 3 days: Foot and Mouth Disease (FMD Trivalent) for CTL-0101 on ' + isoDaysFromNow(2),
        created_on: isoDaysAgo(0),
        is_read: false,
      },
      {
        alert_id: 3,
        user_id: ownerId,
        animal_id: 3,
        alert_type: 'Health',
        message: 'Animal CTL-0103 logged with Sub-clinical Mastitis — milk withholding protocol active.',
        created_on: isoDaysAgo(2),
        is_read: false,
      },
    ],
    counters: {
      user_id: 3,
      animal_id: 7,
      feed_id: 5,
      record_id: 3,
      vacc_id: 4,
      prod_id: 23,
      log_id: 8,
      waste_id: 3,
      alert_id: 3,
    },
  };
}

const DATA_DIR = path.resolve(process.cwd(), 'data');
const DB_FILE = path.join(DATA_DIR, 'farm-db.json');

class Store {
  private db: FarmDatabase;

  constructor() {
    this.db = this.load();
  }

  private load(): FarmDatabase {
    try {
      if (fs.existsSync(DB_FILE)) {
        const raw = fs.readFileSync(DB_FILE, 'utf-8');
        const parsed = JSON.parse(raw) as FarmDatabase;
        if (parsed && Array.isArray(parsed.users) && Array.isArray(parsed.animals)) {
          // One-time migration from USD values to BDT (Taka)
          if (parsed.currency !== 'BDT') {
            parsed.feed_types = parsed.feed_types.map((ft) => ({
              ...ft,
              cost_per_kg: Number((ft.cost_per_kg * 110).toFixed(2)),
            }));
            parsed.feed_logs = parsed.feed_logs.map((fl) => {
              const ft = parsed.feed_types.find((x) => x.feed_id === fl.feed_id);
              const rate = ft ? ft.cost_per_kg : fl.total_cost / Math.max(1, fl.quantity_kg);
              return {
                ...fl,
                total_cost: Number((fl.quantity_kg * rate).toFixed(2)),
              };
            });
            parsed.currency = 'BDT';
            this.persist(parsed);
          }
          return parsed;
        }
      }
    } catch (err) {
      console.warn('Could not read persisted farm-db.json, initializing fresh seed:', err);
    }

    const seed = createInitialSeed();
    this.persist(seed);
    return seed;
  }

  private persist(data: FarmDatabase) {
    try {
      if (!fs.existsSync(DATA_DIR)) {
        fs.mkdirSync(DATA_DIR, { recursive: true });
      }
      fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2), 'utf-8');
    } catch (err) {
      console.warn('Could not persist farm-db.json:', err);
    }
  }

  public getData(): FarmDatabase {
    return this.db;
  }

  public save() {
    this.persist(this.db);
  }

  public nextId(key: keyof FarmDatabase['counters']): number {
    this.db.counters[key] += 1;
    return this.db.counters[key];
  }
}

export const farmStore = new Store();
