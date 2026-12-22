import Phaser from 'phaser';
import { createGameConfig } from './game/config';
import './styles/main.css';
import { ActionCinematicUI } from './ui/ActionCinematic';
import { ActivityPanelUI } from './ui/ActivityPanel';
import { DeadlinePanicUI } from './ui/DeadlinePanicModal';
import { DialoguePanelUI } from './ui/DialoguePanel';
import { DisasterModalUI } from './ui/DisasterModal';
import { EventModalUI } from './ui/EventModal';
import { HUDUI } from './ui/HUD';
import { InteractionPromptUI } from './ui/InteractionPrompt';
import { LanguageSelectorUI } from './ui/LanguageSelector';
import { locationTransition } from './ui/LocationTransition';
import { PhoneUI } from './ui/PhoneUI';
import { StoryIntroUI } from './ui/StoryIntro';

function bootstrap(): void {
  const gameContainer = document.getElementById('game-container');
  const uiRoot = document.getElementById('ui-root');

  if (!gameContainer || !uiRoot) {
    throw new Error('Required DOM containers (#game-container, #ui-root) are missing.');
  }

  // Mount DOM overlays
  new LanguageSelectorUI(uiRoot);
  new StoryIntroUI(uiRoot);
  new HUDUI(uiRoot);
  new InteractionPromptUI(uiRoot);
  new DialoguePanelUI(uiRoot);
  new ActivityPanelUI(uiRoot);
  new EventModalUI(uiRoot);
  new DisasterModalUI(uiRoot);
  new DeadlinePanicUI(uiRoot);
  new PhoneUI(uiRoot);
  new ActionCinematicUI(uiRoot);
  locationTransition.mount(uiRoot);

  // Boot Phaser 3
  new Phaser.Game(createGameConfig(gameContainer));
}

bootstrap();
