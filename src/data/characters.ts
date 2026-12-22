import type { CharacterId } from './locales/types';

export interface CharacterDefinition {
  id: CharacterId;
  textureKey: string;
  accentColor: string;
  shirtHex: number;
  accentHex: number;
  spawnX: number;
  spawnY: number;
}

export const CHARACTERS: Record<CharacterId, CharacterDefinition> = {
  player: {
    id: 'player',
    textureKey: 'char_player',
    accentColor: '#2a7b88',
    shirtHex: 0x2e8695,
    accentHex: 0xf4c95d,
    spawnX: 640,
    spawnY: 470
  },
  gamer: {
    id: 'gamer',
    textureKey: 'char_gamer',
    accentColor: '#7c52b8',
    shirtHex: 0x7c52b8,
    accentHex: 0x4de1c1,
    spawnX: 290,
    spawnY: 365
  },
  loverboy: {
    id: 'loverboy',
    textureKey: 'char_loverboy',
    accentColor: '#d95d5d',
    shirtHex: 0xd95d5d,
    accentHex: 0xffe0b2,
    spawnX: 985,
    spawnY: 310
  },
  vibeManager: {
    id: 'vibeManager',
    textureKey: 'char_vibe',
    accentColor: '#d98c2b',
    shirtHex: 0xe09132,
    accentHex: 0xfff3d1,
    spawnX: 830,
    spawnY: 605
  }
};
