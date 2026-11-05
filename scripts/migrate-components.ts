import ts from "../apps/spa/node_modules/typescript";
import { existsSync, mkdirSync, readFileSync, readdirSync, renameSync, writeFileSync } from "node:fs";
import path from "node:path";

const root = path.resolve("apps/spa/src");
const migrations = [
  ["components/app-bar.tsx", "components/AppBar/AppBar.tsx", "AppBar", "header"],
  ["components/app-drawer.tsx", "components/AppDrawer/AppDrawer.tsx", "AppDrawer", "drawer"],
  ["components/card.tsx", "components/Card/Card.tsx", "Card", "card"],
  ["components/checkbox.tsx", "components/Checkbox/Checkbox.tsx", "Checkbox", "label"],
  ["components/footer.tsx", "components/Footer/Footer.tsx", "Footer", "footer"],
  ["components/link.tsx", "components/Link/Link.tsx", "Link", "link"],
  ["components/nav-bar.tsx", "components/NavBar/NavBar.tsx", "NavBar", "navBar"],
  ["components/text-field.tsx", "components/TextField/TextField.tsx", "TextField", "field"],
  ["components/toast.tsx", "components/Toast/Toast.tsx", "Toast", "toast"],
  ["components/nasa-meatball/nasa-meatball.tsx", "components/NasaMeatball/NasaMeatball.tsx", "NasaMeatball"],
  ["app/app.tsx", "app/App/App.tsx", "App"],
  ["app/providers.tsx", "app/AppProviders.tsx", "AppProviders"],
  ["app/routes.tsx", "app/AppRoutes.tsx", "AppRoutes"],
  ["contexts/metadata.tsx", "contexts/MetadataProvider/MetadataProvider.tsx", "MetadataProvider", "error"],
  ["contexts/session.tsx", "contexts/SessionProvider.tsx", "SessionProvider"],
  ["contexts/toast.tsx", "contexts/ToastProvider/ToastProvider.tsx", "ToastProvider", "stack"],
  ["pages/changelog.tsx", "pages/Changelog.tsx", "Changelog"],
  ["pages/profile.tsx", "pages/Profile.tsx", "Profile"],
  ["pages/ui.tsx", "pages/Ui/Ui.tsx", "Ui", "container"],
  ["pages/home/home.tsx", "pages/Home/Home.tsx", "Home"],
  ["pages/home/dashboard.tsx", "pages/Home/Dashboard/Dashboard.tsx", "Dashboard"],
  ["pages/home/login.tsx", "pages/Home/Login/Login.tsx", "Login", "form"],
];
const moves = new Map(migrations.map(([from, to]) => [path.join(root, from), path.join(root, to)]));
moves.set(path.join(root, "pages/home/index.ts"), path.join(root, "pages/Home/index.ts"));
moves.set(path.join(root, "components/nasa-meatball/index.ts"), path.join(root, "components/NasaMeatball/index.ts"));
moves.set(path.join(root, "components/nasa-meatball/nasa-meatball.svg"), path.join(root, "components/NasaMeatball/nasa-meatball.svg"));
const styles = new Set(["Home", "Dashboard", ...migrations.filter(([, , , rootKey]) => rootKey).map(([, , name]) => name), "App"]);
const classNameFor = (name: string, rootKey: string | undefined, key: string) =>
  key === rootKey ? name : ["primary", "secondary", "destructive", "info", "success", "warning", "error", "valid", "invalid", "neutral"].includes(key)
    ? `${name}--${key}` : `${name}__${key}`;
