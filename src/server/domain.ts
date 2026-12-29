import crypto from 'crypto';
import type {
  Alert,
  AlertType,
  Animal,
  AnimalType,
  UserRole,
  Vaccination,
} from '../types/livestock';
import { farmStore } from './store';

const TOKEN_SECRET = process.env.AUTH_SECRET || 'smart-livestock-farm-uml-secret-2026';

export interface AuthTokenPayload {
  user_id: number;
  name: string;
  email: string;
  role: UserRole;
  exp: number;
}

export function signAuthToken(payload: Omit<AuthTokenPayload, 'exp'>): string {
  const fullPayload: AuthTokenPayload = {
    ...payload,
    exp: Date.now() + 1000 * 60 * 60 * 12, // 12 hours
  };
  const body = Buffer.from(JSON.stringify(fullPayload)).toString('base64url');
  const sig = crypto
    .createHmac('sha256', TOKEN_SECRET)
    .update(body)
    .digest('base64url');
  return `${body}.${sig}`;
}

export function verifyAuthToken(token: string | undefined): AuthTokenPayload | null {
  if (!token) return null;
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [body, sig] = parts;
  const expected = crypto
    .createHmac('sha256', TOKEN_SECRET)
    .update(body)
    .digest('base64url');
  if (sig !== expected) return null;
  try {
    const decoded = JSON.parse(Buffer.from(body, 'base64url').toString('utf-8')) as AuthTokenPayload;
    if (!decoded || typeof decoded.user_id !== 'number' || decoded.exp < Date.now()) {
      return null;
    }
    return decoded;
  } catch {
    return null;
  }
}

/**
 * Class Diagram: WasteCalculator
 * Methods: estimateManure(), estimateBiogas(), estimateFertilizer()
 */
export class WasteCalculator {
  public static estimateManure(animal: Animal): number {
    // Domain biophysical output rates (kg wet manure / day)
    // Cattle: ~5.5% of body weight (min 15 kg), Goat: ~4.5% of body weight, Poultry flock: ~8% of biomass
    let rate = 0.055;
    if (animal.type === 'Goat') rate = 0.045;
    if (animal.type === 'Poultry') rate = 0.08;
    const kg = Math.max(0.5, animal.weight_kg * rate);
    return Number(kg.toFixed(2));
  }

  public static estimateBiogas(manureKg: number, type: AnimalType): number {
    // Biogas yield factor m3 per kg fresh manure
    const yieldFactor = type === 'Poultry' ? 0.07 : type === 'Goat' ? 0.055 : 0.04;
    return Number((manureKg * yieldFactor).toFixed(2));
  }

  public static estimateFertilizer(manureKg: number): number {
    // Anaerobic digestate dry bio-slurry recovery (~22% of wet manure mass)
    return Number((manureKg * 0.22).toFixed(2));
  }
}

/**
 * Class Diagram: AlertService
 * Methods: checkVaccinations(), checkFeedCost(), checkProductionDrop(), sendAlert()
 */
export class AlertService {
  public static sendAlert(
    userId: number,
    animalId: number | null,
    alertType: AlertType,
    message: string
  ): Alert {
    const db = farmStore.getData();
    const alert: Alert = {
      alert_id: farmStore.nextId('alert_id'),
      user_id: userId,
      animal_id: animalId,
      alert_type: alertType,
      message,
      created_on: new Date().toISOString().slice(0, 10),
      is_read: false,
    };
    db.alerts.unshift(alert);
    farmStore.save();
    return alert;
  }

  /**
   * Sequence Diagram 4a:
   * SELECT vaccinations WHERE next_due <= today+3
   * [Vaccine due or overdue] -> INSERT alert
   */
  public static checkVaccinations(
    vacc: Vaccination,
    actorUserId: number
  ): Alert | null {
    const db = farmStore.getData();
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const threshold = new Date(today);
    threshold.setDate(threshold.getDate() + 3);

    const dueDate = new Date(`${vacc.next_due}T00:00:00`);
    if (Number.isNaN(dueDate.getTime())) return null;

    if (dueDate.getTime() <= threshold.getTime()) {
      const animal = db.animals.find((a) => a.animal_id === vacc.animal_id);
      const tag = animal ? animal.tag_no : `#${vacc.animal_id}`;
      const isOverdue = dueDate.getTime() < today.getTime();
      const message = isOverdue
        ? `Overdue vaccination: ${vacc.vaccine_name} for ${tag} was due on ${vacc.next_due}.`
        : `Upcoming vaccination due within 3 days: ${vacc.vaccine_name} for ${tag} on ${vacc.next_due}.`;

      return this.sendAlert(actorUserId, vacc.animal_id, 'Vaccination', message);
    }
    return null;
  }

  public static checkFeedCost(
    animalId: number,
    totalCost: number,
    feedName: string,
    actorUserId: number
  ): Alert | null {
    const db = farmStore.getData();
    // Trigger alert if single feed ration cost exceeds 1,500 BDT threshold
    if (totalCost >= 1500.0) {
      const animal = db.animals.find((a) => a.animal_id === animalId);
      const tag = animal ? animal.tag_no : `#${animalId}`;
      const message = `High feed expenditure detected for ${tag}: ${feedName} logged at ৳${totalCost.toFixed(2)}.`;
      return this.sendAlert(actorUserId, animalId, 'FeedCost', message);
    }
    return null;
  }

  public static checkProductionDrop(
    animalId: number,
    productType: string,
    newQuantity: number,
    actorUserId: number
  ): Alert | null {
    if (productType === 'Weight') return null;
    const db = farmStore.getData();
    const previousLogs = db.production
      .filter((p) => p.animal_id === animalId && p.product_type === productType)
      .slice(-5);

    if (previousLogs.length < 2) return null;
    // Compare against prior logs excluding the newly inserted one
    const baselineLogs = previousLogs.slice(0, -1);
    const avg =
      baselineLogs.reduce((sum, p) => sum + p.quantity, 0) / baselineLogs.length;

    if (avg > 0 && newQuantity < avg * 0.8) {
      const dropPct = Math.round(((avg - newQuantity) / avg) * 100);
      const animal = db.animals.find((a) => a.animal_id === animalId);
      const tag = animal ? animal.tag_no : `#${animalId}`;
      const unit = productType === 'Milk' ? 'L' : 'eggs';
      const message = `Production drop (-${dropPct}%) for ${tag}: ${newQuantity} ${unit} recorded vs ${avg.toFixed(1)} ${unit} baseline average.`;
      return this.sendAlert(actorUserId, animalId, 'ProductionDrop', message);
    }
    return null;
  }
}

export function computeVaccinationFlags(v: Vaccination) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const plus3 = new Date(today);
  plus3.setDate(plus3.getDate() + 3);
  const due = new Date(`${v.next_due}T00:00:00`);
  const is_overdue = !Number.isNaN(due.getTime()) && due.getTime() < today.getTime();
  const is_due_soon =
    !Number.isNaN(due.getTime()) &&
    due.getTime() >= today.getTime() &&
    due.getTime() <= plus3.getTime();
  return { is_overdue, is_due_soon };
}
