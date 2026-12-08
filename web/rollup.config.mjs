import resolve from "@rollup/plugin-node-resolve";
import commonjs from "@rollup/plugin-commonjs";
import replace from "@rollup/plugin-replace";

export default {
  input: "dist-ts/main.js",
  output: {
    file: "public/app.js",
    format: "iife",
    sourcemap: true,
  },
  plugins: [
    replace({
      preventAssignment: true,
      "process.env.NODE_ENV": JSON.stringify("production"),
    }),
    resolve({ browser: true, extensions: [".js", ".jsx"] }),
    commonjs(),
  ],
};
