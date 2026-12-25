{
  mkShell,
  nodejs,
  pnpm,
  formatter,
}:

mkShell {
  name = "linen";
  packages = [
    nodejs
    pnpm
    formatter
  ];
}
