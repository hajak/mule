import { GameMode, MODE_CONFIG, GameModeConfig } from '../config/GameModes';
import { PLAYER_COLORS } from '../config/C64Palette';
import { SpeciesDef } from '../config/Species';
import { Player } from './Player';
import { MapGrid } from './MapGrid';
import { resetEventDeck } from './EventDeck';
import { Store } from './Store';

export interface PlayerSetup {
  species: SpeciesDef;
  isHuman: boolean;
}

export class MuleGameState {
  mode: GameMode;
  config: GameModeConfig;
  round: number = 1;
  players: Player[] = [];
  map: MapGrid;
  store: Store;
  turnOrder: number[] = [];

  constructor(mode: GameMode, setups: PlayerSetup[]) {
    this.mode = mode;
    this.config = MODE_CONFIG[mode];
    this.map = new MapGrid();
    this.store = new Store();
    resetEventDeck();

    for (let i = 0; i < setups.length; i++) {
      const setup = setups[i];
      const startMoney = this.config.startingMoney ?? setup.species.startingMoney;
      this.players.push(new Player(i, setup.species, PLAYER_COLORS[i], setup.isHuman, startMoney));
    }

    this.turnOrder = this.players.map((_, i) => i);
  }

  get maxRounds(): number {
    return this.config.rounds;
  }

  get isLastRound(): boolean {
    return this.round >= this.maxRounds;
  }

  get playerCount(): number {
    return this.players.length;
  }

  private calcNetWorth(player: Player): number {
    const prices = this.store.getCurrentPrices();
    const plots = this.map.getPlayerPlots(player.id);
    const equipped = plots.map(p => ({ equipment: p.muleEquipment }));
    return player.getNetWorth(plots.length, prices, equipped);
  }

  updateTurnOrder(): void {
    this.turnOrder = [...this.players]
      .sort((a, b) => this.calcNetWorth(a) - this.calcNetWorth(b))
      .map(p => p.id);
  }

  getPlayerRankings(): { player: Player; netWorth: number; rank: number }[] {
    const ranked = this.players
      .map(p => ({
        player: p,
        netWorth: this.calcNetWorth(p),
        rank: 0,
      }))
      .sort((a, b) => b.netWorth - a.netWorth);
    ranked.forEach((r, i) => r.rank = i + 1);
    return ranked;
  }

  getWorstPlayer(): Player {
    const rankings = this.getPlayerRankings();
    return rankings[rankings.length - 1].player;
  }

  getBestPlayer(): Player {
    return this.getPlayerRankings()[0].player;
  }
}
