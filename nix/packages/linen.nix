{ lib, pnpmWorkspace }:

# The tarball a release attaches, checked as packed by publint and attw. Its
# `dist` output is what the tarball holds, for the checks that read linen as an
# app does.
let
  fs = lib.fileset;
in
pnpmWorkspace {
  pname = "linen";
  files = [
    ../../LICENSE
    ../../README.md
    (fs.difference (fs.fileFilter (file: !lib.hasInfix ".test." file.name) ../../src) ../../src/test)
    ../../tsconfig.json
    ../../tsdown.config.ts
  ];
  outputs = [
    "out"
    "dist"
  ];

  # tsdown writes package.json's exports, and an app that uses a checkout as a
  # workspace package reads the committed ones, so the two must agree.
  preBuild = ''
    cp package.json "$TMPDIR/package.json"
  '';
  pnpmBuildScript = "build";
  postBuild = ''
    if ! diff -u "$TMPDIR/package.json" package.json; then
      echo "package.json is not what tsdown writes: run pnpm run build and commit it" >&2
      exit 1
    fi
  '';

  installPhase = ''
    runHook preInstall
    mkdir -p $out
    pnpm pack --pack-destination $out
    cp -r dist $dist
    runHook postInstall
  '';

  # The built module loads in Node, as a test runner or a server render loads it.
  doInstallCheck = true;
  installCheckPhase = ''
    runHook preInstallCheck
    node --input-type=module -e 'await import("./dist/index.js")'
    runHook postInstallCheck
  '';
}
