// ─────────────────────────────────────────────────────────────────────────────
// Bibi › Analysen — S3-Schreibpfad.
//
// ⚑ VERSCHOBEN (Bibi-Dokumentgenerator, 29.07.2026): Die Implementierung von
//   s3Ablegen()/s3Konfiguriert() liegt jetzt in src/server/s3.js — dem EINZIGEN
//   S3-Client der Suite. Vorher gab es hier einen zweiten Client mit identischer
//   Konfiguration (BIBI_S3_*); der Dokumentgenerator hätte einen dritten
//   gebraucht.
//
//   Diese Datei bleibt als Re-Export bestehen, damit der Aufrufer
//   src/pages/api/bibi/analysen-bilanzen.js unverändert weiterläuft. Neue
//   Aufrufer importieren direkt aus '@/server/s3'.
//
// Zieht (über src/server/s3.js) das AWS-SDK und darf NIE aus einer
// Browser-Komponente importiert werden.
// ─────────────────────────────────────────────────────────────────────────────
export { s3Ablegen, s3Konfiguriert, s3Configured, s3Put } from '@/server/s3';
