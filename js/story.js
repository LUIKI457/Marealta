export const STORY_GUIDE = { x: 25.5, y: 24.5, name: 'Duda' };
export const STORY_SHELL = { x: 40.5, y: 24.5 };
// O farol ocupa o tile (43,24), que é sólido; o ponto de entrega é a rua livre ao lado.
export const STORY_LIGHTHOUSE = { x: 42.5, y: 24.5 };

const OBJECTIVES = [
  'Fale com Duda na avenida.',
  'Procure a concha luminosa na praia.',
  'Leve a concha até o Farol.',
  'Volte até Duda para contar o que aconteceu.',
  'Missão concluída! O Farol voltou a brilhar.',
];

const distance = (x, y, point) => Math.hypot(x - point.x, y - point.y);

export class StoryQuest {
  constructor() {
    this.stage = 0;
  }

  get complete() { return this.stage === 4; }
  get objective() { return OBJECTIVES[this.stage]; }
  get target() {
    if (this.stage === 0 || this.stage === 3) return STORY_GUIDE;
    if (this.stage === 1) return STORY_SHELL;
    if (this.stage === 2) return STORY_LIGHTHOUSE;
    return null;
  }

  nearGuide(x, y, radius = 1.8) {
    return distance(x, y, STORY_GUIDE) <= radius;
  }

  interact(x, y) {
    if (!this.nearGuide(x, y)) return null;
    if (this.stage === 0) {
      this.stage = 1;
      return 'Duda: O Farol apagou! Procura uma concha luminosa na praia e leva até lá.';
    }
    if (this.stage === 3) {
      this.stage = 4;
      return 'Duda: Você salvou a noite da cidade! O Farol voltou a brilhar. Missão completa!';
    }
    if (this.stage === 1) return 'Duda: A concha luminosa deve estar na areia, perto do fim da avenida.';
    if (this.stage === 2) return 'Duda: Leva a concha para a base do Farol, logo ali na ponta da rua.';
    return null;
  }

  update(x, y) {
    if (this.stage === 1 && distance(x, y, STORY_SHELL) <= 1.25) {
      this.stage = 2;
      return 'Concha luminosa encontrada! Agora leve-a até o Farol.';
    }
    if (this.stage === 2 && distance(x, y, STORY_LIGHTHOUSE) <= 1.8) {
      this.stage = 3;
      return 'A concha acendeu o Farol! Volte até Duda na avenida.';
    }
    return null;
  }
}
