import { HttpClient, provideHttpClient, withInterceptorsFromDi } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { httpInterceptorProviders } from '.';
import { BusyPayload, BusyService } from '../busy.service';
import { SessionService } from '../session.service';

describe('http interceptors', () => {
  let http: HttpClient;
  let backend: HttpTestingController;
  let session: SessionService;
  let groups: string[];
  const navigate = vi.fn();

  beforeEach(() => {
    groups = [];
    navigate.mockClear();
    vi.spyOn(console, 'groupCollapsed').mockImplementation((label) => {
      groups.push(label);
    });
    for (const method of ['log', 'table', 'error'] as const) {
      vi.spyOn(console, method).mockImplementation(() => {});
    }
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(withInterceptorsFromDi()),
        provideHttpClientTesting(),
        httpInterceptorProviders,
        { provide: Router, useValue: { navigate } },
      ],
    });
    http = TestBed.inject(HttpClient);
    backend = TestBed.inject(HttpTestingController);
    session = TestBed.inject(SessionService);
  });

  afterEach(() => backend.verify());

  it('run in order on the way out, and in reverse on the way back', () => {
    http.get('api/heroes').subscribe();
    backend.expectOne('api/heroes').flush({ data: [] });

    const steps = [
      /⬇.*Log Http Request/,
      /⬇.*Read-Only/,
      /⬇.*SSL/,
      /⬇.*Auth/,
      /⬇.*CSRF/,
      /⬇.*Headers/,
      /⬇.*Busy Spinner/,
      /⬆.*Transform Response/,
      /⬆.*Log Http Response/,
      /⬆.*Busy Spinner/,
    ];
    expect(groups).toHaveLength(steps.length);
    steps.forEach((step, i) => expect(groups[i]).toMatch(step));
  });

  it('add the auth and CSRF headers and switch to https', () => {
    session.accessToken = 'my-token';
    http.get('http://example.com/heroes').subscribe();

    const { request } = backend.expectOne('https://example.com/heroes');
    expect(request.headers.get('Authorization')).toBe('Bearer my-token');
    expect(request.headers.get('x-csrf-token')).toBeTruthy();
    expect(request.withCredentials).toBe(true);
  });

  it('unwrap { data } and leave other responses alone', () => {
    const results: unknown[] = [];
    http.get('api/heroes').subscribe((body) => results.push(body));
    backend.expectOne('api/heroes').flush({ data: [{ id: 1 }] });
    http.get('api/heroes/1').subscribe((body) => results.push(body));
    backend.expectOne('api/heroes/1').flush({ id: 1 });

    expect(results).toEqual([[{ id: 1 }], { id: 1 }]);
  });

  it('stay busy until every request is done', () => {
    let state: BusyPayload;
    TestBed.inject(BusyService).busyState$.subscribe((payload) => (state = payload));

    http.get('api/heroes').subscribe();
    http.get('api/villains').subscribe();
    expect(state.isBusy).toBe(true);
    backend.expectOne('api/heroes').flush([]);
    expect(state.isBusy).toBe(true);
    backend.expectOne('api/villains').flush([]);
    expect(state.isBusy).toBe(false);
  });

  it('block requests outside the allow list in read-only mode', () => {
    session.readOnly = true;
    const error = vi.fn();
    http.get('api/villains').subscribe({ error });
    backend.expectNone('api/villains');
    expect(error.mock.calls[0][0].message).toContain('when read-only');

    http.get('api/heroes').subscribe();
    backend.expectOne('api/heroes').flush([]);
  });

  it.each([
    ['authfailed', undefined],
    ['signin', { 'WWW-Authenticate': 'Bearer error="the token is expired"' }],
  ])('go to %s on a 401', (page, headers) => {
    const error = vi.fn();
    http.get('api/heroes').subscribe({ error });
    backend.expectOne('api/heroes').flush(null, { status: 401, statusText: 'No', headers });

    expect(navigate).toHaveBeenCalledWith([page]);
    expect(error).not.toHaveBeenCalled();
  });

  it('pass other errors on', () => {
    const error = vi.fn();
    http.get('api/heroes').subscribe({ error });
    backend.expectOne('api/heroes').flush(null, { status: 500, statusText: 'Broken' });

    expect(error.mock.calls[0][0].status).toBe(500);
    expect(navigate).not.toHaveBeenCalled();
  });
});
