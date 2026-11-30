import { safeKey } from '../common/own';
import { Injectable, OnModuleInit, Logger } from '@nestjs/common';
import * as fs from 'fs';
import * as path from 'path';
import { DEFAULT_TOPUP, TopupSettings } from './topup.types';

export interface WalletRecord {
  id: string;
  user_id: string;
  balance: number;
  currency: string;
  created_at: string;
  updated_at: string;
}

export interface TransactionRecord {
  id: string;
  wallet_id: string;
  amount: number;
  note: string | null;
  created_by: string;
  created_at: string;
  /** Solde du wallet juste APRÈS cette opération (absent des transactions créées avant la v1.3.0). */
  balance_after?: number;
}

interface StoreData {
  wallets: Record<string, WalletRecord>;
  transactions: TransactionRecord[];
  topup: TopupSettings;
}

/**
 * Service de persistance JSON — zéro dépendance native.
 * Écriture atomique via fichier temporaire.
 */
@Injectable()
export class StoreService implements OnModuleInit {
  private readonly logger = new Logger(StoreService.name);
  private readonly dbPath: string;
  private data: StoreData = { wallets: {}, transactions: [], topup: JSON.parse(JSON.stringify(DEFAULT_TOPUP)) };
  private readOnly = false;

  constructor() {
    // Racine de l'addon = deux niveaux au-dessus de api/
    // dist/wallet/ → dist/ → api/ → wallet/ → wallet-data.json
    const defaultDb = path.resolve(__dirname, '..', '..', '..', 'wallet-data.json');
    this.dbPath = path.resolve(process.env.DB_PATH ?? defaultDb);
  }

  onModuleInit() {
    try {
      if (fs.existsSync(this.dbPath)) {
        const parsed = JSON.parse(fs.readFileSync(this.dbPath, 'utf8'));
        this.data = {
          wallets: parsed?.wallets && typeof parsed.wallets === 'object' ? parsed.wallets : {},
          transactions: Array.isArray(parsed?.transactions) ? parsed.transactions : [],
          topup: { ...JSON.parse(JSON.stringify(DEFAULT_TOPUP)), ...(parsed?.topup && typeof parsed.topup === 'object' ? parsed.topup : {}) },
        };
        this.logger.log(`Données chargées depuis ${this.dbPath}`);
      } else {
        this.persist();
        this.logger.log(`Nouveau fichier créé : ${this.dbPath}`);
      }
    } catch (err) {
      // Fichier illisible : ne JAMAIS repartir à vide puis l'écraser à la prochaine écriture (perte des soldes).
      // On le met de côté pour une récupération manuelle et on démarre avec une base vide à côté.
      const aside = `${this.dbPath}.corrupt-${Date.now()}`;
      try {
        fs.renameSync(this.dbPath, aside);
        this.logger.error(`${this.dbPath} illisible — conservé sous ${aside} ; démarrage avec des données vides.`);
      } catch {
        this.logger.error(`${this.dbPath} illisible et impossible à mettre de côté — écritures désactivées pour ne rien écraser.`);
        this.readOnly = true;
      }
    }
  }

  // ─── Getters ─────────────────────────────────────────────────────────────────

  get wallets(): Record<string, WalletRecord> {
    return this.data.wallets;
  }

  get transactions(): TransactionRecord[] {
    return this.data.transactions;
  }

  get topup(): TopupSettings {
    return this.data.topup;
  }

  setTopup(t: TopupSettings): void {
    this.data.topup = t;
    this.persist();
  }

  // ─── Mutations ────────────────────────────────────────────────────────────────

  setWallet(record: WalletRecord): void {
    this.data.wallets[safeKey(record.user_id)] = record;
    this.persist();
  }

  addTransaction(tx: TransactionRecord): void {
    this.data.transactions.push(tx);
    // Garde uniquement les 10 000 dernières transactions en mémoire
    if (this.data.transactions.length > 10_000) {
      this.data.transactions = this.data.transactions.slice(-10_000);
    }
    this.persist();
  }

  /** Supprime des transactions par id (individuel ou bulk) — n'affecte jamais le solde, ne touche que l'historique. Renvoie le nombre supprimé. */
  removeTransactions(ids: string[]): number {
    const idSet = new Set(ids);
    const before = this.data.transactions.length;
    this.data.transactions = this.data.transactions.filter((tx) => !idSet.has(tx.id));
    const removed = before - this.data.transactions.length;
    if (removed > 0) this.persist();
    return removed;
  }

  /** Vide tout l'historique d'un wallet (n'affecte jamais le solde). Renvoie le nombre supprimé. */
  clearTransactionsForWallet(walletId: string): number {
    const before = this.data.transactions.length;
    this.data.transactions = this.data.transactions.filter((tx) => tx.wallet_id !== walletId);
    const removed = before - this.data.transactions.length;
    if (removed > 0) this.persist();
    return removed;
  }

  /** Restaure toutes les données depuis un backup. */
  restoreData(snapshot: { wallets: Record<string, WalletRecord>; transactions: TransactionRecord[]; topup?: TopupSettings }): void {
    this.data.wallets      = snapshot.wallets;
    this.data.transactions = snapshot.transactions;
    if (snapshot.topup) this.data.topup = { ...JSON.parse(JSON.stringify(DEFAULT_TOPUP)), ...snapshot.topup };
    this.persist();
  }

  // ─── Persistance ─────────────────────────────────────────────────────────────

  private persist(): void {
    if (this.readOnly) return;
    const tmp = this.dbPath + '.tmp';
    try {
      fs.writeFileSync(tmp, JSON.stringify(this.data, null, 2), 'utf8');
      fs.renameSync(tmp, this.dbPath);
    } catch (err) {
      this.logger.error('Erreur de persistance :', err);
    }
  }
}
