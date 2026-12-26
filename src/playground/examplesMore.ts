import type { ExampleFolder } from './examples';

// Every playground example but the first, loaded when they're needed (loadExamples, examples.ts).
// Each import is a whole project (scripts/example-loader.cjs). The designs are in the gallery's
// order; the first kind of each is the one a link without a kind opens (#example=ledger).
import auroraReact from '../../content/playground/aurora/react/example.json?example';
import auroraNative from '../../content/playground/aurora/native/example.json?example';
import lumenHtml from '../../content/playground/lumen/html/example.json?example';
import lumenReact from '../../content/playground/lumen/react/example.json?example';
import lumenNative from '../../content/playground/lumen/native/example.json?example';
import atelierHtml from '../../content/playground/atelier/html/example.json?example';
import atelierReact from '../../content/playground/atelier/react/example.json?example';
import atelierNative from '../../content/playground/atelier/native/example.json?example';
import ledgerReact from '../../content/playground/ledger/react/example.json?example';
import ledgerHtml from '../../content/playground/ledger/html/example.json?example';
import ledgerNative from '../../content/playground/ledger/native/example.json?example';
import tempoReact from '../../content/playground/tempo/react/example.json?example';
import tempoHtml from '../../content/playground/tempo/html/example.json?example';
import tempoNative from '../../content/playground/tempo/native/example.json?example';
import flowReact from '../../content/playground/flow/react/example.json?example';
import flowHtml from '../../content/playground/flow/html/example.json?example';
import flowNative from '../../content/playground/flow/native/example.json?example';
import strideNative from '../../content/playground/stride/native/example.json?example';
import strideHtml from '../../content/playground/stride/html/example.json?example';
import strideReact from '../../content/playground/stride/react/example.json?example';
import mintNative from '../../content/playground/mint/native/example.json?example';
import mintHtml from '../../content/playground/mint/html/example.json?example';
import mintReact from '../../content/playground/mint/react/example.json?example';
import basilNative from '../../content/playground/basil/native/example.json?example';
import basilHtml from '../../content/playground/basil/html/example.json?example';
import basilReact from '../../content/playground/basil/react/example.json?example';

export const MORE: ExampleFolder[] = [
  auroraReact, auroraNative, lumenHtml,
  lumenReact, lumenNative, atelierHtml,
  atelierReact, atelierNative, ledgerReact,
  ledgerHtml, ledgerNative, tempoReact,
  tempoHtml, tempoNative, flowReact,
  flowHtml, flowNative, strideNative,
  strideHtml, strideReact, mintNative,
  mintHtml, mintReact, basilNative,
  basilHtml, basilReact,
];
