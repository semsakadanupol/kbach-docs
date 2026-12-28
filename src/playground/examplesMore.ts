import type { ExampleFolder } from './examples';

// Every playground example but the first, loaded when they're needed (loadExamples, examples.ts).
// Each import is a whole project (scripts/example-loader.cjs). The designs are in the gallery's
// order; the first kind of each is the one a link without a kind opens (#example=ledger).
import atelierReact from '../../content/playground/atelier/react/example.json?example';
import atelierNative from '../../content/playground/atelier/native/example.json?example';
import ledgerReact from '../../content/playground/ledger/react/example.json?example';
import ledgerHtml from '../../content/playground/ledger/html/example.json?example';
import ledgerNative from '../../content/playground/ledger/native/example.json?example';
import tempoReact from '../../content/playground/tempo/react/example.json?example';
import tempoHtml from '../../content/playground/tempo/html/example.json?example';
import tempoNative from '../../content/playground/tempo/native/example.json?example';

export const MORE: ExampleFolder[] = [
  atelierReact, atelierNative,
  ledgerReact, ledgerHtml, ledgerNative,
  tempoReact, tempoHtml, tempoNative,
];
