import type { ExampleFolder } from './examples';

// Every playground example but the first, loaded when they're needed (loadExamples, examples.ts),
// in the gallery's order. Each import is a whole folder (scripts/example-loader.cjs).
import lumen from '../../content/playground/lumen/example.json?example';
import atelier from '../../content/playground/atelier/example.json?example';
import ledger from '../../content/playground/ledger/example.json?example';
import tempo from '../../content/playground/tempo/example.json?example';
import flow from '../../content/playground/flow/example.json?example';
import stride from '../../content/playground/stride/example.json?example';
import mint from '../../content/playground/mint/example.json?example';
import basil from '../../content/playground/basil/example.json?example';

export const MORE: ExampleFolder[] = [lumen, atelier, ledger, tempo, flow, stride, mint, basil];
