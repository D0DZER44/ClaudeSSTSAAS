/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { OperationalState } from './types.ts';
import { generateOperationalReport as calcReport } from './calculations.ts';

export const generateOperationalReport = (state: OperationalState) => {
  return calcReport(state);
};
