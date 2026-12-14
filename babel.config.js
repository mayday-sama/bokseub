module.exports = function (api) {
  api.cache(true);
  return {
    presets: [['babel-preset-expo', { jsxImportSource: 'nativewind' }], 'nativewind/babel'],
    // Drizzle migrations are .sql files: this plugin inlines them as strings at build time.
    plugins: [['inline-import', { extensions: ['.sql'] }]],
  };
};
