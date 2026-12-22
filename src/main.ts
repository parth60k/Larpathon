import Phaser from 'phaser';
import { createGameConfig } from './game/config';
import './styles/main.css';
import { DialoguePanelUI } from './ui/DialoguePanel';
import { HUDUI } from './ui/HUD';
import { InteractionPromptUI } from './ui/InteractionPrompt';
import { LanguageSelectorUI } from './ui/LanguageSelector';

function bootstrap(): void {
  const gameContainer = document.getElementById('game-container');
  const uiRoot = document.getElementById('ui-root');

  if (!gameContainer || !uiRoot) {
    throw new Error('Required DOM containers (#game-container, #ui-root) are missing.');
  }

  // Mount DOM overlays
  new LanguageSelectorUI(uiRoot);
  new HUDUI(uiRoot);
  new InteractionPromptUI(uiRoot);
  new DialoguePanelUI(uiRoot);

  // Boot Phaser 3
  new Phaser.Game(createGameConfig(gameContainer));
}

bootstrap();
