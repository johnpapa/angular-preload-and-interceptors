import { TestBed } from '@angular/core/testing';
import { Route } from '@angular/router';
import { of } from 'rxjs';
import {
  NetworkAwarePreloadStrategy,
  OnDemandPreloadService,
  OnDemandPreloadStrategy,
  OptInPreloadStrategy,
  preloadChoice,
} from '.';

describe('preload strategies', () => {
  const heroes: Route = { path: 'heroes' };
  const load = vi.fn(() => of('loaded'));

  beforeEach(() => {
    load.mockClear();
    vi.spyOn(console, 'log').mockImplementation(() => {});
  });

  it('come from the address, with no preloading as the default', () => {
    expect(preloadChoice('?preload=opt-in').strategy).toBe(OptInPreloadStrategy);
    expect(preloadChoice('').key).toBe('none');
    expect(preloadChoice('?preload=nonsense').key).toBe('none');
  });

  describe('OptInPreloadStrategy', () => {
    it('loads only routes with data.preload', () => {
      const strategy = TestBed.inject(OptInPreloadStrategy);

      strategy.preload(heroes, load).subscribe();
      strategy.preload({ ...heroes, data: { preload: false } }, load).subscribe();
      expect(load).not.toHaveBeenCalled();

      strategy.preload({ ...heroes, data: { preload: true } }, load).subscribe();
      expect(load).toHaveBeenCalledTimes(1);
    });
  });

  describe('NetworkAwarePreloadStrategy', () => {
    const connect = (connection: unknown) =>
      Object.defineProperty(navigator, 'connection', { value: connection, configurable: true });

    afterEach(() => connect(undefined));

    it.each([
      ['4g', { effectiveType: '4g' }, 1],
      ['3g', { effectiveType: '3g' }, 0],
      ['2g', { effectiveType: '2g' }, 0],
      ['slow-2g', { effectiveType: 'slow-2g' }, 0],
      ['data saver on', { effectiveType: '4g', saveData: true }, 0],
      ['a browser that does not report its connection', undefined, 1],
    ])('%s', (_name, connection, loads) => {
      connect(connection);
      TestBed.inject(NetworkAwarePreloadStrategy).preload(heroes, load).subscribe();
      expect(load).toHaveBeenCalledTimes(loads);
    });
  });

  describe('OnDemandPreloadStrategy', () => {
    it('waits until its own route, or every route, is asked for', () => {
      const service = TestBed.inject(OnDemandPreloadService);
      TestBed.inject(OnDemandPreloadStrategy).preload(heroes, load).subscribe();
      expect(load).not.toHaveBeenCalled();

      service.startPreload('villains');
      expect(load).not.toHaveBeenCalled();

      service.startPreload('heroes');
      expect(load).toHaveBeenCalledTimes(1);

      service.startPreload('*');
      expect(load).toHaveBeenCalledTimes(2);
    });
  });
});
