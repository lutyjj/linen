{ pnpmWorkspace }:

pnpmWorkspace {
  pname = "linen-types";
  files = [
    ../../specimen
    ../../src
    ../../tsconfig.json
    ../../tsdown.config.ts
    ../../vite.config.ts
  ];
  pnpmBuildScript = "typecheck";
  installPhase = "touch $out";
}
