import dotenv from 'dotenv';
import express, { NextFunction, Request, Response } from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import {
  AlertService,
  AuthTokenPayload,
  computeVaccinationFlags,
  signAuthToken,
  verifyAuthToken,
  WasteCalculator,
} from './src/server/domain';
import { farmStore, hashPassword } from './src/server/store';
import type {
  Animal,
  AnimalHistory,
  AnimalStatus,
  AnimalType,
  DashboardSummary,
  FeedLog,
  FeedType,
  HealthRecord,
  MonthlyReportData,
  Production,
  ProductType,
  UserRole,
  Vaccination,
  WasteEstimate,
} from './src/types/livestock';

dotenv.config();

interface AuthenticatedRequest extends Request {
  user?: AuthTokenPayload;
}

function authenticate(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  const authHeader = req.headers.authorization;
  const headerToken = authHeader?.startsWith('Bearer ') ? authHeader.slice(7) : undefined;
  const queryToken = typeof req.query.token === 'string' ? req.query.token : undefined;
  const payload = verifyAuthToken(headerToken || queryToken);

  if (!payload) {
    res.status(401).json({ error: 'Authentication required. Please log in.' });
    return;
  }
  req.user = payload;
  next();
}

function requireOwner(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  if (!req.user || req.user.role !== 'Owner') {
    res.status(403).json({ error: 'Owner authorization required for this operation.' });
    return;
  }
  next();
}

function buildMonthlyReport(month: number, year: number): MonthlyReportData {
  const db = farmStore.getData();
  const prefix = `${year}-${String(month).padStart(2, '0')}`;

  const monthProd = db.production.filter((p) => p.prod_date.startsWith(prefix));
  const monthFeedLogs = db.feed_logs.filter((f) => f.fed_on.startsWith(prefix));
  const monthHealth = db.health_records.filter((h) => h.checkup_date.startsWith(prefix));
  const monthVacc = db.vaccinations.filter(
    (v) => v.given_on.startsWith(prefix) || v.next_due.startsWith(prefix)
  );
  const monthWaste = db.waste_estimates.filter((w) => w.calc_date.startsWith(prefix));

  const totalMilkLiters = monthProd
    .filter((p) => p.product_type === 'Milk')
    .reduce((sum, p) => sum + p.quantity, 0);
  const totalEggsCount = monthProd
    .filter((p) => p.product_type === 'Eggs')
    .reduce((sum, p) => sum + p.quantity, 0);
  const totalFeedKg = monthFeedLogs.reduce((sum, f) => sum + f.quantity_kg, 0);
  const totalFeedCost = monthFeedLogs.reduce((sum, f) => sum + f.total_cost, 0);

  const totalManureKg = monthWaste.reduce((sum, w) => sum + w.manure_kg, 0);
  const totalBiogasM3 = monthWaste.reduce((sum, w) => sum + w.biogas_m3, 0);
  const totalFertilizerKg = monthWaste.reduce((sum, w) => sum + w.fertilizer_kg, 0);

  const overdueVaccinations = db.vaccinations.filter((v) => computeVaccinationFlags(v).is_overdue).length;

  const productionByAnimal = db.animals.map((a) => {
    const logs = monthProd.filter((p) => p.animal_id === a.animal_id);
    const milkLiters = logs
      .filter((p) => p.product_type === 'Milk')
      .reduce((s, p) => s + p.quantity, 0);
    const eggsCount = logs
      .filter((p) => p.product_type === 'Eggs')
      .reduce((s, p) => s + p.quantity, 0);
    return {
      animal_id: a.animal_id,
      tag_no: a.tag_no,
      type: a.type,
      breed: a.breed,
      milkLiters: Number(milkLiters.toFixed(1)),
      eggsCount: Math.round(eggsCount),
      latestWeightKg: a.weight_kg,
    };
  });

  const feedCostByType = db.feed_types.map((ft) => {
    const logs = monthFeedLogs.filter((l) => l.feed_id === ft.feed_id);
    const totalKg = logs.reduce((s, l) => s + l.quantity_kg, 0);
    const totalCost = logs.reduce((s, l) => s + l.total_cost, 0);
    return {
      feed_id: ft.feed_id,
      name: ft.name,
      cost_per_kg: ft.cost_per_kg,
      totalKg: Number(totalKg.toFixed(1)),
      totalCost: Number(totalCost.toFixed(2)),
    };
  });

  const monthNames = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December',
  ];

  const estimatedSavingsBdt = totalBiogasM3 * 65 + totalFertilizerKg * 22;

  return {
    month,
    year,
    monthLabel: `${monthNames[month - 1] || 'Month'} ${year}`,
    generatedAt: new Date().toISOString(),
    summary: {
      totalAnimals: db.animals.length,
      totalMilkLiters: Number(totalMilkLiters.toFixed(1)),
      totalEggsCount: Math.round(totalEggsCount),
      totalFeedKg: Number(totalFeedKg.toFixed(1)),
      totalFeedCost: Number(totalFeedCost.toFixed(2)),
      totalHealthCheckups: monthHealth.length,
      totalVaccinations: monthVacc.length,
      overdueVaccinations,
      totalManureKg: Number(totalManureKg.toFixed(1)),
      totalBiogasM3: Number(totalBiogasM3.toFixed(2)),
      totalFertilizerKg: Number(totalFertilizerKg.toFixed(1)),
      estimatedSavingsBdt: Number(estimatedSavingsBdt.toFixed(2)),
    },
    productionByAnimal,
    feedCostByType,
    healthRecords: monthHealth.map((h) => {
      const a = db.animals.find((x) => x.animal_id === h.animal_id);
      return { ...h, tag_no: a?.tag_no, animal_type: a?.type };
    }),
    vaccinations: monthVacc.map((v) => {
      const a = db.animals.find((x) => x.animal_id === v.animal_id);
      return {
        ...v,
        tag_no: a?.tag_no,
        animal_type: a?.type,
        ...computeVaccinationFlags(v),
      };
    }),
    wasteEstimates: monthWaste.map((w) => {
      const a = db.animals.find((x) => x.animal_id === w.animal_id);
      return { ...w, tag_no: a?.tag_no, animal_type: a?.type };
    }),
  };
}

