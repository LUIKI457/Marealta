// Testes da lógica pura (mapa e carro). Rodar: node test/logic.test.js
import assert from 'node:assert/strict';
import { generateMap, LANDMARKS, RESIDENT_ROUTES } from '../js/mapgen.js';
import { Vehicle } from '../js/vehicle.js';
import { CONFIG } from '../js/config.js';
import { shouldUseGuestDemo } from '../js/runtimeMode.js';
import { shadeColor } from '../js/colorUtils.js';
import { StoryQuest, STORY_GUIDE, STORY_LIGHTHOUSE, STORY_SHELL } from '../js/story.js';

const m = generateMap();
const solidAt = (x, y) => {
  const tx = Math.floor(x), ty = Math.floor(y);
  return tx < 0 || ty < 0 || tx >= m.size || ty >= m.size || m.solid[ty][tx];
};
const S = CONFIG.blockSize * 3 + 0.5;
let n = 0;
const t = (name, fn) => { fn(); n++; console.log('ok -', name); };

t('mapa tem prédios, praças (palmeiras), postes e farol', () => {
  assert.ok(m.buildings.length >= 8 && m.palms.length >= 8 && m.lamps.length >= 20 && m.lighthouse);
});
t('spawn do jogador e do carro são livres', () => {
  assert.ok(!solidAt(S, S)); assert.ok(!solidAt(S + 2, S));
});
t('água é sólida e fora do mapa é sólido', () => {
  assert.ok(solidAt(1, 1)); assert.ok(solidAt(-1, 5)); assert.ok(solidAt(100, 5));
});
t('demo convidado exige parâmetro explícito e funciona tanto local quanto no Pages', () => {
  assert.ok(shouldUseGuestDemo('?guest=1'));
  assert.ok(shouldUseGuestDemo('?from=home&guest=1'));
  assert.ok(!shouldUseGuestDemo(''));
  assert.ok(!shouldUseGuestDemo('?guest=true'));
  assert.ok(!shouldUseGuestDemo('?guest=0'));
});
t('clarear cores dos telhados mantém RGB dentro do limite aceito pelo PixiJS', () => {
  assert.equal(shadeColor(0xff6f91, 1.12), 0xff7ca2);
  for (const color of [0xff6f91, 0xffc75f, 0x845ec2, 0x00c9a7, 0xf9a826, 0x4cc9f0]) {
    const roof = shadeColor(color, 1.12);
    assert.ok(roof >= 0 && roof <= 0xffffff, `cor inválida 0x${roof.toString(16)}`);
  }
});
t('pontos de referência ficam em tiles transitáveis', () => {
  assert.equal(LANDMARKS.length, 3);
  for (const point of LANDMARKS) assert.ok(!solidAt(point.x, point.y), point.title);
});
t('Duda, concha e ponto de entrega da missão ficam em tiles transitáveis', () => {
  for (const point of [STORY_GUIDE, STORY_SHELL, STORY_LIGHTHOUSE]) assert.ok(!solidAt(point.x, point.y));
});
t('história exige falar com Duda, buscar a concha, ir ao Farol e voltar', () => {
  const quest = new StoryQuest();
  assert.equal(quest.stage, 0);
  assert.equal(quest.interact(1, 1), null);
  assert.equal(quest.interact(STORY_GUIDE.x, STORY_GUIDE.y).startsWith('Duda:'), true);
  assert.equal(quest.stage, 1);
  assert.equal(quest.update(STORY_SHELL.x, STORY_SHELL.y).startsWith('Concha'), true);
  assert.equal(quest.stage, 2);
  assert.equal(quest.update(STORY_LIGHTHOUSE.x, STORY_LIGHTHOUSE.y).startsWith('A concha'), true);
  assert.equal(quest.stage, 3);
  assert.equal(quest.interact(STORY_GUIDE.x, STORY_GUIDE.y).includes('Missão completa'), true);
  assert.equal(quest.stage, 4);
  assert.equal(quest.complete, true);
  assert.equal(quest.target, null);
});
t('nenhum prédio/poste/palmeira bloqueia o spawn nem as ruas principais', () => {
  for (let x = 6; x < 42; x++) assert.ok(!solidAt(x + 0.5, 24.5), `rua y=24 bloqueada em x=${x}`);
});
t('rotas dos moradores permanecem em vias transitáveis', () => {
  for (const [[ax, ay], [bx, by]] of RESIDENT_ROUTES) {
    for (let i = 0; i <= 100; i++) {
      const t = i / 100;
      assert.ok(!solidAt(ax + (bx - ax) * t, ay + (by - ay) * t));
    }
  }
});
t('carro acelera até a velocidade máxima', () => {
  const v = new Vehicle(S + 2, S, 0);
  for (let i = 0; i < 120; i++) v.update(1 / 60, 1, 0, solidAt);
  assert.ok(v.s > 10 && v.s <= 11, `velocidade ${v.s}`);
});
t('carro anda para frente pela rua sem bater nos primeiros 1,2 s', () => {
  const v = new Vehicle(S + 2, S, 0); let hit = false;
  for (let i = 0; i < 72; i++) hit = v.update(1 / 60, 1, 0, solidAt) || hit;
  assert.ok(!hit && v.x > S + 2 + 5, `x=${v.x}`);
});
t('carro parado não gira; em movimento gira (direita = ângulo aumenta)', () => {
  const p = new Vehicle(S, S, 0); p.update(0.1, 0, 1, solidAt); assert.equal(p.a, 0);
  const v = new Vehicle(S, S, 0); v.s = 6; v.update(0.2, 0, 1, solidAt); assert.ok(v.a > 0.2);
});
t('freio e ré: para e anda de costas (limitado)', () => {
  const v = new Vehicle(S, S, 0); v.s = 8;
  for (let i = 0; i < 60; i++) v.update(1 / 60, -1, 0, solidAt);
  assert.ok(v.s < 8);
  for (let i = 0; i < 240; i++) v.update(1 / 60, -1, 0, solidAt);
  assert.ok(v.s < 0 && v.s >= -4);
});
t('sem acelerar, o carro desacelera até parar', () => {
  const v = new Vehicle(S, S, 0); v.s = 5;
  for (let i = 0; i < 180; i++) v.update(1 / 60, 0, 0, solidAt);
  assert.equal(v.s, 0);
});
t('dirigindo a toda pela avenida, bate (farol/água) e nunca sai do mapa', () => {
  const v = new Vehicle(S + 2, S, 0); let hits = 0;
  for (let i = 0; i < 60 * 8; i++) { if (v.update(1 / 60, 1, 0, solidAt)) hits++; assert.ok(v.x < 45 && v.x > 0); }
  assert.ok(hits > 0);
});
t('carro nunca fica preso dentro de parede ao bater', () => {
  const v = new Vehicle(S + 2, S, 0);
  for (let i = 0; i < 60 * 8; i++) v.update(1 / 60, 1, 0.3, solidAt);
  assert.ok(!v.blocked(v.x, v.y, solidAt));
});
console.log(`\n${n} testes passaram`);

// Estresse: 40 trajetos aleatórios (volante e acelerador variados) sem nunca prender o carro.
{
  let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (let k = 0; k < 40; k++) {
    const v = new Vehicle(S + 2, S, 0);
    for (let i = 0; i < 600; i++) {
      if (i % 30 === 0) { var th = rnd() * 2 - 0.6, st = rnd() * 2 - 1; }
      v.update(1 / 60, th, st, solidAt);
      assert.ok(!v.blocked(v.x, v.y, solidAt), `preso no trajeto ${k}, passo ${i}`);
    }
  }
  console.log('ok - estresse: 40 trajetos aleatórios sem prender o carro');
}
