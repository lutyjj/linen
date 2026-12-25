{ linen, pnpmWorkspace }:

# An app on the built package: its types with strict library checks, and each
# page inside its budget.
pnpmWorkspace {
  pname = "linen-consumer";
  files = [ ../../consumer ];
  preBuild = "cp -r ${linen.dist} dist";
  pnpmBuildScript = "consumer";
  installPhase = "touch $out";
}
