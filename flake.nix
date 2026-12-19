{
  description = "Browser-native MDX slide deck with lightweight runner and single-file/PDF fallback";

  inputs = {
    nixpkgs.url = "github:NixOS/nixpkgs/nixos-unstable";
  };

  outputs = { self, nixpkgs }:
    let
      systems = [ "x86_64-linux" "aarch64-linux" "x86_64-darwin" "aarch64-darwin" ];
      forAllSystems = nixpkgs.lib.genAttrs systems;
    in
    {
      devShells = forAllSystems (system:
        let
          pkgs = nixpkgs.legacyPackages.${system};
        in
        {
          default = pkgs.mkShell {
            packages = with pkgs; [
              nodejs_22
              pnpm
              esbuild
              just
              chromium
              playwright-driver.browsers
            ];

            shellHook = ''
              export PLAYWRIGHT_BROWSERS_PATH=${pkgs.playwright-driver.browsers}
              export PLAYWRIGHT_SKIP_VALIDATE_HOST_REQUIREMENTS=1
              echo "MDX deck shell ready (node $(node -v))"
              echo "Run: pnpm install && pnpm run build"
            '';
          };
        });

      packages = forAllSystems (system:
        let
          pkgs = nixpkgs.legacyPackages.${system};
        in
        {
          # Minimal verification & packaging helper for slides/talk.mdx
          deck-check = pkgs.writeShellScriptBin "deck-check" ''
            set -euo pipefail
            test -f slides/talk.mdx
            test -f AGENTS.md
            npx --yes tsx --version >/dev/null 2>&1 || true
            npm run build
          '';
        });
    };
}

