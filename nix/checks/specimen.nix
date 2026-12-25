{ pnpmWorkspace }:

# The specimen with Motion, with linen/still and on Preact, which compiles every
# component through Tailwind and Vite as an app does. Tailwind drops a class it
# does not know without an error, so a misspelt one shows only on the drawn page.
pnpmWorkspace {
  pname = "linen-specimen";
  files = [
    ../../specimen
    ../../src
    ../../vite.config.ts
  ];
  pnpmBuildScript = "specimen:build";
  installPhase = "touch $out";
}
