import Koa from 'koa';
import koaNunjucks from '../index.js';
import type { Config, RenderFunction } from '../index.js';

interface AppState {
  user: string;
}

interface AppContext {
  traceId: string;
}

const config: Config = {
  ext: 'njk',
  path: ['/views'] as const,
};

const app = new Koa<AppState, AppContext>()
  .use(koaNunjucks(config))
  .use(async (ctx) => {
    const renderFn: RenderFunction = ctx.render;
    const html: string = await renderFn('home', { double: 'rainbow', user: ctx.state.user });

    // @ts-expect-error strict state must be preserved in NodeNext ESM
    void ctx.state.missing;
    // @ts-expect-error strict context must be preserved in NodeNext ESM
    void ctx.missing;

    void ctx.traceId;
    void html;
  });

void app;
