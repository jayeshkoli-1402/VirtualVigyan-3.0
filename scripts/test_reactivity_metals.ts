import { reactivityOfMetals } from '../src/experiments/cbse-class10/reactivity-of-metals';
import { getApparatusComponent } from '../src/apparatus';
import { createExperimentReducer, createInitialState } from '../src/engine/experimentRunner';
import type { ExperimentAction, ExperimentState } from '../src/engine/experimentConfig';
import { validateDrop } from '../src/engine/validationEngine';
import { computeScore, validateCalculation } from '../src/engine/scoringEngine';

function assert(condition: boolean, message: string): void {
  if (!condition) {
    throw new Error(`ASSERTION FAILED: ${message}`);
  }
}

function performDrop(
  reducer: (state: ExperimentState, action: ExperimentAction) => ExperimentState,
  state: ExperimentState,
  itemId: string,
  zoneId: string,
  description: string
): ExperimentState {
  const blocked = validateDrop(reactivityOfMetals, state, itemId, zoneId);
  assert(
    blocked === null || blocked.allowed === true,
    `Expected valid drop for "${description}" (${itemId} -> ${zoneId}), but got blocked: ${blocked?.message}`
  );

  let next = reducer(state, {
    type: 'DROP_ITEM',
    payload: { itemId, zoneId },
  });

  if (next.activeAnimationInteractionId) {
    const activeAnimFlags = Object.entries(next.animations)
      .filter(([, isRunning]) => isRunning)
      .map(([flag]) => flag);
    next = reducer(next, {
      type: 'ANIMATION_COMPLETE',
      payload: {
        animationFlag: activeAnimFlags[0] ?? 'pour',
        interactionId: next.activeAnimationInteractionId,
      },
    });
  }

  return next;
}

function advance(
  reducer: (state: ExperimentState, action: ExperimentAction) => ExperimentState,
  state: ExperimentState
): ExperimentState {
  return reducer(state, { type: 'ADVANCE_STEP' });
}

