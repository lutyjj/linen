{
  lib,
  stdenvNoCC,
  fetchPnpmDeps,
  pnpmBuildHook,
  pnpmConfigHook,
  pnpm,
  nodejs,
}:

# A derivation that runs one of package.json's scripts, `pnpmBuildScript`, with
# the locked packages installed: `files` are the sources it reads besides the
# manifests, and the rest goes to mkDerivation.
let
  fs = lib.fileset;
  inherit (lib.importJSON ../package.json) version;
  source =
    files:
    fs.toSource {
      root = ../.;
      fileset = fs.unions (
        [
          # Tailwind reads no class from what git ignores, such as an earlier
          # build's output.
          ../.gitignore
          ../package.json
          ../pnpm-lock.yaml
        ]
        ++ files
      );
    };

  # Fetched once into a fixed output. After changing pnpm-lock.yaml, set
  # `hash = lib.fakeHash;`, run `nix build`, and copy the hash Nix reports.
  pnpmDeps = fetchPnpmDeps {
    pname = "linen";
    inherit version pnpm;
    src = source [ ];
    fetcherVersion = 5;
    hash = "sha256-tHwU2M9ctUd33rCuqJ7i3YeRWPNy+WeosQzZHNioQ/Q=";
  };
in
{ files, ... }@args:
stdenvNoCC.mkDerivation (
  removeAttrs args [ "files" ]
  // {
    inherit version pnpmDeps;
    # No spinners: the terminal of a Nix build is zero columns wide.
    env = {
      CI = "1";
    }
    // args.env or { };
    src = source files;
    nativeBuildInputs = [
      nodejs
      pnpm
      pnpmConfigHook
      pnpmBuildHook
    ];
  }
)
