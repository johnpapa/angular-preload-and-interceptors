import {
  HttpBackend,
  HttpErrorResponse,
  HttpEvent,
  HttpRequest,
  HttpResponse,
} from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable, defer, of, throwError, timer } from 'rxjs';
import { mergeMap } from 'rxjs/operators';
import * as db from '../../../db.json';

const TOKEN = 'demo-token';
const DELAY = 600;

interface Item {
  id: string | number;
}

/**
 * Answers like the local API (json-server-auth), but from memory.
 * Edits last until the page reloads.
 */
@Injectable()
export class DemoBackend implements HttpBackend {
  private lists: Record<string, Item[]> = {
    movies: [...db.movies],
    heroes: [...db.heroes],
    villains: [...db.villains],
  };

  handle(req: HttpRequest<any>): Observable<HttpEvent<any>> {
    return timer(DELAY).pipe(mergeMap(() => defer(() => this.answer(req))));
  }

  private answer(req: HttpRequest<any>): Observable<HttpEvent<any>> {
    const [, name, id] = req.url.split('/');
    if (name === 'signin') {
      return req.body.email === 'john@contoso.com' && req.body.password === '1234'
        ? this.ok(req, { accessToken: TOKEN })
        : this.fail(req, 400, 'Incorrect email or password');
    }

    const list = this.lists[name];
    if (!list) {
      return this.fail(req, 404, 'Not Found');
    }
    // Anyone can read movies. Everything else needs a signed in user.
    const isPublic = name === 'movies' && req.method === 'GET';
    if (!isPublic && req.headers.get('Authorization') !== `Bearer ${TOKEN}`) {
      return this.fail(req, 401, 'Unauthorized');
    }

    if (req.method === 'POST') {
      const item = { ...req.body, id: req.body.id ?? crypto.randomUUID() };
      this.lists[name] = [...list, item];
      return this.ok(req, item, 201);
    }
    if (!id) {
      return this.ok(req, { data: list });
    }

    const item = list.find((x) => `${x.id}` === decodeURIComponent(id));
    if (!item) {
      return this.fail(req, 404, 'Not Found');
    }
    switch (req.method) {
      case 'PUT': {
        const updated = { ...req.body, id: item.id };
        this.lists[name] = list.map((x) => (x === item ? updated : x));
        return this.ok(req, updated);
      }
      case 'DELETE':
        this.lists[name] = list.filter((x) => x !== item);
        return this.ok(req, {});
      default:
        return this.ok(req, item);
    }
  }

  private ok(req: HttpRequest<any>, body: unknown, status = 200) {
    return of(new HttpResponse({ url: req.url, status, body }));
  }

  private fail(req: HttpRequest<any>, status: number, statusText: string) {
    return throwError(
      () => new HttpErrorResponse({ url: req.url, status, statusText, error: statusText }),
    );
  }
}