function performRinseAll(
  reducer: (state: ExperimentState, action: ExperimentAction) => ExperimentState,
  state: ExperimentState,
  roundFlag: 'round2Rinsed' | 'round3Rinsed' | 'round4Rinsed',
  nextMetalId: string,
  expectedPreservedFlags: string[],
  context: string
): ExperimentState {
  // Refill and premature metal testing must be blocked before rinsing
  const blockedRefill = validateDrop(reactivityOfMetals, state, 'bottle-znso4', 'tube-a-mouth');
  assert(blockedRefill?.allowed === false, `${context}: Refill must be blocked before rinse`);
  const blockedMetalBeforeRinse = validateDrop(reactivityOfMetals, state, nextMetalId, 'tube-a-mouth');
  assert(blockedMetalBeforeRinse?.allowed === false, `${context}: Metal drop must be blocked before rinse`);

  // Trigger single-click rinse-all
  const rinsingState = reducer(state, {
    type: 'CLICK_ELEMENT',
    payload: { elementId: 'rinse-all-tubes' },
  });
  const runningAnimFlags = Object.entries(rinsingState.animations)
    .filter(([, isRunning]) => isRunning)
    .map(([flag]) => flag);
  assert(Boolean(rinsingState.activeAnimationInteractionId), `${context}: Rinse-all click must start animation`);
  assert(runningAnimFlags.length === 1, `${context}: Expected 1 active rinse animation flag, got ${runningAnimFlags.length}`);
  assert(rinsingState.flags[roundFlag] === false, `${context}: ${roundFlag} must remain false until animation completes`);
  assert((rinsingState.apparatusProps['tube-a']?.liquidLevel ?? 0) > 0, `${context}: Tube contents must remain until animation finishes`);

  // Refill must remain blocked while rinse animation is active
  const blockedDuringAnim = validateDrop(reactivityOfMetals, rinsingState, 'bottle-znso4', 'tube-a-mouth');
  assert(blockedDuringAnim?.allowed === false, `${context}: Refill must remain blocked during rinse animation`);

  // Complete rinse animation
  const animFlag = runningAnimFlags[0];
  const interactionId = rinsingState.activeAnimationInteractionId!;
  const afterRinse = reducer(rinsingState, {
    type: 'ANIMATION_COMPLETE',
    payload: { animationFlag: animFlag, interactionId },
  });

  assert(afterRinse.flags[roundFlag] === true, `${context}: ${roundFlag} must become true after animation completion`);
  assert(afterRinse.animations[animFlag] === false, `${context}: Rinse animation flag must clear after completion`);
  for (const k of ['a', 'b', 'c', 'd']) {
    const tubeId = `tube-${k}`;
    assert(afterRinse.apparatusProps[tubeId]?.liquidLevel === 0, `${context}: Rinse must empty ${tubeId} liquidLevel`);
    assert(afterRinse.apparatusProps[tubeId]?.liquidColor === 'transparent', `${context}: Rinse must reset ${tubeId} liquidColor`);
    assert(afterRinse.apparatusProps[tubeId]?.immersedMetal === null, `${context}: Rinse must remove ${tubeId} immersedMetal`);
    assert(afterRinse.apparatusProps[tubeId]?.depositMetal === null, `${context}: Rinse must remove ${tubeId} depositMetal`);
    assert((afterRinse.vesselMixtures?.[tubeId]?.volumeMl ?? 0) === 0, `${context}: Rinse must zero ${tubeId} volumeMl`);
  }

  // Historical observations must remain intact
  for (const obsFlag of expectedPreservedFlags) {
    assert(afterRinse.flags[obsFlag] === true, `${context}: Historical flag "${obsFlag}" must remain preserved after rinse`);
  }

  // Duplicate rinse click must be ignored/guarded without starting another animation
  const afterDupRinse = reducer(afterRinse, {
    type: 'CLICK_ELEMENT',
    payload: { elementId: 'rinse-all-tubes' },
  });
  assert(!afterDupRinse.activeAnimationInteractionId, `${context}: Duplicate rinse click must not trigger another animation`);

  // Premature metal drop on empty rinsed tube must remain blocked
  const blockedMetalAfterRinse = validateDrop(reactivityOfMetals, afterRinse, nextMetalId, 'tube-a-mouth');
  assert(blockedMetalAfterRinse?.allowed === false, `${context}: Testing metal before fresh solution refill must be blocked`);

  return afterRinse;
}

function assertTubeVisuals(
  state: ExperimentState,
  tubeId: string,
  expected: {
    immersedMetal: 'al' | 'zn' | 'fe' | 'cu' | null;
    depositMetal: 'zn' | 'fe' | 'cu' | null;
    colorContains: string;
    expectedMixtureSpecies: string;
    context: string;
  }
): void {
  const props = state.apparatusProps[tubeId] ?? {};
  assert(
    props.immersedMetal === expected.immersedMetal,
    `[${expected.context}] Expected ${tubeId}.immersedMetal=${expected.immersedMetal}, got ${props.immersedMetal}`
  );
  assert(
    props.depositMetal === expected.depositMetal,
    `[${expected.context}] Expected ${tubeId}.depositMetal=${expected.depositMetal}, got ${props.depositMetal}`
  );
  const liqColor = String(props.liquidColor ?? '');
  assert(
    liqColor.includes(expected.colorContains),
    `[${expected.context}] Expected ${tubeId}.liquidColor to contain "${expected.colorContains}", got "${liqColor}"`
  );
  const mix = state.vesselMixtures?.[tubeId];
  assert(Boolean(mix), `[${expected.context}] Expected vesselMixtures[${tubeId}] to exist`);
  assert(
    (mix?.effervescenceRate ?? 0) === 0,
    `[${expected.context}] Must have 0 bubbles/effervescenceRate, got ${mix?.effervescenceRate}`
  );
  assert(
    (mix?.moles[expected.expectedMixtureSpecies] ?? 0) > 1e-6,
    `[${expected.context}] Expected ${expected.expectedMixtureSpecies} in vesselMixtures[${tubeId}]`
  );
}

