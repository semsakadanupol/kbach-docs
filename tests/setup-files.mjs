// The setup files a download and the Files tab show (src/playground/setupFiles.ts): a project
// lists react-native-safe-area-context, @kbach/icons and react-native-svg only when its code
// imports them. Node runs the TypeScript file as it is. (No browser.)
import { EXPO_VERSIONS, ICONS_PACKAGE, SAFE_AREA_PACKAGE, SVG_PACKAGE, nativePackages, setupFiles, usesBrands, usesIcons, usesSafeArea, usesSvg } from '../src/playground/setupFiles.ts';

let failures = 0;
const check = (ok, msg) => {
  console.log((ok ? 'OK   ' : 'FAIL ') + msg);
  if (!ok) failures++;
};

const deps = (opts, kind = 'native') => JSON.parse(setupFiles(kind, 'ts', 'app', '0.0.1', opts).find((f) => f.path === 'package.json').text).dependencies;
check(deps({ safeArea: true })[SAFE_AREA_PACKAGE] === EXPO_VERSIONS[SAFE_AREA_PACKAGE], 'native package.json: the safe area package, at the version Expo installs, when the code uses it');
check(!(SAFE_AREA_PACKAGE in deps({})), 'native package.json: not otherwise');
check(usesSafeArea("import { SafeAreaView } from 'react-native-safe-area-context';") && usesSafeArea('import x from "react-native-safe-area-context";'), 'usesSafeArea: an import, either quote');
check(!usesSafeArea("import { SafeAreaView } from 'react-native';"), 'usesSafeArea: react-native’s own SafeAreaView is not it');

// icons
check(deps({ icons: true })[ICONS_PACKAGE] === '^0.0.1' && deps({ icons: true })[SVG_PACKAGE] === EXPO_VERSIONS[SVG_PACKAGE], 'native package.json: @kbach/icons, and react-native-svg at the version Expo installs, when the code uses the icons');
check(deps({ svg: true })[SVG_PACKAGE] && !(ICONS_PACKAGE in deps({ svg: true })), 'native package.json: react-native-svg alone for a drawing of its own');
check(!(ICONS_PACKAGE in deps({})) && !(SVG_PACKAGE in deps({})), 'native package.json: neither otherwise');
check(deps({ icons: true }, 'react')[ICONS_PACKAGE] === '^0.0.1' && !(SVG_PACKAGE in deps({ icons: true }, 'react')), 'React package.json: @kbach/icons, and no react-native-svg');
check(usesIcons("import { Icon } from '@kbach/icons/react';") && usesIcons('import { iconNames } from "@kbach/icons";') && usesIcons("from '@kbach/icons/react-native'"), 'usesIcons: the root and its subpaths, either quote');
check(!usesIcons("import { clsx } from '@kbach/react';") && !usesIcons("from '@kbach/iconsx'"), 'usesIcons: not another package');
check(usesIcons("from '@kbach/icons/brands/react-native'") && usesBrands("from '@kbach/icons/brands/react'") && usesBrands('from "@kbach/icons/brands"'), 'usesIcons and usesBrands: the brand logos\u2019 subpaths');
check(!usesBrands("from '@kbach/icons/react'") && !usesBrands("from '@kbach/icons/brandsx'"), 'usesBrands: not the icons themselves');
check(usesSvg("import Svg, { Path } from 'react-native-svg';") && !usesSvg("from 'react-native'"), 'usesSvg: react-native-svg itself');

// the Expo packages a design uses: the ones its code imports, at the versions Expo installs
const expo = nativePackages(["import { LinearGradient } from 'expo-linear-gradient';\nimport MaskedView from '@react-native-masked-view/masked-view';", "import { Inter_400Regular, useFonts } from '@expo-google-fonts/inter';"]);
check(Object.keys(expo).sort().join() === '@expo-google-fonts/inter,@react-native-masked-view/masked-view,expo-font,expo-linear-gradient' && expo['expo-linear-gradient'] === EXPO_VERSIONS['expo-linear-gradient'], 'nativePackages: what the code imports, and expo-font with a Google font ' + JSON.stringify(expo));
check(Object.keys(nativePackages(["import { View } from 'react-native';"])).length === 0, 'nativePackages: none otherwise');
check(deps({ packages: expo })['expo-font'] === EXPO_VERSIONS['expo-font'], 'native package.json lists them');

console.log(failures ? `\n${failures} failed` : '\nall passed');
process.exit(failures ? 1 : 0);
