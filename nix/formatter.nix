{
  treefmt,
  nixfmt,
  prettier,
}:

# `nix fmt`: one command for every language here, and the check that it ran.
treefmt.withConfig {
  runtimeInputs = [
    nixfmt
    prettier
  ];
  settings = {
    on-unmatched = "info";
    # Written by Release Please.
    excludes = [
      ".release-please-manifest.json"
      "CHANGELOG.md"
    ];
    formatter = {
      nixfmt = {
        command = "nixfmt";
        includes = [ "*.nix" ];
      };
      prettier = {
        command = "prettier";
        options = [ "--write" ];
        includes = [
          "*.css"
          "*.html"
          "*.js"
          "*.json"
          "*.md"
          "*.ts"
          "*.tsx"
          "*.yml"
        ];
      };
    };
  };
}
