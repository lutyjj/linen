{ linen, pnpmWorkspace }:

# ESLint, which reads the types of the built package where consumer/ imports it.
pnpmWorkspace {
  pname = "linen-lint";
  files = [
    ../../consumer
    ../../eslint.config.js
    ../../specimen
    ../../src
    ../../tsconfig.json
    ../../tsdown.config.ts
    ../../vite.config.ts
  ];
  preBuild = "cp -r ${linen.dist} dist";
  pnpmBuildScript = "lint";
  installPhase = "touch $out";
}
