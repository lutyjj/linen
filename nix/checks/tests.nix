{ pnpmWorkspace }:

# Every component with Motion, with linen/still and on Preact.
pnpmWorkspace {
  pname = "linen-tests";
  files = [
    ../../src
    ../../vite.config.ts
  ];
  pnpmBuildScript = "test";
  installPhase = "touch $out";
}
