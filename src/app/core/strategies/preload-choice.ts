import { Type } from '@angular/core';
import { NoPreloading, PreloadAllModules, PreloadingStrategy } from '@angular/router';
import { NetworkAwarePreloadStrategy } from './network-aware-preload-strategy';
import { OnDemandPreloadStrategy } from './on-demand-preload-strategy';
import { OptInPreloadStrategy } from './opt-in-preload-strategy';

export interface PreloadChoice {
  key: string;
  label: string;
  hint: string;
  strategy: Type<PreloadingStrategy>;
}

export const preloadChoices: PreloadChoice[] = [
  {
    key: 'none',
    label: 'No preloading',
    hint: 'A bundle loads when you open its page.',
    strategy: NoPreloading,
  },
  {
    key: 'all',
    label: 'Preload all',
    hint: 'Every bundle loads right after the first page.',
    strategy: PreloadAllModules,
  },
  {
    key: 'opt-in',
    label: 'Opt in',
    hint: 'Only Heroes preloads, because its route has data.preload.',
    strategy: OptInPreloadStrategy,
  },
  {
    key: 'on-demand',
    label: 'On demand',
    hint: 'Point at a menu item to load its bundle, or select Preload All.',
    strategy: OnDemandPreloadStrategy,
  },
  {
    key: 'network',
    label: 'Network aware',
    hint: 'Every bundle preloads, unless the browser reports a slow connection or data saver.',
    strategy: NetworkAwarePreloadStrategy,
  },
];

/** Reads the strategy from the address, such as ?preload=on-demand. */
export function preloadChoice(search = location.search): PreloadChoice {
  const key = new URLSearchParams(search).get('preload');
  return preloadChoices.find((choice) => choice.key === key) ?? preloadChoices[0];
}
