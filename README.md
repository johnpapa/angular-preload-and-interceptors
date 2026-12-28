# Tour of Heroes - Angular Preload and Http Interceptors Demo

This project was created to help represent a fundamental app written with Angular that demonstrates preload strategies, guards, and http interceptors. The heroes and villains theme is used throughout the app.

by [John Papa](http://twitter.com/john_papa)

## Try it live

**[Open the demo](https://johnpapa.github.io/angular-preload-and-interceptors/)**

- Pick a preload strategy in the menu and watch the list of loaded bundles change.
- Open the browser console to watch each request go through the interceptors.
- Select **Sign in** to see Heroes and Villains. The form is filled in for you.

The live demo uses sample data in the browser, so your edits last until you reload the page.

## Getting Started

1. Clone this repository

   ```bash
   git clone https://github.com/johnpapa/angular-preload-and-interceptors.git tour
   cd tour
   ```

1. Install the npm packages. You need Node.js 22.22.3 or later in version 22, 24.15 or later in version 24, or version 26 and up.

   ```bash
   npm install
   ```

1. Run the app and its API

   ```bash
   npm run full-stack
   ```

   The app opens at <http://localhost:7626>. The sign in page is filled in for you.

1. Run the tests

   ```bash
   npm test
   ```

## What's in the App

Here is a list of the features in this app:

- [x] Start from the official quick-start and CLI
- [x] Client side routing
  - [x] Three main routes Heroes, Villains, About
  - [x] Handles an erroneous route, leading to a PageNotFound component
  - [x] Active route is highlighted in the nav menu
  - [x] Routing should use html5 mode, not hash routes
  - [x] Routing guards
  - [x] Preload strategies
- [x] API
  - [x] JSON server as a backend
  - [x] App served on one port which can access API on another port proxy or CORS)
  - [x] HTTP - Uses most common client http libraries for each framework
  - [x] HTTP interceptors
  - [x] API routes are restricted to those who sign in except `movies`
  - [x] API route `movies` is readonly to all (no sign in required)
- [x] Auth
  - [x] Sign in and sign out with json-server-auth
- [x] Styling
  - [x] Bulma
  - [x] SASS
  - [x] Font Awesome
  - [x] Same exact css in every app
- [x] Editing - Heroes and Villains will be editable (add, update, delete)
- [x] State/Store - Uses a store for state management
- [x] Web development server handles fallback routing
- [x] Generic components
  - [x] Modal
  - [x] Button Tool
  - [x] Card
  - [x] Header bar
  - [x] List header
  - [x] Nav bar
- [x] Props in and emit events out
- [x] Environment variable for the API location

### Production build

`npm run build` makes a version that needs no API. `DemoBackend` answers from sample data after each request has gone through the interceptors. GitHub Actions publishes it to GitHub Pages on every change to `main`.

### Why JSON Server?

The app uses a JSON server for a backend by default. This allows you to run the code without needing any database engines or cloud accounts. It also supports authorized routes, which this app takes advantage of. Enjoy!

Your edits are saved in `db.json`. Run `git checkout db.json` to undo them.

### Interceptors

Sequence is super important with interceptors. The flow in sequence for requests, and then in the opposite order for responses.

```typescript
export const httpInterceptorProviders = [
  /**
   *  Log Http:
   *    This logs all HTTP traffic.
   *    Should be first-ish so it can log the Http call happening in and out (last).
   */
  { provide: HTTP_INTERCEPTORS, useClass: LogHttpInterceptor, multi: true },
  /**
   * ReadOnly:
   *    Do this before we add headers, get busy, or make the call.
   */
  { provide: HTTP_INTERCEPTORS, useClass: ReadOnlyInterceptor, multi: true },
  /**
   * SSL, Auth, CSRF:
   *    Now that it has passed the readonly test, we want to stuff headers and proceed.
   */
  { provide: HTTP_INTERCEPTORS, useClass: EnsureSSLInterceptor, multi: true },
  { provide: HTTP_INTERCEPTORS, useClass: AuthInterceptor, multi: true },
  { provide: HTTP_INTERCEPTORS, useClass: CSRFInterceptor, multi: true },
  /**
   *  Log headers:
   *    Must come after the headers are stuffed.
   */
  { provide: HTTP_INTERCEPTORS, useClass: LogHeadersInterceptor, multi: true },
  /**
   *  Busy:
   *    Should be first so it can turn on first, and off last.
   */
  { provide: HTTP_INTERCEPTORS, useClass: BusyInterceptor, multi: true },
  /**
   * Transform Response:
   *    this could happen anywhere in this particular stream,
   *    as long as it happens after the first Http log.
   *    Why? Because the interceptors are FIFO
   */
  { provide: HTTP_INTERCEPTORS, useClass: TransformResponseInterceptor, multi: true },
];
```

## Problems or Suggestions

[Open an issue here](https://github.com/johnpapa/angular-preload-and-interceptors/issues)

## Resources

- [VS Code](https://code.visualstudio.com/?WT.mc_id=javascript-0000-jopapa)
- [Azure Free Trial](https://azure.microsoft.com/free/?WT.mc_id=javascript-0000-jopapa)
- [VS Code Extension for Node on Azure](https://marketplace.visualstudio.com/items?itemName=ms-vscode.vscode-node-azure-pack&WT.mc_id=javascript-0000-jopapa)
- [VS Code Extension Marketplace](https://marketplace.visualstudio.com/vscode?WT.mc_id=javascript-0000-jopapa)
- [VS Code - macOS keys](https://code.visualstudio.com/shortcuts/keyboard-shortcuts-macos.pdf?WT.mc_id=javascript-0000-jopapa)
- [VS Code - Windows keys](https://code.visualstudio.com/shortcuts/keyboard-shortcuts-windows.pdf?WT.mc_id=javascript-0000-jopapa)
- [Debugging Angular in VS Code](https://code.visualstudio.com/docs/nodejs/angular-tutorial?WT.mc_id=javascript-0000-jopapa)
