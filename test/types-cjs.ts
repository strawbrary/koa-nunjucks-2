import Koa = require('koa');
import koaNunjucks = require('..');

// Default config and all valid option shapes
const app = new Koa();

app.use(koaNunjucks());

const fullConfig: koaNunjucks.Config = {
  ext: 'html',
  path: '/views',
  writeResponse: false,
  functionName: 'render',
  nunjucksConfig: {
    trimBlocks: true,
    autoescape: false,
  },
  configureEnvironment: (env) => {
    env.addFilter('shorten', (str: string, count?: number) => str.slice(0, count || 5));
  },
};
app.use(koaNunjucks(fullConfig));

const readonlyPaths = ['/views', '/views/other'] as const;
app.use(koaNunjucks({
  ext: false,
  path: readonlyPaths,
  configureEnvironment: null,
}));

app.use(koaNunjucks({
  ext: null,
}));

// Interface without index signature should be accepted as template context
interface PageContext {
  park: string;
}

app.use(async (ctx) => {
  const html1: string = await ctx.render('home');
  const pageData: PageContext = { park: 'Local' };
  const html2: string = await ctx.render('context', pageData);

  // @ts-expect-error render resolves to string, not number
  const badReturn: number = await ctx.render('home');

  void html1;
  void html2;
  void badReturn;
});

// Strict StateT and ContextT must be preserved across chained .use() and stored middleware
interface AppState {
  userId: string;
}

interface AppContext {
  requestId: string;
}

const chainedApp = new Koa<AppState, AppContext>()
  .use(koaNunjucks({ path: '/views' }))
  .use(async (ctx) => {
    const rendered: string = await ctx.render('home', { userId: ctx.state.userId });
    const reqId: string = ctx.requestId;

    // @ts-expect-error strict state must not degrade to any
    void ctx.state.doesNotExist;
    // @ts-expect-error strict context must not degrade to any
    void ctx.doesNotExist;
    // @ts-expect-error custom functionName is not augmented by default
    void ctx.renderNunjucks;

    void rendered;
    void reqId;
  });
void chainedApp;

const storedMiddleware = koaNunjucks({ path: '/views' });
const storedApp = new Koa<AppState, AppContext>()
  .use(storedMiddleware)
  .use(async (ctx) => {
    const rendered: string = await ctx.render('home');

    // @ts-expect-error strict state must not degrade to any with stored middleware
    void ctx.state.doesNotExist;
    // @ts-expect-error strict context must not degrade to any with stored middleware
    void ctx.doesNotExist;

    void rendered;
  });
void storedApp;

// Assignability to explicit Middleware signatures
const defaultMw: Koa.Middleware = koaNunjucks();
const typedMw: Koa.Middleware<AppState, AppContext> = koaNunjucks();
const typedBodyMw: Koa.Middleware<AppState, AppContext, string> = koaNunjucks();
const explicitMw = koaNunjucks<AppState, AppContext>();
void defaultMw;
void typedMw;
void typedBodyMw;
void explicitMw;

// Negative config and call checks
// @ts-expect-error ext cannot be boolean true
koaNunjucks({ ext: true });

// @ts-expect-error ext cannot be a number
koaNunjucks({ ext: 123 });

// @ts-expect-error unknown config property
koaNunjucks({ writeResp: true });

// @ts-expect-error path must be string or readonly string[]
koaNunjucks({ path: 42 });

app.use(async (ctx) => {
  // @ts-expect-error view must be a string
  await ctx.render(123);

  // @ts-expect-error context must be an object
  await ctx.render('home', 'invalid');
});
