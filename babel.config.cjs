// Babel is used ONLY by Jest (via babel-jest) to turn JSX and `import` syntax into code Node can run.
// Vite does not read this file: @vitejs/plugin-react has its own settings for the real app.
// It is a .cjs file because package.json has "type": "module".
module.exports = {
  presets: [
    ["@babel/preset-env", { targets: { node: "current" } }],
    ["@babel/preset-react", { runtime: "automatic" }],
  ],
};
