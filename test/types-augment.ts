import Koa = require('koa');
import koaNunjucks = require('..');
import type { RenderFunction } from '..';

declare module 'koa' {
  interface BaseContext {
    renderNunjucks: RenderFunction;
  }
}

const app = new Koa();

app.use(koaNunjucks({
  functionName: 'renderNunjucks',
  path: '/views',
}));

app.use(async (ctx) => {
  const customHtml: string = await ctx.renderNunjucks('home', { double: 'rainbow' });
  void customHtml;
});
