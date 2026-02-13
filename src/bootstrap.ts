/* eslint-disable @nx/enforce-module-boundaries */
import { platformBrowserDynamic } from '@angular/platform-browser-dynamic';
import { AppModule, GetEnvironemntUrl, GetEnvironment } from './app/app.module';
import * as Sentry from "@sentry/angular";
const environmentName = GetEnvironment();
const apiGateWayUrl = 'https://qa-kps-public-api.taazaahost.com/graphql/';
const url = GetEnvironemntUrl(environmentName);

Sentry.init({
  dsn: "https://7514bebb7ca04ca493a4d4e2e46e0bc1@sentry.taazaa.cloud/38",
  environment: environmentName,
  integrations: [
    // Registers and configures the Tracing integration,
    // which automatically instruments your application to monitor its
    // performance, including custom Angular routing instrumentation
    Sentry.browserTracingIntegration(),
    // Registers the Replay integration,
    // which automatically captures Session Replays
    Sentry.replayIntegration(),
  ],
  attachStacktrace: true,
  // Set tracesSampleRate to 1.0 to capture 100%
  // of transactions for tracing.
  // We recommend adjusting this value in production
  // tracesSampleRate: 1.0,
  tracePropagationTargets: ['localhost', apiGateWayUrl, url, /^\//],
  tracesSampler: samplingContext => {
    if (samplingContext.location) {
      // These are important - take a big sample
      return 0.5;
    } else if (samplingContext.parentSampled) {
      // These are less important or happen much more frequently - only take 1%
      return 0.01;
    } else if (samplingContext.request) {
      // These aren't something worth tracking - drop all transactions like this
      return 0;
    } else {
      // Default sample rate
      return 0.1;
    }
  },

  // Capture Replay for 10% of all sessions,
  // plus for 100% of sessions with an error
  // replaysSessionSampleRate: 0.1,
  // replaysOnErrorSampleRate: 1.0,
});

platformBrowserDynamic()
  .bootstrapModule(AppModule)
  .catch((err) => console.error(err));