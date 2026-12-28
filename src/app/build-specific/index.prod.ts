import { HttpBackend } from '@angular/common/http';
import { Provider } from '@angular/core';
import { DemoBackend } from './demo-backend';

export const externalModules = [];

/**
 * The production build has no API, so sample data in the browser answers instead.
 * HttpBackend is the last step, so every request still goes through the interceptors.
 */
export const externalProviders: Provider[] = [{ provide: HttpBackend, useClass: DemoBackend }];
