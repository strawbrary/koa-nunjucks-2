/*!
 * koa-nunjucks-2
 * Copyright (c) 2017 strawbrary
 * MIT Licensed
 */
const merge = require('lodash.merge');
const nunjucks = require('nunjucks');
const path = require('path');
const { promisify } = require('util');

/**
 * @returns {!Object}
 */
const createDefaultSettings = () => ({
  ext: 'njk',                 // Extension that will be automatically appended to the file name in this.render calls. Set to a falsy value to disable.
  path: '',                   // Path to the templates.
  writeResponse: true,        // If true, writes the rendered output to response.body.
  functionName: 'render',     // The name of the function that will be called to render the template
  nunjucksConfig: {},         // Object of Nunjucks config options.
  configureEnvironment: null, // Function to further modify the Nunjucks environment
});

/**
 * @param {!Object=} config
 */
module.exports = (config = {}) => {
  const defaultSettings = createDefaultSettings();

  // Sanity check for unknown config options
  const unknownConfigKeys = Object.keys(config)
    .filter(key => !Object.hasOwn(defaultSettings, key));
  if (unknownConfigKeys.length > 0) {
    throw new Error(`Unknown config option: ${unknownConfigKeys.join(', ')}`);
  }

  for (const [key, value] of Object.entries(defaultSettings)) {
    if (config[key] === undefined) {
      config[key] = value;
    }
  }

  if (Array.isArray(config.path)) {
    config.path = config.path.map(item => path.resolve(process.cwd(), item));
  } else {
    config.path = path.resolve(process.cwd(), config.path);
  }

  if (config.ext) {
    config.ext = `.${config.ext.replace(/^\./, '')}`;
  } else {
    config.ext = '';
  }

  const env = nunjucks.configure(config.path, config.nunjucksConfig);
  env.renderAsync = promisify(env.render);

  if (typeof config.configureEnvironment === 'function') {
    config.configureEnvironment(env);
  }

  return async (ctx, next) => {
    if (ctx[config.functionName]) {
      throw new Error(`ctx.${config.functionName} is already defined`);
    }

    /**
     * @param {string} view
     * @param {!Object=} context
     * @returns {Promise<string>}
     */
    ctx[config.functionName] = async (view, context) => {
      const mergedContext = merge({}, ctx.state, context);

      view += config.ext;

      const html = await env.renderAsync(view, mergedContext);

      if (config.writeResponse) {
        ctx.type = 'html';
        ctx.body = html;
      }

      return html;
    };

    await next();
  };
};