function run(): void {
  console.log('=== Verifying reactivity-of-metals Phase 2 (Apparatus, Visuals, Engine, 16 Combos) ===');

  // 1. Metadata, Publishing Flags, Dedicated Metal/Sandpaper/WashBottle Components
  assert(reactivityOfMetals.id === 'reactivity-of-metals', 'ID must remain reactivity-of-metals');
  assert(reactivityOfMetals.underDevelopment === false, 'underDevelopment must be false for published experiment');
  assert(reactivityOfMetals.adminOnly === false, 'adminOnly must be false for published experiment');
  assert(reactivityOfMetals.steps.length === 8, `Expected 8 steps, got ${reactivityOfMetals.steps.length}`);

  const testTubes = reactivityOfMetals.apparatus.filter((a) => a.component === 'TestTube');
  assert(testTubes.length === 4, `Must use exactly 4 TestTube items (A–D), found ${testTubes.length}`);
  for (const tube of testTubes) {
    assert(
      tube.initialProps?.width === 50 && tube.initialProps?.height === 158,
      `Expected enlarged TestTube ${tube.id} (50x158), got ${tube.initialProps?.width}x${tube.initialProps?.height}`
    );
  }

  const prepDish = reactivityOfMetals.apparatus.find((a) => a.id === 'prep-dish');
  assert(
    prepDish?.initialProps?.width === 184 && prepDish?.initialProps?.height === 68,
    `Expected enlarged prep-dish (184x68), got ${prepDish?.initialProps?.width}x${prepDish?.initialProps?.height}`
  );

  const standBg = reactivityOfMetals.bench.backgroundElements?.find((b) => b.component === 'TestTubeStand');
  assert(
    standBg?.position?.x === 64 &&
      standBg?.position?.y === 56 &&
      standBg?.scale === 1.25 &&
      standBg?.props?.width === 256 &&
      standBg?.props?.height === 160,
    'Expected centered & enlarged 4-slot TestTubeStand background element'
  );
  const expectedSlotXs: Record<string, number> = {
    'stand-slot-1': 51.5,
    'stand-slot-2': 59.8,
    'stand-slot-3': 68.2,
    'stand-slot-4': 76.5,
  };
  for (const [slotId, expectedX] of Object.entries(expectedSlotXs)) {
    const zone = reactivityOfMetals.dropZones.find((z) => z.id === slotId);
    assert(zone?.position?.x === expectedX, `Expected dropZone ${slotId} x=${expectedX}, got ${zone?.position?.x}`);
  }

  for (const metalId of ['reagent-al', 'reagent-zn', 'reagent-fe', 'reagent-cu']) {
    const app = reactivityOfMetals.apparatus.find((a) => a.id === metalId);
    assert(app?.component === 'MetalStrip', `Expected ${metalId} to use dedicated MetalStrip component`);
  }
  assert(getApparatusComponent('MetalStrip') !== undefined, 'MetalStrip must be registered in APPARATUS_REGISTRY');
  assert(getApparatusComponent('Sandpaper') !== undefined, 'Sandpaper must be registered in APPARATUS_REGISTRY');
  assert(getApparatusComponent('WashBottle') !== undefined, 'WashBottle must remain registered in shared APPARATUS_REGISTRY');
  assert(
    reactivityOfMetals.apparatus.find((a) => a.id === 'sandpaper')?.component === 'Sandpaper',
    'sandpaper must use dedicated Sandpaper component'
  );
  assert(
    reactivityOfMetals.apparatus.find((a) => a.id === 'wash-bottle') === undefined,
    'wash-bottle must be hidden from reactivity-of-metals toolbox (replaced by Rinse All button)'
  );

  // 2. Observation Matrix (4×4 = 16 combinations) verification
  const matrix = reactivityOfMetals.calculation.observationMatrix ?? [];
  assert(matrix.length === 16, `Expected 16 observationMatrix entries (4×4), got ${matrix.length}`);
  assert(matrix.filter((r) => r.classification.startsWith('Displacement')).length === 6, 'Expected 6 displacements');
  assert(matrix.filter((r) => r.classification.includes('Same-Metal Control')).length === 4, 'Expected 4 same-metal controls');
  assert(
    matrix.filter((r) => r.classification.startsWith('No Displacement') && !r.classification.includes('Same-Metal Control')).length === 6,
    'Expected 6 different-metal non-displacements'
  );

  // 3. Simulation & Visual/Engine State Verification Across All 16 Pairs
  const reducer = createExperimentReducer(reactivityOfMetals);
  let state = createInitialState(reactivityOfMetals);
  assert(state.apparatusProps['reagent-al']?.oxidized === true, 'Al strip must initially be oxidized');

  // Step 1: Prepare 4 tubes (A: ZnSO4, B: FeSO4, C: CuSO4, D: Al2(SO4)3)
  state = performDrop(reducer, state, 'prep-dish', 'prep-tray-zone', 'Place Metal Prep Dish');
  state = performDrop(reducer, state, 'tube-a', 'stand-slot-1', 'Mount Tube A');
  state = performDrop(reducer, state, 'tube-b', 'stand-slot-2', 'Mount Tube B');
  state = performDrop(reducer, state, 'tube-c', 'stand-slot-3', 'Mount Tube C');
  state = performDrop(reducer, state, 'tube-d', 'stand-slot-4', 'Mount Tube D');

  state = performDrop(reducer, state, 'bottle-znso4', 'tube-a-mouth', 'Fill Tube A with ZnSO4');
  state = performDrop(reducer, state, 'bottle-feso4', 'tube-b-mouth', 'Fill Tube B with FeSO4');
  state = performDrop(reducer, state, 'bottle-cuso4', 'tube-c-mouth', 'Fill Tube C with CuSO4');
  state = performDrop(reducer, state, 'bottle-also4', 'tube-d-mouth', 'Fill Tube D with Al2(SO4)3');

  state = advance(reducer, state);
  assert(state.currentStepId === 'clean-metals', 'Step 2 should be clean-metals');

  // Step 2: Inspect strips & test deferred Sandpaper animation
  assert(validateDrop(reactivityOfMetals, state, 'sandpaper', 'prep-surface-mouth')?.allowed === false, 'Sandpaper before inspecting strips must be blocked');
  state = performDrop(reducer, state, 'reagent-al', 'prep-surface-mouth', 'Inspect Al strip');
  state = performDrop(reducer, state, 'reagent-zn', 'prep-surface-mouth', 'Inspect Zn strip');
  state = performDrop(reducer, state, 'reagent-fe', 'prep-surface-mouth', 'Inspect Fe strip');
  state = performDrop(reducer, state, 'reagent-cu', 'prep-surface-mouth', 'Inspect Cu strip');

  // Verify deferred sandpaper animation does NOT set alCleaned before ANIMATION_COMPLETE
  state = reducer(state, { type: 'DROP_ITEM', payload: { itemId: 'sandpaper', zoneId: 'prep-surface-mouth' } });
  assert(state.flags.alCleaned === false, 'alCleaned must stay false until sanding animation completes');
  assert(state.animations.isCleaningMetals === true, 'isCleaningMetals animation must be active');
  state = reducer(state, {
    type: 'ANIMATION_COMPLETE',
    payload: { animationFlag: 'isCleaningMetals', interactionId: 'act-clean-metals-sandpaper' },
  });
  assert(state.flags.alCleaned === true, 'alCleaned must become true after animation completion');
  assert(state.apparatusProps['reagent-al']?.oxidized === false, 'Al oxidized state must clear after sanding');

  state = advance(reducer, state);
  assert(state.currentStepId === 'test-aluminium', 'Step 3 should be test-aluminium');

  // Step 3: Aluminium in A, B, C, D
  state = performDrop(reducer, state, 'reagent-al', 'tube-a-mouth', 'Al + ZnSO4');
  assertTubeVisuals(state, 'tube-a', {
    immersedMetal: 'al', depositMetal: 'zn', colorContains: '226, 232, 240', expectedMixtureSpecies: 'al2so43', context: 'Al+ZnSO4',
  });
  state = performDrop(reducer, state, 'reagent-al', 'tube-b-mouth', 'Al + FeSO4');
  assertTubeVisuals(state, 'tube-b', {
    immersedMetal: 'al', depositMetal: 'fe', colorContains: '226, 232, 240', expectedMixtureSpecies: 'al2so43', context: 'Al+FeSO4',
  });
  state = performDrop(reducer, state, 'reagent-al', 'tube-c-mouth', 'Al + CuSO4');
  assertTubeVisuals(state, 'tube-c', {
    immersedMetal: 'al', depositMetal: 'cu', colorContains: '226, 232, 240', expectedMixtureSpecies: 'al2so43', context: 'Al+CuSO4',
  });
  state = performDrop(reducer, state, 'reagent-al', 'tube-d-mouth', 'Al + Al2(SO4)3');
  assertTubeVisuals(state, 'tube-d', {
    immersedMetal: 'al', depositMetal: null, colorContains: '226, 232, 240', expectedMixtureSpecies: 'al2so43', context: 'Al+Al2(SO4)3',
  });

  state = advance(reducer, state);
  assert(state.currentStepId === 'test-zinc', 'Step 4 should be test-zinc');

  // Single-click Rinse All before Zinc round
  state = performRinseAll(
    reducer,
    state,
    'round2Rinsed',
    'reagent-zn',
    ['alInZnSO4', 'alInFeSO4', 'alInCuSO4', 'alInAlSO4'],
    'Round 2 Rinse-All'
  );

  state = performDrop(reducer, state, 'bottle-znso4', 'tube-a-mouth', 'Refill ZnSO4 (R2)');
  state = performDrop(reducer, state, 'bottle-feso4', 'tube-b-mouth', 'Refill FeSO4 (R2)');
  state = performDrop(reducer, state, 'bottle-cuso4', 'tube-c-mouth', 'Refill CuSO4 (R2)');
  state = performDrop(reducer, state, 'bottle-also4', 'tube-d-mouth', 'Refill Al2(SO4)3 (R2)');

  // Step 4: Zinc in A, B, C, D
  state = performDrop(reducer, state, 'reagent-zn', 'tube-a-mouth', 'Zn + ZnSO4');
  assertTubeVisuals(state, 'tube-a', {
    immersedMetal: 'zn', depositMetal: null, colorContains: '226, 232, 240', expectedMixtureSpecies: 'znso4', context: 'Zn+ZnSO4',
  });
  state = performDrop(reducer, state, 'reagent-zn', 'tube-b-mouth', 'Zn + FeSO4');
  assertTubeVisuals(state, 'tube-b', {
    immersedMetal: 'zn', depositMetal: 'fe', colorContains: '226, 232, 240', expectedMixtureSpecies: 'znso4', context: 'Zn+FeSO4',
  });
  state = performDrop(reducer, state, 'reagent-zn', 'tube-c-mouth', 'Zn + CuSO4');
  assertTubeVisuals(state, 'tube-c', {
    immersedMetal: 'zn', depositMetal: 'cu', colorContains: '226, 232, 240', expectedMixtureSpecies: 'znso4', context: 'Zn+CuSO4',
  });
  state = performDrop(reducer, state, 'reagent-zn', 'tube-d-mouth', 'Zn + Al2(SO4)3');
  assertTubeVisuals(state, 'tube-d', {
    immersedMetal: 'zn', depositMetal: null, colorContains: '226, 232, 240', expectedMixtureSpecies: 'al2so43', context: 'Zn+Al2(SO4)3',
  });

  state = advance(reducer, state);
  assert(state.currentStepId === 'test-iron', 'Step 5 should be test-iron');

  // Step 5: Rinse All, refill, test Iron in A, B, C, D
  state = performRinseAll(
    reducer,
    state,
    'round3Rinsed',
    'reagent-fe',
    ['alInZnSO4', 'alInFeSO4', 'alInCuSO4', 'alInAlSO4', 'znInZnSO4', 'znInFeSO4', 'znInCuSO4', 'znInAlSO4'],
    'Round 3 Rinse-All'
  );
  state = performDrop(reducer, state, 'bottle-znso4', 'tube-a-mouth', 'Refill ZnSO4 (R3)');
  state = performDrop(reducer, state, 'bottle-feso4', 'tube-b-mouth', 'Refill FeSO4 (R3)');
  state = performDrop(reducer, state, 'bottle-cuso4', 'tube-c-mouth', 'Refill CuSO4 (R3)');
  state = performDrop(reducer, state, 'bottle-also4', 'tube-d-mouth', 'Refill Al2(SO4)3 (R3)');

  state = performDrop(reducer, state, 'reagent-fe', 'tube-a-mouth', 'Fe + ZnSO4');
  assertTubeVisuals(state, 'tube-a', {
    immersedMetal: 'fe', depositMetal: null, colorContains: '226, 232, 240', expectedMixtureSpecies: 'znso4', context: 'Fe+ZnSO4',
  });
  state = performDrop(reducer, state, 'reagent-fe', 'tube-b-mouth', 'Fe + FeSO4');
  assertTubeVisuals(state, 'tube-b', {
    immersedMetal: 'fe', depositMetal: null, colorContains: '134, 239, 172', expectedMixtureSpecies: 'feso4', context: 'Fe+FeSO4',
  });
  state = performDrop(reducer, state, 'reagent-fe', 'tube-c-mouth', 'Fe + CuSO4');
  assertTubeVisuals(state, 'tube-c', {
    immersedMetal: 'fe', depositMetal: 'cu', colorContains: '134, 239, 172', expectedMixtureSpecies: 'feso4', context: 'Fe+CuSO4',
  });
  state = performDrop(reducer, state, 'reagent-fe', 'tube-d-mouth', 'Fe + Al2(SO4)3');
  assertTubeVisuals(state, 'tube-d', {
    immersedMetal: 'fe', depositMetal: null, colorContains: '226, 232, 240', expectedMixtureSpecies: 'al2so43', context: 'Fe+Al2(SO4)3',
  });

  state = advance(reducer, state);
  assert(state.currentStepId === 'test-copper', 'Step 6 should be test-copper');

  // Step 6: Rinse All, refill, test Copper in A, B, C, D
  state = performRinseAll(
    reducer,
    state,
    'round4Rinsed',
    'reagent-cu',
    [
      'alInZnSO4', 'alInFeSO4', 'alInCuSO4', 'alInAlSO4',
      'znInZnSO4', 'znInFeSO4', 'znInCuSO4', 'znInAlSO4',
      'feInZnSO4', 'feInFeSO4', 'feInCuSO4', 'feInAlSO4',
    ],
    'Round 4 Rinse-All'
  );
  state = performDrop(reducer, state, 'bottle-znso4', 'tube-a-mouth', 'Refill ZnSO4 (R4)');
  state = performDrop(reducer, state, 'bottle-feso4', 'tube-b-mouth', 'Refill FeSO4 (R4)');
  state = performDrop(reducer, state, 'bottle-cuso4', 'tube-c-mouth', 'Refill CuSO4 (R4)');
  state = performDrop(reducer, state, 'bottle-also4', 'tube-d-mouth', 'Refill Al2(SO4)3 (R4)');

  state = performDrop(reducer, state, 'reagent-cu', 'tube-a-mouth', 'Cu + ZnSO4');
  assertTubeVisuals(state, 'tube-a', {
    immersedMetal: 'cu', depositMetal: null, colorContains: '226, 232, 240', expectedMixtureSpecies: 'znso4', context: 'Cu+ZnSO4',
  });
  state = performDrop(reducer, state, 'reagent-cu', 'tube-b-mouth', 'Cu + FeSO4');
  assertTubeVisuals(state, 'tube-b', {
    immersedMetal: 'cu', depositMetal: null, colorContains: '134, 239, 172', expectedMixtureSpecies: 'feso4', context: 'Cu+FeSO4',
  });
  state = performDrop(reducer, state, 'reagent-cu', 'tube-c-mouth', 'Cu + CuSO4');
  assertTubeVisuals(state, 'tube-c', {
    immersedMetal: 'cu', depositMetal: null, colorContains: '37, 99, 235', expectedMixtureSpecies: 'cuso4', context: 'Cu+CuSO4',
  });
  state = performDrop(reducer, state, 'reagent-cu', 'tube-d-mouth', 'Cu + Al2(SO4)3');
  assertTubeVisuals(state, 'tube-d', {
    immersedMetal: 'cu', depositMetal: null, colorContains: '226, 232, 240', expectedMixtureSpecies: 'al2so43', context: 'Cu+Al2(SO4)3',
  });

  // Assessment + Score
  state = advance(reducer, state);
  assert(state.currentStepId === 'calculation', 'Step 7 should be calculation');

  const answers: Record<string, number> = {};
  for (const field of reactivityOfMetals.calculation.fields) {
    answers[field.id] = field.expectedValue ?? 0;
  }
  for (const q of reactivityOfMetals.viva?.questions ?? []) {
    answers[`viva_${q.id}`] = q.correctIndex;
  }
  state = reducer(state, { type: 'SUBMIT_CALCULATION', payload: { answers } });
  const calcValidation = validateCalculation(reactivityOfMetals, state, answers);
  for (const res of calcValidation) {
    assert(res.correct === true, `Calculation field "${res.fieldId}" should validate true`);
  }

  state = advance(reducer, state);
  assert(state.currentStepId === 'results', 'Step 8 should be results');
  const scoreResult = computeScore(reactivityOfMetals, state);
  assert(scoreResult.totalScore === 100, `Expected 100/100 score, got ${scoreResult.totalScore}`);
  assert(scoreResult.breakdown.length === 4, `Expected 4 rubric categories, got ${scoreResult.breakdown.length}`);
  const maxByCat = scoreResult.breakdown.map((c) => c.maxPoints);
  assert(
    maxByCat[0] === 20 && maxByCat[1] === 40 && maxByCat[2] === 25 && maxByCat[3] === 15,
    `Expected rubric weights [20, 40, 25, 15], got [${maxByCat.join(', ')}]`
  );
  assert(state.mistakes.length === 0, `Expected 0 mistakes, got ${state.mistakes.length}`);

  // Verify partial marks & category breakdown calculation
  const partialAnswers: Record<string, number> = { ...answers };
  const firstCalcField = reactivityOfMetals.calculation.fields[0];
  partialAnswers[firstCalcField.id] = (firstCalcField.expectedValue ?? 0) === 0 ? 1 : 0;
  const firstViva = reactivityOfMetals.viva?.questions?.[0];
  if (firstViva) {
    partialAnswers[`viva_${firstViva.id}`] = firstViva.correctIndex === 0 ? 1 : 0;
  }
  const partialState = reducer(
    {
      ...state,
      completedActions: state.completedActions.filter((id) => id !== 'rinse-all-r4'),
    },
    { type: 'SUBMIT_CALCULATION', payload: { answers: partialAnswers } }
  );
  const partialScore = computeScore(reactivityOfMetals, partialState);
  assert(partialScore.breakdown[0].points === 20, `Partial cat 1 should be 20, got ${partialScore.breakdown[0].points}`);
  assert(partialScore.breakdown[1].points === 36, `Partial cat 2 (missing rinse-all-r4) should be 36, got ${partialScore.breakdown[1].points}`);
  assert(partialScore.breakdown[2].points < 25, `Partial cat 3 should be < 25, got ${partialScore.breakdown[2].points}`);
  assert(partialScore.breakdown[3].points < 15, `Partial cat 4 should be < 15, got ${partialScore.breakdown[3].points}`);
  assert(partialScore.totalScore < 100 && partialScore.totalScore > 50, `Partial score out of expected range: ${partialScore.totalScore}`);

  // Verify RESET cleanly restores initial state
  const resetState = reducer(state, { type: 'RESET' });
  assert(resetState.currentStepId === 'prepare-tubes', 'RESET must return to Step 1');
  assert(resetState.flags.alCleaned === false, 'RESET must clear alCleaned');
  assert(resetState.apparatusProps['reagent-al']?.oxidized === true, 'RESET must restore Al oxidized prop');
  assert(Object.keys(resetState.placedApparatus).length === 0, 'RESET must clear placed apparatus');

  console.log('ALL CHECKS PASSED (Enlarged layout, single-click Rinse All, animations, 16/16 combos, partial & full scoring, RESET)!');
}

run();
