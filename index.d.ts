import Koa = require('koa');
import * as nunjucks from 'nunjucks';

declare namespace koaNunjucks {
  interface Config {
    /**
     * Extension that will be automatically appended to the file name in `ctx.render` calls.
     * Set to a falsy value to disable.
     * @default 'njk'
     */
    ext?: string | false | null | undefined;
    /**
     * Path (or array of paths) to the templates.
     * @default ''
     */
    path?: string | readonly string[] | undefined;
    /**
     * If true, writes the rendered output to `ctx.body` with `ctx.type = 'html'`.
     * @default true
     */
    writeResponse?: boolean | undefined;
    /**
     * The name of the function attached to `ctx` to render templates.
     * @default 'render'
     */
    functionName?: string | undefined;
    /**
     * Object of Nunjucks config options passed to `nunjucks.configure`.
     * @default {}
     */
    nunjucksConfig?: nunjucks.ConfigureOptions | undefined;
    /**
     * Function to further modify the Nunjucks environment (e.g., add filters or extensions).
     * @default null
     */
    configureEnvironment?: ((env: nunjucks.Environment) => void) | null | undefined;
  }

  type RenderFunction = (view: string, context?: object) => Promise<string>;
}

declare module 'koa' {
  interface BaseContext {
    render: koaNunjucks.RenderFunction;
  }
}

declare function koaNunjucks<
  StateT = {},
  ContextT = {},
  ResponseBodyT = unknown,
>(config?: koaNunjucks.Config): Koa.Middleware<StateT, ContextT, ResponseBodyT>;

export = koaNunjucks;
