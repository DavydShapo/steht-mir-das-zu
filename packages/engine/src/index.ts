/**
 * @smdz/engine – öffentliche Schnittstelle.
 *
 * Diese Bibliothek ist reines TypeScript ohne Abhängigkeiten und ohne
 * Browser- oder Framework-APIs. Sie kann unverändert in andere Apps
 * (z. B. eine native App) kopiert werden.
 */
export * from './types.ts';
export { check, ermittleOrt, type CheckOptionen } from './check.ts';
export { FRAGEN, BASISFRAGEN, vertiefungsfragen, type Frage, type Stufe } from './questions.ts';
export { antragshilfe, formloserAntrag, lohntSichAntrag, type Antragshilfe } from './guidance.ts';
export { formatiere, text, euroFormat, leistungsTextKey, SPRACHEN, type Sprache, type MessageKey } from './messages/index.ts';
export { MATRIX, beziehung, GEGENSTUECK, type Beziehung, type Wechselwirkung, type Matrix } from './interactions.ts';
export { ALLE_REGELWERKE, regelwerkFuer, gemeindenFuerPlz, ortById } from './rules/registry.ts';
export { validateRuleSet, regelstand, type RuleSet, type OrtsEbene, type Param } from './rules/schema.ts';
export { berechneWohngeld, type WohngeldEingabe, type WohngeldRechnung } from './benefits/wohngeld.ts';
export { berechneKiz } from './benefits/kinderzuschlag.ts';
export { berechneGrundsicherung } from './benefits/grundsicherung.ts';
export { erwerbsfreibetrag } from './household.ts';
