{ lib, pkgs }:

# What the flake offers for one system. A file in packages/ is a package of the
# flake and a file in checks/ is one of its checks; each names what it needs, from
# nixpkgs or from this scope, as an argument.
let
  load =
    callPackage: directory: lib.packagesFromDirectoryRecursive { inherit callPackage directory; };

  scope = lib.makeScope pkgs.newScope (
    self:
    load self.callPackage ./packages
    // {
      nodejs = pkgs.nodejs_26;
      # The store of installed packages changes its format between major versions,
      # and with it the hash in pnpm-workspace.nix.
      pnpm = pkgs.pnpm_12;

      # What every derivation that runs a script of package.json shares.
      pnpmWorkspace = self.callPackage ./pnpm-workspace.nix { };

      formatter = self.callPackage ./formatter.nix { };
    }
  );

  packages = load scope.callPackage ./packages;
in
{
  inherit (scope) formatter;
  packages = packages // {
    default = scope.linen;
  };
  checks =
    packages
    // load scope.callPackage ./checks
    // {
      formatting = scope.formatter.check ../.;
    };
  devShells.default = scope.callPackage ./devshell.nix { };
}
