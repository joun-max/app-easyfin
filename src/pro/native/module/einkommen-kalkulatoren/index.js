// ─────────────────────────────────────────────────────────────────────────────
// Sammelexport des Pro-Paritätsbereichs „Einkommen & Kalkulatoren".
// Der Orchestrator kann entweder den gebündelten Bereich (EinkommenBereich)
// oder die Einzelbausteine einhängen.
// ─────────────────────────────────────────────────────────────────────────────
export { default as EinkommenBereich } from './EinkommenBereich';
export { default as NettoKalkulatorWidget } from './NettoKalkulatorWidget';
export { default as NettoKalkulatorDialog } from './NettoKalkulatorDialog';
export { default as SelbstaendigenNettoBlock } from './SelbstaendigenNettoBlock';
export { default as BeschaeftigungHinweis } from './BeschaeftigungHinweis';
export { default as KindergeldBlock } from './KindergeldBlock';
export { default as ElterngeldBlock } from './ElterngeldBlock';
export { default as NebenbeschaeftigungenBlock } from './NebenbeschaeftigungenBlock';
export { default as RenteneintrittBlock } from './RenteneintrittBlock';
export { default as EinkommenUebersicht } from './EinkommenUebersicht';
export { default as SchemaFormular } from './SchemaFormular';

export * from './einkommenRechnen';
export * from './selbststaendigenNetto';
export * from './nebenbeschTypen';
export * from './beschaeftigungWissen';
export { sammleHaushaltsEinkommen } from './haushaltsEinkommen';
