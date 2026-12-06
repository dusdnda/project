export const BASE_ORBIT_SPEED = 3.84;

export const ORBIT_EVOLUTION = {
  id: 'evolve_orbit',
  name: '광역 공전 칼날',
  desc: '칼날이 하나 더 생기고 더 넓게 돌아요.',
  canEvolve: (state) => state.orbitSpeed > BASE_ORBIT_SPEED && !state.orbitEvolved
};

export const CROSSBOW_EVOLUTION = {
  id: 'evolve_crossbow',
  name: '분열 석궁',
  desc: '화살이 첫 적에게 피해를 주면 작은 화살 두 발이\n양옆으로 퍼져요. 작은 화살의 피해는 절반이에요.',
  canEvolve: (state) => state.crossbowLevel >= 1 && state.damageMultiplier > 1 && !state.crossbowEvolved
};