const literalClasses: Record<string, Record<string, string>> = {
  AppBar: { "size-5": "AppBar__icon" },
  AppDrawer: {
    "size-5": "AppDrawer__icon", "size-5 shrink-0": "AppDrawer__icon",
    "font-heading font-bold": "AppDrawer__title",
    "visible opacity-100": "AppDrawer__backdrop--open", "invisible opacity-0": "",
    "translate-x-0 shadow-xl": "AppDrawer--open", "-translate-x-full": "",
  },
  Footer: { "shrink-0": "Footer__logo", "size-16": "Footer__meatball", "shrink-0 whitespace-nowrap": "Footer__links" },
  Toast: { grow: "Toast__content" },
  ToastProvider: { "opacity-100 translate-y-0": "ToastProvider__item--visible" },
  Home: { "w-full flex justify-center": "Home" },
  Dashboard: { "text-center": "Dashboard" },
  Login: { "text-sm": "Login__help" },
};
const files = (directory: string): string[] => readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
  const filename = path.join(directory, entry.name);
  return entry.isDirectory() ? files(filename) : /\.tsx?$/.test(filename) ? [filename] : [];
});
const resolveModule = (filename: string, specifier: string) => {
  const aliases: Record<string, string> = { "@components/": "components/", "@app/": "app/", "@pages/": "pages/", "@contexts/": "contexts/" };
  let base: string | undefined;
  if (specifier.startsWith(".")) base = path.resolve(path.dirname(filename), specifier);
  for (const [prefix, directory] of Object.entries(aliases)) {
    if (specifier.startsWith(prefix)) base = path.join(root, directory, specifier.slice(prefix.length));
  }
  if (!base) return;
  const plain = base.replace(/\?react$/, "");
  return [plain, `${plain}.tsx`, `${plain}.ts`, path.join(plain, "index.ts")].find((candidate) => moves.has(candidate) || (existsSync(candidate) && !existsSync(path.join(candidate, "index.ts"))));
};
const printer = ts.createPrinter({ newLine: ts.NewLineKind.LineFeed });
for (const filename of files(root)) {
  const migration = migrations.find(([from]) => path.join(root, from) === filename);
  const destination = moves.get(filename) ?? filename;
  const name = migration?.[2];
  const rootKey = migration?.[3];
  let source = readFileSync(filename, "utf8");
  if (name === "AppDrawer") source = source.replace('  function renderItem(', '  function renderItem(');
  const sourceFile = ts.createSourceFile(filename, source, ts.ScriptTarget.Latest, true, filename.endsWith("tsx") ? ts.ScriptKind.TSX : ts.ScriptKind.TS);
  const transformed = ts.transform(sourceFile, [(context) => {
    const visit: ts.Visitor = (node) => {
      if (name && ts.isVariableStatement(node) && node.declarationList.declarations.some((declaration) => declaration.name.getText(sourceFile) === "classes")) return undefined;
      if (name && ts.isPropertyAccessExpression(node) && node.expression.getText(sourceFile) === "classes") {
        return ts.factory.createStringLiteral(classNameFor(name, rootKey, node.name.text));
      }
      if (name && ts.isElementAccessExpression(node) && node.expression.getText(sourceFile) === "classes") {
        return ts.factory.createTemplateExpression(ts.factory.createTemplateHead(`${name}--`), [ts.factory.createTemplateSpan(node.argumentExpression, ts.factory.createTemplateTail(""))]);
      }
      if (name && ts.isStringLiteral(node) && literalClasses[name]?.[node.text] !== undefined) {
        return ts.factory.createStringLiteral(literalClasses[name][node.text]);
      }
      if (ts.isStringLiteral(node) && (ts.isImportDeclaration(node.parent) || ts.isExportDeclaration(node.parent))) {
        const resolved = resolveModule(filename, node.text);
        if (resolved) {
          const target = moves.get(resolved) ?? resolved;
          if (target !== resolved || destination !== filename) {
            let specifier: string;
            if (node.text.startsWith("@")) {
              const prefix = node.text.split("/")[0];
              const directory = prefix === "@components" ? "components" : prefix.slice(1);
              specifier = `${prefix}/${path.relative(path.join(root, directory), target).replaceAll(path.sep, "/")}`;
            } else {
              specifier = path.relative(path.dirname(destination), target).replaceAll(path.sep, "/");
              if (!specifier.startsWith(".")) specifier = `./${specifier}`;
            }
            specifier = specifier.replace(/\.(tsx?|jsx?)$/, "").replace(/\/index$/, "");
            const targetMigration = migrations.find(([, to]) => path.join(root, to) === target);
            if (targetMigration && styles.has(targetMigration[2]) && path.dirname(destination) !== path.dirname(target)) {
              specifier = specifier.slice(0, -path.basename(target, ".tsx").length - 1);
            }
            if (node.text.endsWith("?react")) specifier += "?react";
            return ts.factory.createStringLiteral(specifier);
          }
        }
      }
      if (ts.isFunctionDeclaration(node) && node.name && node.body) {
        const arrow = ts.factory.createArrowFunction(node.modifiers?.filter((modifier) => modifier.kind === ts.SyntaxKind.AsyncKeyword), node.typeParameters, node.parameters, node.type, ts.factory.createToken(ts.SyntaxKind.EqualsGreaterThanToken), ts.visitNode(node.body, visit) as ts.Block);
        return ts.factory.createVariableStatement(node.modifiers?.filter((modifier) => modifier.kind !== ts.SyntaxKind.AsyncKeyword), ts.factory.createVariableDeclarationList([ts.factory.createVariableDeclaration(node.name, undefined, undefined, arrow)], ts.NodeFlags.Const));
      }
      return ts.visitEachChild(node, visit, context);
    };
    return (node) => ts.visitNode(node, visit) as ts.SourceFile;
  }]);
  let output = printer.printFile(transformed.transformed[0]);
  if (name && styles.has(name)) output = `import "./${name}.css";\n${output}`;
  mkdirSync(path.dirname(destination), { recursive: true });
  if (destination !== filename) {
    renameSync(filename, `${filename}.migrating`);
    renameSync(`${filename}.migrating`, destination);
  }
  writeFileSync(destination, output);
  transformed.dispose();
  if (name && styles.has(name) && name !== "Home") {
    const extra = name === "Toast" ? '\nexport { AUTO_DISMISS_MS } from "./Toast";\nexport type { ToastVariant } from "./Toast";'
      : name === "MetadataProvider" ? '\nexport { useMetadata } from "./MetadataProvider";'
        : name === "ToastProvider" ? '\nexport { useToasts, TRANSITION_MS } from "./ToastProvider";' : "";
    writeFileSync(path.join(path.dirname(destination), "index.ts"), `export { ${name} } from "./${name}";${extra}\n`);
  }
}
const oldAsset = path.join(root, "components/nasa-meatball/nasa-meatball.svg");
if (existsSync(oldAsset)) renameSync(oldAsset, moves.get(oldAsset)!);