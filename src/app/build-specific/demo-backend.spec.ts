import { HttpBackend, HttpRequest, HttpResponse } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';
import { DemoBackend } from './demo-backend';

describe('DemoBackend', () => {
  let backend: HttpBackend;
  let token: string;

  const send = async (method: string, url: string, body: unknown = null, auth = token) => {
    let req = new HttpRequest<any>(method, url, body);
    req = req.clone({ setHeaders: { Authorization: `Bearer ${auth}` } });
    return (await firstValueFrom(backend.handle(req))) as HttpResponse<any>;
  };
  const names = async () => (await send('GET', 'api/heroes/')).body.data.map((x) => x.name);

  beforeEach(async () => {
    backend = new DemoBackend();
    const login = { email: 'john@contoso.com', password: '1234' };
    token = (await send('POST', 'api/signin/', login)).body.accessToken;
  });

  it('turns away a wrong password', () =>
    expect(
      send('POST', 'api/signin/', { email: 'john@contoso.com', password: 'no' }),
    ).rejects.toMatchObject({ status: 400 }));

  it('lets anyone read movies, and only signed in users read or change the rest', async () => {
    expect((await send('GET', 'api/movies/', null, 'bad')).body.data).toHaveLength(2);
    await expect(send('GET', 'api/heroes/', null, 'bad')).rejects.toMatchObject({ status: 401 });
    await expect(send('POST', 'api/movies/', {}, 'bad')).rejects.toMatchObject({ status: 401 });
  });

  it('adds, updates and deletes', async () => {
    const { body } = await send('POST', 'api/heroes/', { name: 'Zed' });
    expect(await names()).toContain('Zed');
    await send('PUT', `api/heroes/${body.id}`, { ...body, name: 'Zoe' });
    expect(await names()).toContain('Zoe');
    await send('DELETE', `api/heroes/${body.id}`);
    expect(await names()).not.toContain('Zoe');
    await expect(send('DELETE', `api/heroes/${body.id}`)).rejects.toMatchObject({ status: 404 });
  });
});