function renderPrintableHtmlReport(report: MonthlyReportData): string {
  const escapeHtml = (value: string) =>
    value
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');

  const animalRows = report.productionByAnimal
    .map(
      (a) => `
      <tr>
        <td class="mono">${escapeHtml(a.tag_no)}</td>
        <td>${escapeHtml(a.type)}</td>
        <td>${escapeHtml(a.breed)}</td>
        <td class="num">${a.latestWeightKg.toFixed(1)} kg</td>
        <td class="num">${a.milkLiters.toFixed(1)} L</td>
        <td class="num">${a.eggsCount}</td>
      </tr>`
    )
    .join('');

  const feedRows = report.feedCostByType
    .map(
      (f) => `
      <tr>
        <td>${escapeHtml(f.name)}</td>
        <td class="num">&#2547;${f.cost_per_kg.toFixed(2)}</td>
        <td class="num">${f.totalKg.toFixed(1)} kg</td>
        <td class="num">&#2547;${f.totalCost.toFixed(2)}</td>
      </tr>`
    )
    .join('');

  const healthRows =
    report.healthRecords.length === 0
      ? '<tr><td colspan="5" class="muted">No clinical health checkups recorded in this month.</td></tr>'
      : report.healthRecords
          .map(
            (h) => `
          <tr>
            <td class="mono">${escapeHtml(h.checkup_date)}</td>
            <td class="mono">${escapeHtml(h.tag_no || `#${h.animal_id}`)}</td>
            <td>${escapeHtml(h.illness)}</td>
            <td>${escapeHtml(h.treatment)}</td>
            <td>${escapeHtml(h.vet_name)}</td>
          </tr>`
          )
          .join('');

  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <title>Monthly Farm Report - ${escapeHtml(report.monthLabel)}</title>
  <style>
    body { font-family: 'Plus Jakarta Sans', system-ui, -apple-system, sans-serif; color: #0f172a; background: #fff; margin: 0; padding: 32px; line-height: 1.5; }
    .container { max-width: 960px; margin: 0 auto; }
    header { display: flex; justify-content: space-between; align-items: flex-end; border-bottom: 2px solid #0f172a; padding-bottom: 16px; margin-bottom: 24px; }
    h1 { margin: 0; font-size: 24px; font-weight: 700; }
    .sub { color: #475569; font-size: 13px; margin-top: 4px; }
    .actions { display: flex; gap: 10px; }
    button { background: #15803d; color: #fff; border: none; padding: 9px 16px; border-radius: 6px; font-size: 13px; font-weight: 600; cursor: pointer; }
    .grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 12px; margin-bottom: 28px; }
    .kpi { border: 1px solid #e2e8f0; border-radius: 8px; padding: 14px; }
    .kpi-label { font-size: 12px; color: #64748b; }
    .kpi-value { font-size: 20px; font-weight: 700; margin-top: 4px; font-variant-numeric: tabular-nums; }
    h2 { font-size: 15px; font-weight: 700; margin: 24px 0 10px; color: #0f172a; }
    table { width: 100%; border-collapse: collapse; font-size: 13px; margin-bottom: 20px; }
    th, td { border-bottom: 1px solid #e2e8f0; padding: 9px 10px; text-align: left; }
    th { background: #f8fafc; font-weight: 600; color: #334155; }
    .num { text-align: right; font-variant-numeric: tabular-nums; }
    .mono { font-family: ui-monospace, monospace; font-size: 12px; }
    .muted { color: #64748b; text-align: center; padding: 18px; }
    @media print { .no-print { display: none; } body { padding: 16px; } }
  </style>
</head>
<body>
  <div class="container">
    <header>
      <div>
        <h1>Smart Livestock Farm — Monthly Operations Report</h1>
        <div class="sub">Period: ${escapeHtml(report.monthLabel)} &middot; Generated ${escapeHtml(report.generatedAt.slice(0, 10))}</div>
      </div>
      <div class="actions no-print">
        <button onclick="window.print()">Print Report</button>
      </div>
    </header>

    <div class="grid">
      <div class="kpi"><div class="kpi-label">Active Livestock</div><div class="kpi-value">${report.summary.totalAnimals} head</div></div>
      <div class="kpi"><div class="kpi-label">Monthly Milk Output</div><div class="kpi-value">${report.summary.totalMilkLiters.toFixed(1)} L</div></div>
      <div class="kpi"><div class="kpi-label">Monthly Egg Yield</div><div class="kpi-value">${report.summary.totalEggsCount} eggs</div></div>
      <div class="kpi"><div class="kpi-label">Total Feed Cost</div><div class="kpi-value">&#2547;${report.summary.totalFeedCost.toFixed(2)}</div></div>
      <div class="kpi"><div class="kpi-label">Feed Consumed</div><div class="kpi-value">${report.summary.totalFeedKg.toFixed(1)} kg</div></div>
      <div class="kpi"><div class="kpi-label">Biogas Estimated</div><div class="kpi-value">${report.summary.totalBiogasM3.toFixed(2)} m&sup3;</div></div>
      <div class="kpi"><div class="kpi-label">Circular Savings</div><div class="kpi-value">&#2547;${report.summary.estimatedSavingsBdt.toFixed(2)}</div></div>
      <div class="kpi"><div class="kpi-label">Overdue Vaccines</div><div class="kpi-value">${report.summary.overdueVaccinations}</div></div>
    </div>

    <h2>1. Livestock Production Summary</h2>
    <table>
      <thead>
        <tr>
          <th>Tag No</th><th>Type</th><th>Breed</th><th class="num">Weight</th><th class="num">Milk (L)</th><th class="num">Eggs</th>
        </tr>
      </thead>
      <tbody>${animalRows}</tbody>
    </table>

    <h2>2. Feed Consumption &amp; Expenditure</h2>
    <table>
      <thead>
        <tr>
          <th>Feed Type</th><th class="num">Cost / kg</th><th class="num">Total Consumed</th><th class="num">Total Cost</th>
        </tr>
      </thead>
      <tbody>${feedRows}</tbody>
    </table>

    <h2>3. Clinical Health Checkups</h2>
    <table>
      <thead>
        <tr>
          <th>Date</th><th>Tag No</th><th>Diagnosis / Checkup</th><th>Treatment</th><th>Veterinarian</th>
        </tr>
      </thead>
      <tbody>${healthRows}</tbody>
    </table>
  </div>
</body>
</html>`;
}

async function startServer() {
  const app = express();
  const PORT = Number(process.env.PORT) || 3000;

  app.use(express.json({ limit: '10mb' }));
  app.use(express.urlencoded({ extended: true }));

  // Health Check
  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok', timestamp: new Date().toISOString() });
  });

  // Sequence Diagram 4b: POST /api/login
  app.post('/api/login', (req, res) => {
    const email = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : '';
    const password = typeof req.body?.password === 'string' ? req.body.password : '';

    if (!email || !password) {
      res.status(400).json({ error: 'Email and password are required.' });
      return;
    }

    const db = farmStore.getData();
    const user = db.users.find((u) => u.email.toLowerCase() === email);
    const incomingHash = hashPassword(password);

    if (!user || user.password_hash !== incomingHash) {
      res.status(401).json({ error: 'Invalid email or password. Please verify your credentials.' });
      return;
    }

    const token = signAuthToken({
      user_id: user.user_id,
      name: user.name,
      email: user.email,
      role: user.role,
    });

    res.json({
      token,
      user: {
        user_id: user.user_id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });
  });

  app.post('/api/logout', (_req, res) => {
    res.json({ success: true });
  });

  app.get('/api/me', authenticate, (req: AuthenticatedRequest, res) => {
    res.json({ user: req.user });
  });

  // Sequence Diagram 4b: GET /api/dashboard/summary
  app.get('/api/dashboard/summary', authenticate, (_req, res) => {
    const db = farmStore.getData();
    const now = new Date();
    const prefix = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;

    const countsByType = {
      Cattle: db.animals.filter((a) => a.type === 'Cattle').length,
      Poultry: db.animals.filter((a) => a.type === 'Poultry').length,
      Goat: db.animals.filter((a) => a.type === 'Goat').length,
    };

    const totalMilkMonth = db.production
      .filter((p) => p.prod_date.startsWith(prefix) && p.product_type === 'Milk')
      .reduce((s, p) => s + p.quantity, 0);

    const totalEggsMonth = db.production
      .filter((p) => p.prod_date.startsWith(prefix) && p.product_type === 'Eggs')
      .reduce((s, p) => s + p.quantity, 0);

    const totalFeedCostMonth = db.feed_logs
      .filter((f) => f.fed_on.startsWith(prefix))
      .reduce((s, f) => s + f.total_cost, 0);

    const totalManureEstimatedKg = db.waste_estimates.reduce((s, w) => s + w.manure_kg, 0);
    const totalBiogasEstimatedM3 = db.waste_estimates.reduce((s, w) => s + w.biogas_m3, 0);
    const totalFertilizerEstimatedKg = db.waste_estimates.reduce((s, w) => s + w.fertilizer_kg, 0);

    const overdueVaccinationsCount = db.vaccinations.filter(
      (v) => computeVaccinationFlags(v).is_overdue
    ).length;

    const dailySeries: DashboardSummary['dailySeries'] = [];
    for (let i = 6; i >= 0; i -= 1) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const iso = d.toISOString().slice(0, 10);
      const milkLiters = db.production
        .filter((p) => p.prod_date === iso && p.product_type === 'Milk')
        .reduce((s, p) => s + p.quantity, 0);
      const eggsCount = db.production
        .filter((p) => p.prod_date === iso && p.product_type === 'Eggs')
        .reduce((s, p) => s + p.quantity, 0);
      const feedCost = db.feed_logs
        .filter((f) => f.fed_on === iso)
        .reduce((s, f) => s + f.total_cost, 0);

      dailySeries.push({
        date: iso,
        milkLiters: Number(milkLiters.toFixed(1)),
        eggsCount: Math.round(eggsCount),
        feedCost: Number(feedCost.toFixed(2)),
      });
    }

    const recentAlerts = db.alerts
      .map((al) => {
        const animal = db.animals.find((a) => a.animal_id === al.animal_id);
        return { ...al, tag_no: animal?.tag_no };
      })
      .slice(0, 8);

    const summary: DashboardSummary = {
      totalAnimals: db.animals.length,
      countsByType,
      activeAlertsCount: db.alerts.filter((a) => !a.is_read).length,
      overdueVaccinationsCount,
      totalMilkMonth: Number(totalMilkMonth.toFixed(1)),
      totalEggsMonth: Math.round(totalEggsMonth),
      totalFeedCostMonth: Number(totalFeedCostMonth.toFixed(2)),
      totalManureEstimatedKg: Number(totalManureEstimatedKg.toFixed(1)),
      totalBiogasEstimatedM3: Number(totalBiogasEstimatedM3.toFixed(2)),
      totalFertilizerEstimatedKg: Number(totalFertilizerEstimatedKg.toFixed(1)),
      dailySeries,
      recentAlerts,
    };

    res.json(summary);
  });

  // ANIMALS CRUD + updateWeight() + getHistory()
  app.get('/api/animals', authenticate, (_req, res) => {
    const db = farmStore.getData();
    res.json(db.animals);
  });

  app.post('/api/animals', authenticate, (req: AuthenticatedRequest, res) => {
    const db = farmStore.getData();
    const { tag_no, type, breed, birth_date, weight_kg, acquired_on, status } = req.body || {};

    if (!tag_no || !type || !breed || !birth_date || !weight_kg) {
      res.status(400).json({ error: 'All required animal fields (tag_no, type, breed, birth_date, weight_kg) must be provided.' });
      return;
    }

    const normalizedTag = String(tag_no).trim().toUpperCase();
    if (db.animals.some((a) => a.tag_no.toUpperCase() === normalizedTag)) {
      res.status(409).json({ error: `Tag number ${normalizedTag} is already registered.` });
      return;
    }

    const weightNum = Number(weight_kg);
    if (Number.isNaN(weightNum) || weightNum <= 0) {
      res.status(400).json({ error: 'Weight must be a positive number.' });
      return;
    }

    const validTypes: AnimalType[] = ['Cattle', 'Poultry', 'Goat'];
    if (!validTypes.includes(type)) {
      res.status(400).json({ error: 'Animal type must be Cattle, Poultry, or Goat.' });
      return;
    }

    const newAnimal: Animal = {
      animal_id: farmStore.nextId('animal_id'),
      tag_no: normalizedTag,
      type,
      breed: String(breed).trim(),
      birth_date: String(birth_date),
      weight_kg: weightNum,
      acquired_on: acquired_on ? String(acquired_on) : new Date().toISOString().slice(0, 10),
      status: (status as AnimalStatus) || 'Healthy',
      owner_id: req.user!.user_id,
    };

    db.animals.unshift(newAnimal);
    farmStore.save();
    res.status(201).json(newAnimal);
  });

  app.put('/api/animals/:id', authenticate, (req, res) => {
    const id = Number(req.params.id);
    const db = farmStore.getData();
    const animal = db.animals.find((a) => a.animal_id === id);
    if (!animal) {
      res.status(404).json({ error: 'Animal record not found.' });
      return;
    }

    const { breed, status, weight_kg, tag_no, birth_date, acquired_on, type } = req.body || {};
    if (tag_no) animal.tag_no = String(tag_no).trim().toUpperCase();
    if (type) animal.type = type;
    if (breed) animal.breed = String(breed).trim();
    if (birth_date) animal.birth_date = String(birth_date);
    if (acquired_on) animal.acquired_on = String(acquired_on);
    if (status) animal.status = status;
    if (weight_kg !== undefined && Number(weight_kg) > 0) {
      animal.weight_kg = Number(weight_kg);
    }

    farmStore.save();
    res.json(animal);
  });

  // Class Diagram: Animal.updateWeight()
  app.patch('/api/animals/:id/weight', authenticate, (req, res) => {
    const id = Number(req.params.id);
    const weightKg = Number(req.body?.weight_kg);
    if (Number.isNaN(weightKg) || weightKg <= 0) {
      res.status(400).json({ error: 'Valid positive weight_kg is required.' });
      return;
    }
    const db = farmStore.getData();
    const animal = db.animals.find((a) => a.animal_id === id);
    if (!animal) {
      res.status(404).json({ error: 'Animal not found.' });
      return;
    }
    animal.weight_kg = weightKg;
    farmStore.save();
    res.json(animal);
  });

  // Class Diagram: Animal.getHistory()
  app.get('/api/animals/:id/history', authenticate, (req, res) => {
    const id = Number(req.params.id);
    const db = farmStore.getData();
    const animal = db.animals.find((a) => a.animal_id === id);
    if (!animal) {
      res.status(404).json({ error: 'Animal not found.' });
      return;
    }

    const history: AnimalHistory = {
      animal,
      healthRecords: db.health_records.filter((h) => h.animal_id === id),
      vaccinations: db.vaccinations
        .filter((v) => v.animal_id === id)
        .map((v) => ({ ...v, ...computeVaccinationFlags(v) })),
      productionLogs: db.production.filter((p) => p.animal_id === id),
      feedLogs: db.feed_logs
        .filter((l) => l.animal_id === id)
        .map((l) => {
          const ft = db.feed_types.find((f) => f.feed_id === l.feed_id);
          return { ...l, feed_name: ft?.name, cost_per_kg: ft?.cost_per_kg };
        }),
      wasteEstimates: db.waste_estimates.filter((w) => w.animal_id === id),
      alerts: db.alerts.filter((al) => al.animal_id === id),
    };

    res.json(history);
  });

  // HEALTH RECORDS
  app.get('/api/health-records', authenticate, (_req, res) => {
    const db = farmStore.getData();
    const enriched = db.health_records.map((h) => {
      const a = db.animals.find((x) => x.animal_id === h.animal_id);
      return { ...h, tag_no: a?.tag_no, animal_type: a?.type };
    });
    res.json(enriched);
  });

  app.post('/api/health-records', authenticate, (req: AuthenticatedRequest, res) => {
    const db = farmStore.getData();
    const { animal_id, checkup_date, illness, treatment, vet_name } = req.body || {};

    const animalIdNum = Number(animal_id);
    const animal = db.animals.find((a) => a.animal_id === animalIdNum);
    if (!animal) {
      res.status(404).json({ error: 'Selected animal not found.' });
      return;
    }
    if (!checkup_date || !illness || !treatment || !vet_name) {
      res.status(400).json({ error: 'Checkup date, illness/diagnosis, treatment, and veterinarian name are required.' });
      return;
    }

    const record: HealthRecord = {
      record_id: farmStore.nextId('record_id'),
      animal_id: animalIdNum,
      checkup_date: String(checkup_date),
      illness: String(illness).trim(),
      treatment: String(treatment).trim(),
      vet_name: String(vet_name).trim(),
    };
    db.health_records.unshift(record);

    let createdAlert = null;
    const lowerIllness = record.illness.toLowerCase();
    if (!lowerIllness.includes('routine') && !lowerIllness.includes('nominal')) {
      createdAlert = AlertService.sendAlert(
        req.user!.user_id,
        animalIdNum,
        'Health',
        `Clinical treatment logged for ${animal.tag_no}: ${record.illness} (Vet: ${record.vet_name}).`
      );
    }

    farmStore.save();
    res.status(201).json({
      record: { ...record, tag_no: animal.tag_no, animal_type: animal.type },
      alertCreated: Boolean(createdAlert),
      alert: createdAlert,
    });
  });

  // VACCINATIONS (Sequence Diagram 4a)
  app.get('/api/vaccinations', authenticate, (_req, res) => {
    const db = farmStore.getData();
    const enriched = db.vaccinations.map((v) => {
      const a = db.animals.find((x) => x.animal_id === v.animal_id);
      return {
        ...v,
        tag_no: a?.tag_no,
        animal_type: a?.type,
        ...computeVaccinationFlags(v),
      };
    });
    res.json(enriched);
  });

  app.post('/api/vaccinations', authenticate, (req: AuthenticatedRequest, res) => {
    const db = farmStore.getData();
    const { animal_id, vaccine_name, given_on, next_due } = req.body || {};

    const animalIdNum = Number(animal_id);
    const animal = db.animals.find((a) => a.animal_id === animalIdNum);
    if (!animal) {
      res.status(404).json({ error: 'Selected animal not found.' });
      return;
    }
    if (!vaccine_name || !given_on || !next_due) {
      res.status(400).json({ error: 'Vaccine name, given date, and next due date are required.' });
      return;
    }

    const record: Vaccination = {
      vacc_id: farmStore.nextId('vacc_id'),
      animal_id: animalIdNum,
      vaccine_name: String(vaccine_name).trim(),
      given_on: String(given_on),
      next_due: String(next_due),
    };
    db.vaccinations.unshift(record);

    // Sequence Diagram 4a: AlertService checks next_due <= today + 3
    const alert = AlertService.checkVaccinations(record, req.user!.user_id);

    farmStore.save();
    res.status(201).json({
      record: {
        ...record,
        tag_no: animal.tag_no,
        animal_type: animal.type,
        ...computeVaccinationFlags(record),
      },
      alertCreated: Boolean(alert),
      alert,
    });
  });

  // FEED TYPES & FEED LOGS
  app.get('/api/feed-types', authenticate, (_req, res) => {
    res.json(farmStore.getData().feed_types);
  });

  app.post('/api/feed-types', authenticate, (req, res) => {
    const { name, cost_per_kg } = req.body || {};
    const costNum = Number(cost_per_kg);
    if (!name || Number.isNaN(costNum) || costNum <= 0) {
      res.status(400).json({ error: 'Feed name and positive cost_per_kg are required.' });
      return;
    }
    const db = farmStore.getData();
    const feedType: FeedType = {
      feed_id: farmStore.nextId('feed_id'),
      name: String(name).trim(),
      cost_per_kg: Number(costNum.toFixed(2)),
    };
    db.feed_types.push(feedType);
    farmStore.save();
    res.status(201).json(feedType);
  });

  app.get('/api/feed-logs', authenticate, (_req, res) => {
    const db = farmStore.getData();
    const enriched = db.feed_logs.map((l) => {
      const a = db.animals.find((x) => x.animal_id === l.animal_id);
      const ft = db.feed_types.find((f) => f.feed_id === l.feed_id);
      return {
        ...l,
        tag_no: a?.tag_no,
        feed_name: ft?.name,
        cost_per_kg: ft?.cost_per_kg,
      };
    });
    res.json(enriched);
  });

  app.post('/api/feed-logs', authenticate, (req: AuthenticatedRequest, res) => {
    const db = farmStore.getData();
    const { animal_id, feed_id, fed_on, quantity_kg } = req.body || {};

    const animalIdNum = Number(animal_id);
    const feedIdNum = Number(feed_id);
    const qtyNum = Number(quantity_kg);

    const animal = db.animals.find((a) => a.animal_id === animalIdNum);
    const feedType = db.feed_types.find((f) => f.feed_id === feedIdNum);

    if (!animal || !feedType) {
      res.status(404).json({ error: 'Valid animal and feed type are required.' });
      return;
    }
    if (!fed_on || Number.isNaN(qtyNum) || qtyNum <= 0) {
      res.status(400).json({ error: 'Fed date and positive quantity_kg are required.' });
      return;
    }

    // FeedLog.calculateCost()
    const total_cost = Number((qtyNum * feedType.cost_per_kg).toFixed(2));
    const log: FeedLog = {
      log_id: farmStore.nextId('log_id'),
      animal_id: animalIdNum,
      feed_id: feedIdNum,
      fed_on: String(fed_on),
      quantity_kg: qtyNum,
      total_cost,
    };
    db.feed_logs.unshift(log);

    // AlertService.checkFeedCost()
    const alert = AlertService.checkFeedCost(
      animalIdNum,
      total_cost,
      feedType.name,
      req.user!.user_id
    );

    farmStore.save();
    res.status(201).json({
      record: {
        ...log,
        tag_no: animal.tag_no,
        feed_name: feedType.name,
        cost_per_kg: feedType.cost_per_kg,
      },
      alertCreated: Boolean(alert),
      alert,
    });
  });

  // PRODUCTION
  app.get('/api/production', authenticate, (_req, res) => {
    const db = farmStore.getData();
    const enriched = db.production.map((p) => {
      const a = db.animals.find((x) => x.animal_id === p.animal_id);
      return { ...p, tag_no: a?.tag_no, animal_type: a?.type };
    });
    res.json(enriched);
  });

  app.post('/api/production', authenticate, (req: AuthenticatedRequest, res) => {
    const db = farmStore.getData();
    const { animal_id, prod_date, product_type, quantity } = req.body || {};

    const animalIdNum = Number(animal_id);
    const qtyNum = Number(quantity);
    const animal = db.animals.find((a) => a.animal_id === animalIdNum);

    if (!animal) {
      res.status(404).json({ error: 'Selected animal not found.' });
      return;
    }
    const validProducts: ProductType[] = ['Milk', 'Eggs', 'Weight'];
    if (!validProducts.includes(product_type)) {
      res.status(400).json({ error: 'Product type must be Milk, Eggs, or Weight.' });
      return;
    }
    if (!prod_date || Number.isNaN(qtyNum) || qtyNum <= 0) {
      res.status(400).json({ error: 'Production date and positive quantity are required.' });
      return;
    }

    const record: Production = {
      prod_id: farmStore.nextId('prod_id'),
      animal_id: animalIdNum,
      prod_date: String(prod_date),
      product_type,
      quantity: qtyNum,
    };
    db.production.unshift(record);

    if (product_type === 'Weight') {
      animal.weight_kg = qtyNum;
    }

    // AlertService.checkProductionDrop()
    const alert = AlertService.checkProductionDrop(
      animalIdNum,
      product_type,
      qtyNum,
      req.user!.user_id
    );

    farmStore.save();
    res.status(201).json({
      record: { ...record, tag_no: animal.tag_no, animal_type: animal.type },
      alertCreated: Boolean(alert),
      alert,
    });
  });

  // WASTE ESTIMATES (WasteCalculator)
  app.get('/api/waste-estimates', authenticate, (_req, res) => {
    const db = farmStore.getData();
    const enriched = db.waste_estimates.map((w) => {
      const a = db.animals.find((x) => x.animal_id === w.animal_id);
      return { ...w, tag_no: a?.tag_no, animal_type: a?.type };
    });
    res.json(enriched);
  });

  app.post('/api/waste-estimates', authenticate, (req, res) => {
    const db = farmStore.getData();
    const animalIdNum = Number(req.body?.animal_id);
    const customManure = req.body?.manure_kg !== undefined ? Number(req.body.manure_kg) : undefined;
    const calcDate = req.body?.calc_date ? String(req.body.calc_date) : new Date().toISOString().slice(0, 10);

    const animal = db.animals.find((a) => a.animal_id === animalIdNum);
    if (!animal) {
      res.status(404).json({ error: 'Selected animal not found.' });
      return;
    }

    const manure_kg =
      customManure && !Number.isNaN(customManure) && customManure > 0
        ? Number(customManure.toFixed(2))
        : WasteCalculator.estimateManure(animal);
    const biogas_m3 = WasteCalculator.estimateBiogas(manure_kg, animal.type);
    const fertilizer_kg = WasteCalculator.estimateFertilizer(manure_kg);

    const estimate: WasteEstimate = {
      waste_id: farmStore.nextId('waste_id'),
      animal_id: animalIdNum,
      calc_date: calcDate,
      manure_kg,
      biogas_m3,
      fertilizer_kg,
    };

    db.waste_estimates.unshift(estimate);
    farmStore.save();
    res.status(201).json({ ...estimate, tag_no: animal.tag_no, animal_type: animal.type });
  });

  // ALERTS
  app.get('/api/alerts', authenticate, (_req, res) => {
    const db = farmStore.getData();
    const enriched = db.alerts.map((al) => {
      const a = db.animals.find((x) => x.animal_id === al.animal_id);
      return { ...al, tag_no: a?.tag_no };
    });
    res.json(enriched);
  });

  app.patch('/api/alerts/:id/read', authenticate, (req, res) => {
    const id = Number(req.params.id);
    const db = farmStore.getData();
    const alert = db.alerts.find((a) => a.alert_id === id);
    if (!alert) {
      res.status(404).json({ error: 'Alert not found.' });
      return;
    }
    alert.is_read = true;
    farmStore.save();
    res.json(alert);
  });

  app.patch('/api/alerts/read-all', authenticate, (_req, res) => {
    const db = farmStore.getData();
    db.alerts.forEach((a) => {
      a.is_read = true;
    });
    farmStore.save();
    res.json({ success: true });
  });

  // USER MANAGEMENT (Class Diagram: Owner.manageUsers())
  app.get('/api/users', authenticate, requireOwner, (_req, res) => {
    const db = farmStore.getData();
    res.json(
      db.users.map((u) => ({
        user_id: u.user_id,
        name: u.name,
        email: u.email,
        role: u.role,
      }))
    );
  });

  app.post('/api/users', authenticate, requireOwner, (req, res) => {
    const { name, email, password, role } = req.body || {};
    if (!name || !email || !password || !role) {
      res.status(400).json({ error: 'Name, email, password, and role are required.' });
      return;
    }
    const validRoles: UserRole[] = ['Owner', 'Worker'];
    if (!validRoles.includes(role)) {
      res.status(400).json({ error: 'Role must be Owner or Worker.' });
      return;
    }
    const db = farmStore.getData();
    const cleanEmail = String(email).trim().toLowerCase();
    if (db.users.some((u) => u.email.toLowerCase() === cleanEmail)) {
      res.status(409).json({ error: 'A user with this email already exists.' });
      return;
    }

    const user = {
      user_id: farmStore.nextId('user_id'),
      name: String(name).trim(),
      email: cleanEmail,
      password_hash: hashPassword(String(password)),
      role: role as UserRole,
    };
    db.users.push(user);
    farmStore.save();
    res.status(201).json({
      user_id: user.user_id,
      name: user.name,
      email: user.email,
      role: user.role,
    });
  });

  app.delete('/api/users/:id', authenticate, requireOwner, (req: AuthenticatedRequest, res) => {
    const id = Number(req.params.id);
    if (id === req.user?.user_id) {
      res.status(400).json({ error: 'You cannot remove your own active Owner account.' });
      return;
    }
    const db = farmStore.getData();
    const idx = db.users.findIndex((u) => u.user_id === id);
    if (idx === -1) {
      res.status(404).json({ error: 'User not found.' });
      return;
    }
    db.users.splice(idx, 1);
    farmStore.save();
    res.json({ success: true });
  });

  // Sequence Diagram 4b: GET /api/report-data?month=11 & GET /report?month=11 (Owner only)
  app.get('/api/report-data', authenticate, requireOwner, (req, res) => {
    const now = new Date();
    const month = Math.min(12, Math.max(1, Number(req.query.month) || now.getMonth() + 1));
    const year = Number(req.query.year) || now.getFullYear();
    res.json(buildMonthlyReport(month, year));
  });

  app.get('/report', authenticate, requireOwner, (req, res) => {
    const now = new Date();
    const month = Math.min(12, Math.max(1, Number(req.query.month) || now.getMonth() + 1));
    const year = Number(req.query.year) || now.getFullYear();
    const report = buildMonthlyReport(month, year);
    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    res.send(renderPrintableHtmlReport(report));
  });

  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.resolve(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Smart Livestock Farm server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer();
