# THIRD_PARTY_NOTICES.md

Flask Foundations ships exclusively Free and Open-Source Software. This file inventories every
runtime and development dependency of the web portal (npm) and the reference application (pip),
generated from the actual installed package metadata at build time. Versions are pinned by
`website/package-lock.json` and `app/requirements*.txt`.

## License summary

- **Repository code:** MIT (see `LICENSE`).
- **Books, guides, diagrams, cartoons, slides:** CC BY-SA 4.0 (see `books/` and `website/public/content/attributions.json`).
- **Third-party packages:** their own licenses below — none are proprietary, and none are declared copyleft in a way that changes this repository's MIT terms (packages are used, not redistributed as modified source).

## Web portal (npm) — every installed package

| Package | Version | License | Upstream |
| --- | --- | --- | --- |
| @adobe/css-tools | 4.5.0 | MIT | https://github.com/adobe/css-tools |
| @alloc/quick-lru | 5.3.0 | MIT | https://github.com/aleclarson/quick-lru |
| @asamuzakjp/css-color | 3.2.0 | MIT | https://github.com/asamuzaK/cssColor |
| @babel/code-frame | 7.29.20 | MIT | https://github.com/babel/babel |
| @babel/compat-data | 7.29.17 | MIT | https://github.com/babel/babel |
| @babel/core | 7.29.21 | MIT | https://github.com/babel/babel |
| @babel/generator | 7.29.21 | MIT | https://github.com/babel/babel |
| @babel/helper-compilation-targets | 7.29.17 | MIT | https://github.com/babel/babel |
| @babel/helper-globals | 7.29.17 | MIT | https://github.com/babel/babel |
| @babel/helper-module-imports | 7.29.17 | MIT | https://github.com/babel/babel |
| @babel/helper-module-transforms | 7.29.20 | MIT | https://github.com/babel/babel |
| @babel/helper-plugin-utils | 7.29.17 | MIT | https://github.com/babel/babel |
| @babel/helper-string-parser | 7.29.20 | MIT | https://github.com/babel/babel |
| @babel/helper-validator-identifier | 7.29.20 | MIT | https://github.com/babel/babel |
| @babel/helper-validator-option | 7.29.17 | MIT | https://github.com/babel/babel |
| @babel/helpers | 7.29.20 | MIT | https://github.com/babel/babel |
| @babel/parser | 7.29.21 | MIT | https://github.com/babel/babel |
| @babel/plugin-transform-react-jsx-self | 7.29.7 | MIT | https://github.com/babel/babel |
| @babel/plugin-transform-react-jsx-source | 7.29.7 | MIT | https://github.com/babel/babel |
| @babel/runtime | 7.29.20 | MIT | https://github.com/babel/babel |
| @babel/template | 7.29.17 | MIT | https://github.com/babel/babel |
| @babel/traverse | 7.29.20 | MIT | https://github.com/babel/babel |
| @babel/types | 7.29.20 | MIT | https://github.com/babel/babel |
| @csstools/color-helpers | 5.1.0 | MIT-0 | https://github.com/csstools/postcss-plugins |
| @csstools/css-calc | 2.1.4 | MIT | https://github.com/csstools/postcss-plugins |
| @csstools/css-color-parser | 3.1.0 | MIT | https://github.com/csstools/postcss-plugins |
| @csstools/css-parser-algorithms | 3.0.5 | MIT | https://github.com/csstools/postcss-plugins |
| @csstools/css-tokenizer | 3.0.4 | MIT | https://github.com/csstools/postcss-plugins |
| @dimforge/rapier3d-compat | 0.21.0 | Apache-2.0 | https://github.com/dimforge/rapier |
| @esbuild/linux-x64 | 0.25.12 | MIT | https://github.com/evanw/esbuild |
| @jridgewell/gen-mapping | 0.3.13 | MIT | https://github.com/jridgewell/sourcemaps |
| @jridgewell/remapping | 2.3.5 | MIT | https://github.com/jridgewell/sourcemaps |
| @jridgewell/resolve-uri | 3.1.3 | MIT | https://github.com/jridgewell/resolve-uri |
| @jridgewell/sourcemap-codec | 1.6.0 | MIT | https://github.com/jridgewell/sourcemaps |
| @jridgewell/trace-mapping | 0.3.31 | MIT | https://github.com/jridgewell/sourcemaps |
| @mediapipe/tasks-vision | 0.10.17 | Apache-2.0 | https://www.npmjs.com/package/@mediapipe/tasks-vision |
| @monogrid/gainmap-js | 3.7.5 | MIT | ssh://git@github.com/MONOGRID/gainmap-js |
| @nodelib/fs.scandir | 2.1.5 | MIT | https://github.com/nodelib/nodelib/tree/master/packages/fs/fs.scandir |
| @nodelib/fs.stat | 2.0.5 | MIT | https://github.com/nodelib/nodelib/tree/master/packages/fs/fs.stat |
| @nodelib/fs.walk | 1.2.8 | MIT | https://github.com/nodelib/nodelib/tree/master/packages/fs/fs.walk |
| @playwright/test *(direct)* | 1.66.1 | Apache-2.0 | https://github.com/microsoft/playwright |
| @radix-ui/react-collection | 1.2.6 | MIT | https://github.com/radix-ui/primitives |
| @radix-ui/react-compose-refs | 1.1.7 | MIT | https://github.com/radix-ui/primitives |
| @radix-ui/react-context | 1.3.2 | MIT | https://github.com/radix-ui/primitives |
| @radix-ui/react-dialog *(direct)* | 1.3.8 | MIT | https://github.com/radix-ui/primitives |
| @radix-ui/react-direction | 1.2.2 | MIT | https://github.com/radix-ui/primitives |
| @radix-ui/react-dismissable-layer | 1.3.1 | MIT | https://github.com/radix-ui/primitives |
| @radix-ui/react-focus-guards | 1.2.4 | MIT | https://github.com/radix-ui/primitives |
| @radix-ui/react-focus-scope | 1.4.1 | MIT | https://github.com/radix-ui/primitives |
| @radix-ui/react-id | 1.1.9 | MIT | https://github.com/radix-ui/primitives |
| @radix-ui/react-portal | 1.3.3 | MIT | https://github.com/radix-ui/primitives |
| @radix-ui/react-presence | 1.1.17 | MIT | https://github.com/radix-ui/primitives |
| @radix-ui/react-primitive | 2.2.6 | MIT | https://github.com/radix-ui/primitives |
| @radix-ui/react-roving-focus | 1.3.1 | MIT | https://github.com/radix-ui/primitives |
| @radix-ui/react-slot | 1.5.6 | MIT | https://github.com/radix-ui/primitives |
| @radix-ui/react-tabs *(direct)* | 1.2.8 | MIT | https://github.com/radix-ui/primitives |
| @radix-ui/react-use-callback-ref | 1.1.9 | MIT | https://github.com/radix-ui/primitives |
| @radix-ui/react-use-controllable-state | 1.3.6 | MIT | https://github.com/radix-ui/primitives |
| @radix-ui/react-use-effect-event | 0.0.9 | MIT | https://github.com/radix-ui/primitives |
| @radix-ui/react-use-is-hydrated | 0.1.5 | MIT | https://github.com/radix-ui/primitives |
| @radix-ui/react-use-layout-effect | 1.1.8 | MIT | https://github.com/radix-ui/primitives |
| @radix-ui/utils | 0.0.8 | MIT | https://github.com/radix-ui/primitives |
| @react-three/drei *(direct)* | 10.7.9 | MIT | https://github.com/pmndrs/drei |
| @react-three/fiber *(direct)* | 9.8.2 | MIT | https://github.com/pmndrs/react-three-fiber |
| @rolldown/pluginutils | 1.0.0-beta.27 | MIT | https://github.com/rolldown/rolldown |
| @rollup/rollup-linux-x64-gnu | 4.71.1 | MIT | https://github.com/rollup/rollup |
| @testing-library/dom | 10.4.2 | MIT | https://github.com/testing-library/dom-testing-library |
| @testing-library/jest-dom *(direct)* | 6.9.1 | MIT | https://github.com/testing-library/jest-dom |
| @testing-library/react *(direct)* | 16.3.3 | MIT | https://github.com/testing-library/react-testing-library |
| @tweenjs/tween.js | 23.1.3 | MIT | https://github.com/tweenjs/tween.js |
| @types/aria-query | 5.0.4 | MIT | https://github.com/DefinitelyTyped/DefinitelyTyped |
| @types/babel__core | 7.20.5 | MIT | https://github.com/DefinitelyTyped/DefinitelyTyped |
| @types/babel__generator | 7.27.1 | MIT | https://github.com/DefinitelyTyped/DefinitelyTyped |
| @types/babel__template | 7.4.4 | MIT | https://github.com/DefinitelyTyped/DefinitelyTyped |
| @types/babel__traverse | 7.28.0 | MIT | https://github.com/DefinitelyTyped/DefinitelyTyped |
| @types/chai | 5.2.3 | MIT | https://github.com/DefinitelyTyped/DefinitelyTyped |
| @types/deep-eql | 4.0.2 | MIT | https://github.com/DefinitelyTyped/DefinitelyTyped |
| @types/draco3d | 1.4.10 | MIT | https://github.com/DefinitelyTyped/DefinitelyTyped |
| @types/estree | 1.0.11 | MIT | https://github.com/DefinitelyTyped/DefinitelyTyped |
| @types/node *(direct)* | 26.6.12 | MIT | https://github.com/DefinitelyTyped/DefinitelyTyped |
| @types/offscreencanvas | 2019.7.3 | MIT | https://github.com/DefinitelyTyped/DefinitelyTyped |
| @types/react *(direct)* | 19.3.4 | MIT | https://github.com/DefinitelyTyped/DefinitelyTyped |
| @types/react-dom *(direct)* | 19.3.0 | MIT | https://github.com/DefinitelyTyped/DefinitelyTyped |
| @types/react-reconciler | 0.28.9 | MIT | https://github.com/DefinitelyTyped/DefinitelyTyped |
| @types/stats.js | 0.17.4 | MIT | https://github.com/DefinitelyTyped/DefinitelyTyped |
| @types/three *(direct)* | 0.188.0 | MIT | https://github.com/DefinitelyTyped/DefinitelyTyped |
| @types/webxr | 0.5.24 | MIT | https://github.com/DefinitelyTyped/DefinitelyTyped |
| @use-gesture/core | 10.3.1 | MIT | https://github.com/pmndrs/use-gesture |
| @use-gesture/react | 10.3.1 | MIT | https://github.com/pmndrs/use-gesture |
| @vitejs/plugin-react *(direct)* | 4.7.0 | MIT | https://github.com/vitejs/vite-plugin-react |
| @vitest/expect | 3.2.4 | MIT | https://github.com/vitest-dev/vitest |
| @vitest/mocker | 3.2.4 | MIT | https://github.com/vitest-dev/vitest |
| @vitest/pretty-format | 3.2.7 | MIT | https://github.com/vitest-dev/vitest |
| @vitest/runner | 3.2.4 | MIT | https://github.com/vitest-dev/vitest |
| @vitest/snapshot | 3.2.4 | MIT | https://github.com/vitest-dev/vitest |
| @vitest/spy | 3.2.4 | MIT | https://github.com/vitest-dev/vitest |
| @vitest/utils | 3.2.4 | MIT | https://github.com/vitest-dev/vitest |
| agent-base | 7.1.4 | MIT | https://github.com/TooTallNate/proxy-agents |
| ansi-regex | 5.0.1 | MIT | chalk/ansi-regex |
| ansi-styles | 5.2.0 | MIT | chalk/ansi-styles |
| any-promise | 1.3.0 | MIT | https://github.com/kevinbeaty/any-promise |
| anymatch | 3.1.3 | ISC | https://github.com/micromatch/anymatch |
| arg | 5.0.2 | MIT | vercel/arg |
| aria-query | 5.3.0 | Apache-2.0 | https://github.com/A11yance/aria-query |
| assertion-error | 2.0.1 | MIT | git@github.com/chaijs/assertion-error |
| autoprefixer *(direct)* | 10.4.21 | MIT | postcss/autoprefixer |
| base64-js | 1.5.1 | MIT | git://github.com/beatgammit/base64-js |
| baseline-browser-mapping | 2.11.46 | Apache-2.0 | https://github.com/web-platform-dx/baseline-browser-mapping |
| bidi-js | 1.1.0 | MIT | https://github.com/lojjic/bidi-js |
| binary-extensions | 2.3.0 | MIT | sindresorhus/binary-extensions |
| braces | 3.0.3 | MIT | micromatch/braces |
| browserslist | 4.30.0 | MIT | browserslist/browserslist |
| buffer | 6.0.3 | MIT | git://github.com/feross/buffer |
| cac | 6.7.14 | MIT | egoist/cac |
| camelcase-css | 2.0.1 | MIT | stevenvachon/camelcase-css |
| camera-controls | 3.1.2 | MIT | yomotsu/camera-controls |
| caniuse-lite | 1.0.30001835 | CC-BY-4.0 | browserslist/caniuse-lite |
| chai | 5.3.3 | MIT | https://github.com/chaijs/chai |
| check-error | 2.1.3 | MIT | ssh://git@github.com/chaijs/check-error |
| chokidar | 3.6.0 | MIT | https://github.com/paulmillr/chokidar |
| class-variance-authority *(direct)* | 0.7.1 | Apache-2.0 | https://github.com/joe-bell/cva |
| clsx *(direct)* | 2.1.1 | MIT | lukeed/clsx |
| commander | 4.1.1 | MIT | https://github.com/tj/commander.js |
| convert-source-map | 2.0.0 | MIT | git://github.com/thlorenz/convert-source-map |
| cookie | 1.1.1 | MIT | jshttp/cookie |
| cross-env | 7.0.3 | MIT | https://github.com/kentcdodds/cross-env |
| cross-spawn | 7.1.2 | MIT | git@github.com/moxystudio/node-cross-spawn |
| css.escape | 1.5.1 | MIT | https://github.com/mathiasbynens/CSS.escape |
| cssstyle | 4.6.0 | MIT | jsdom/cssstyle |
| csstype | 3.2.4 | MIT | https://github.com/frenic/csstype |
| data-urls | 5.0.0 | MIT | jsdom/data-urls |
| debug | 4.4.3 | MIT | git://github.com/debug-js/debug |
| decimal.js | 10.6.0 | MIT | https://github.com/MikeMcl/decimal.js |
| deep-eql | 5.0.2 | MIT | git@github.com/chaijs/deep-eql |
| dequal | 2.0.3 | MIT | lukeed/dequal |
| detect-gpu | 5.0.70 | MIT | https://github.com/pmndrs/detect-gpu |
| detect-node-es | 1.1.0 | MIT | https://github.com/thekashey/detect-node |
| didyoumean | 1.2.2 | Apache-2.0 | https://github.com/dcporter/didyoumean.js |
| dlv | 1.1.3 | MIT | developit/dlv |
| dom-accessibility-api | 0.5.16 | MIT | https://github.com/eps1lon/dom-accessibility-api |
| draco3d | 1.5.9 | Apache-2.0 | https://github.com/google/draco |
| electron-to-chromium | 1.5.515 | ISC | https://github.com/Kilian/electron-to-chromium |
| entities | 6.0.1 | BSD-2-Clause | git://github.com/fb55/entities |
| es-errors | 1.3.0 | MIT | https://github.com/ljharb/es-errors |
| es-module-lexer | 1.7.0 | MIT | https://github.com/guybedford/es-module-lexer |
| esbuild | 0.25.12 | MIT | https://github.com/evanw/esbuild |
| escalade | 3.2.0 | MIT | lukeed/escalade |
| estree-walker | 3.0.3 | MIT | https://github.com/Rich-Harris/estree-walker |
| expect-type | 1.4.0 | Apache-2.0 | https://github.com/mmkal/expect-type |
| fake-indexeddb *(direct)* | 6.2.9 | Apache-2.0 | git://github.com/dumbmatter/fakeIndexedDB |
| fast-glob | 3.3.3 | MIT | mrmlnc/fast-glob |
| fastq | 1.20.5 | ISC | https://github.com/mcollina/fastq |
| fflate | 0.8.4 | MIT | https://github.com/101arrowz/fflate |
| fill-range | 7.1.1 | MIT | jonschlinkert/fill-range |
| fraction.js | 4.3.7 | MIT | git://github.com/rawify/Fraction.js |
| function-bind | 1.1.2 | MIT | https://github.com/Raynos/function-bind |
| gensync | 1.0.0-beta.2 | MIT | https://github.com/loganfsmyth/gensync |
| get-nonce | 1.0.1 | MIT | git@github.com/theKashey/get-nonce |
| glob-parent | 6.0.2 | ISC | gulpjs/glob-parent |
| glsl-noise | 0.0.0 | MIT | git://github.com/hughsk/glsl-noise |
| hasown | 2.0.4 | MIT | https://github.com/inspect-js/hasOwn |
| hls.js | 1.7.5 | Apache-2.0 | https://github.com/video-dev/hls.js |
| html-encoding-sniffer | 4.0.0 | MIT | jsdom/html-encoding-sniffer |
| http-proxy-agent | 7.0.2 | MIT | https://github.com/TooTallNate/proxy-agents |
| https-proxy-agent | 7.0.6 | MIT | https://github.com/TooTallNate/proxy-agents |
| iconv-lite | 0.6.3 | MIT | git://github.com/ashtuchkin/iconv-lite |
| ieee754 | 1.2.1 | BSD-3-Clause | git://github.com/feross/ieee754 |
| immediate | 3.0.6 | MIT | git://github.com/calvinmetcalf/immediate |
| indent-string | 4.0.0 | MIT | sindresorhus/indent-string |
| is-binary-path | 2.1.0 | MIT | sindresorhus/is-binary-path |
| is-core-module | 2.19.0 | MIT | https://github.com/inspect-js/is-core-module |
| is-extglob | 2.1.1 | MIT | jonschlinkert/is-extglob |
| is-glob | 4.0.3 | MIT | micromatch/is-glob |
| is-number | 7.0.0 | MIT | jonschlinkert/is-number |
| is-potential-custom-element-name | 1.0.1 | MIT | https://github.com/mathiasbynens/is-potential-custom-element-name |
| is-promise | 2.2.2 | MIT | https://github.com/then/is-promise |
| isexe | 2.0.0 | ISC | https://github.com/isaacs/isexe |
| its-fine | 2.1.1 | MIT | https://github.com/pmndrs/its-fine |
| jiti | 1.21.7 | MIT | unjs/jiti |
| js-tokens | 4.0.0 | MIT | lydell/js-tokens |
| jsdom *(direct)* | 26.1.0 | MIT | https://github.com/jsdom/jsdom |
| jsesc | 3.1.0 | MIT | https://github.com/mathiasbynens/jsesc |
| json5 | 2.2.3 | MIT | https://github.com/json5/json5 |
| lie | 3.3.0 | MIT | https://github.com/calvinmetcalf/lie |
| lilconfig | 3.1.5 | MIT | https://github.com/antonk52/lilconfig |
| lines-and-columns | 1.2.4 | MIT | https://github.com/eventualbuddha/lines-and-columns |
| loupe | 3.2.1 | MIT | https://github.com/chaijs/loupe |
| lru-cache | 5.1.1 | ISC | git://github.com/isaacs/node-lru-cache |
| lucide-react *(direct)* | 1.96.0 | ISC | https://github.com/lucide-icons/lucide |
| lz-string | 1.5.0 | MIT | https://github.com/pieroxy/lz-string |
| maath | 0.10.8 | MIT | https://www.npmjs.com/package/maath |
| magic-string | 0.30.21 | MIT | https://github.com/Rich-Harris/magic-string |
| merge2 | 1.4.1 | MIT | git@github.com/teambition/merge2 |
| meshline | 3.3.1 | MIT | https://www.npmjs.com/package/meshline |
| meshoptimizer | 1.1.1 | MIT | https://github.com/zeux/meshoptimizer |
| micromatch | 4.0.8 | MIT | micromatch/micromatch |
| min-indent | 1.0.1 | MIT | https://github.com/thejameskyle/min-indent |
| ms | 2.1.3 | MIT | vercel/ms |
| mz | 2.7.0 | MIT | normalize/mz |
| nanoid | 3.3.20 | MIT | ai/nanoid |
| node-releases | 2.0.71 | MIT | https://github.com/chicoxyzzy/node-releases |
| normalize-path | 3.0.0 | MIT | jonschlinkert/normalize-path |
| normalize-range | 0.1.2 | MIT | jamestalmage/normalize-range |
| nwsapi | 2.2.28 | MIT | https://github.com/dperini/nwsapi |
| object-assign | 4.1.1 | MIT | sindresorhus/object-assign |
| object-hash | 3.0.0 | MIT | https://github.com/puleos/object-hash |
| parse5 | 7.3.0 | MIT | git://github.com/inikulin/parse5 |
| path-key | 3.1.1 | MIT | sindresorhus/path-key |
| path-parse | 1.0.7 | MIT | https://github.com/jbgutierrez/path-parse |
| pathe | 2.0.3 | MIT | unjs/pathe |
| pathval | 2.0.1 | MIT | ssh://git@github.com/chaijs/pathval |
| picocolors | 1.1.1 | ISC | alexeyraspopov/picocolors |
| picomatch | 2.3.2 | MIT | micromatch/picomatch |
| pirates | 4.0.7 | MIT | https://github.com/danez/pirates |
| playwright | 1.66.1 | Apache-2.0 | https://github.com/microsoft/playwright |
| playwright-core | 1.66.1 | Apache-2.0 | https://github.com/microsoft/playwright |
| postcss *(direct)* | 8.5.6 | MIT | postcss/postcss |
| postcss-import | 15.1.0 | MIT | https://github.com/postcss/postcss-import |
| postcss-js | 4.1.0 | MIT | postcss/postcss-js |
| postcss-load-config | 4.0.2 | MIT | postcss/postcss-load-config |
| postcss-nested | 6.2.0 | MIT | postcss/postcss-nested |
| postcss-selector-parser | 6.1.6 | MIT | https://github.com/postcss/postcss-selector-parser |
| postcss-value-parser | 4.2.0 | MIT | https://github.com/TrySound/postcss-value-parser |
| potpack | 1.0.2 | ISC | https://github.com/mapbox/potpack |
| pretty-format | 27.5.1 | MIT | https://github.com/facebook/jest |
| promise-worker-transferable | 1.0.4 | Apache-2.0 | https://github.com/terikon/promise-worker-transferable |
| punycode | 2.3.1 | MIT | https://github.com/mathiasbynens/punycode.js |
| queue-microtask | 1.2.3 | MIT | git://github.com/feross/queue-microtask |
| react *(direct)* | 19.3.1 | MIT | https://github.com/react/react |
| react-dom *(direct)* | 19.3.1 | MIT | https://github.com/react/react |
| react-is | 17.0.2 | MIT | https://github.com/facebook/react |
| react-refresh | 0.17.0 | MIT | https://github.com/facebook/react |
| react-remove-scroll | 2.7.2 | MIT | https://github.com/theKashey/react-remove-scroll |
| react-remove-scroll-bar | 2.3.9 | MIT | https://github.com/theKashey/react-remove-scroll-bar |
| react-router | 7.18.8 | MIT | https://github.com/remix-run/react-router |
| react-router-dom *(direct)* | 7.18.8 | MIT | https://github.com/remix-run/react-router |
| react-style-singleton | 2.2.3 | MIT | https://github.com/theKashey/react-style-singleton |
| react-use-measure | 2.1.7 | MIT | https://github.com/pmndrs/react-use-measure |
| read-cache | 1.0.2 | MIT | https://github.com/TrySound/read-cache |
| readdirp | 3.6.0 | MIT | git://github.com/paulmillr/readdirp |
| redent | 3.0.0 | MIT | sindresorhus/redent |
| require-from-string | 2.0.2 | MIT | floatdrop/require-from-string |
| resolve | 1.22.14 | MIT | ssh://github.com/browserify/resolve |
| reusify | 1.1.0 | MIT | https://github.com/mcollina/reusify |
| rollup | 4.71.1 | MIT | https://github.com/rollup/rollup |
| rrweb-cssom | 0.8.0 | MIT | rrweb-io/CSSOM |
| run-parallel | 1.2.0 | MIT | git://github.com/feross/run-parallel |
| safer-buffer | 2.1.2 | MIT | https://github.com/ChALkeR/safer-buffer |
| saxes | 6.0.0 | ISC | https://github.com/lddubeau/saxes |
| scheduler | 0.28.0 | MIT | https://github.com/react/react |
| semver | 6.3.2 | ISC | https://github.com/npm/node-semver |
| set-cookie-parser | 2.7.3 | MIT | nfriedly/set-cookie-parser |
| shebang-command | 2.0.0 | MIT | kevva/shebang-command |
| shebang-regex | 3.0.0 | MIT | sindresorhus/shebang-regex |
| siginfo | 2.0.0 | ISC | https://github.com/emilbayes/siginfo |
| source-map-js | 1.3.0 | BSD-3-Clause | 7rulnik/source-map-js |
| stackback | 0.0.2 | MIT | git://github.com/shtylman/node-stackback |
| stats-gl | 2.4.2 | MIT | https://github.com/RenaudRohlinger/stats-gl |
| stats.js | 0.17.0 | MIT | https://github.com/mrdoob/stats.js |
| std-env | 3.10.0 | MIT | unjs/std-env |
| strip-indent | 3.0.0 | MIT | sindresorhus/strip-indent |
| strip-literal | 3.1.0 | MIT | https://github.com/antfu/strip-literal |
| sucrase | 3.35.1 | MIT | https://github.com/alangpierce/sucrase |
| supports-preserve-symlinks-flag | 1.0.0 | MIT | https://github.com/inspect-js/node-supports-preserve-symlinks-flag |
| suspend-react | 0.1.3 | MIT | pmndrs/suspend-react |
| symbol-tree | 3.2.4 | MIT | https://github.com/jsdom/js-symbol-tree |
| tailwind-merge *(direct)* | 2.6.0 | MIT | https://github.com/dcastil/tailwind-merge |
| tailwindcss *(direct)* | 3.4.17 | MIT | https://github.com/tailwindlabs/tailwindcss |
| thenify | 3.3.1 | MIT | thenables/thenify |
| thenify-all | 1.6.0 | MIT | thenables/thenify-all |
| three *(direct)* | 0.188.0 | MIT | https://github.com/mrdoob/three.js |
| three-mesh-bvh | 0.8.3 | MIT | https://github.com/gkjohnson/three-mesh-bvh |
| three-stdlib | 2.36.1 | MIT | https://github.com/pmndrs/three-stdlib |
| tinybench | 2.9.0 | MIT | tinylibs/tinybench |
| tinyexec | 0.3.2 | MIT | https://github.com/tinylibs/tinyexec |
| tinyglobby | 0.2.17 | MIT | https://github.com/SuperchupuDev/tinyglobby |
| tinypool | 1.1.1 | MIT | https://github.com/tinylibs/tinypool |
| tinyrainbow | 2.0.0 | MIT | https://github.com/tinylibs/tinyrainbow |
| tinyspy | 4.0.6 | MIT | https://github.com/tinylibs/tinyspy |
| tldts | 6.1.86 | MIT | ssh://git@github.com/remusao/tldts |
| tldts-core | 6.1.86 | MIT | ssh://git@github.com/remusao/tldts |
| to-regex-range | 5.0.1 | MIT | micromatch/to-regex-range |
| tough-cookie | 5.1.2 | BSD-3-Clause | git://github.com/salesforce/tough-cookie |
| tr46 | 5.1.1 | MIT | https://github.com/jsdom/tr46 |
| troika-three-text | 0.52.5 | MIT | https://github.com/protectwise/troika |
| troika-three-utils | 0.52.5 | MIT | https://github.com/protectwise/troika |
| troika-worker-utils | 0.52.0 | MIT | https://github.com/protectwise/troika |
| ts-interface-checker | 0.1.13 | Apache-2.0 | https://github.com/gristlabs/ts-interface-checker |
| tslib | 2.9.1 | 0BSD | https://github.com/Microsoft/tslib |
| tunnel-rat | 0.1.2 | MIT | https://github.com/pmndrs/tunnel-rat |
| typescript *(direct)* | 5.8.3 | Apache-2.0 | https://github.com/microsoft/TypeScript |
| undici-types | 8.9.0 | MIT | https://github.com/nodejs/undici |
| update-browserslist-db | 1.4.1 | MIT | browserslist/update-db |
| use-callback-ref | 1.3.3 | MIT | https://github.com/theKashey/use-callback-ref/ |
| use-sidecar | 1.1.3 | MIT | https://github.com/theKashey/use-sidecar |
| use-sync-external-store | 1.7.0 | MIT | https://github.com/react/react |
| util-deprecate | 1.0.2 | MIT | git://github.com/TooTallNate/util-deprecate |
| utility-types | 3.11.0 | MIT | https://github.com/piotrwitek/utility-types |
| vite *(direct)* | 6.3.5 | MIT | https://github.com/vitejs/vite |
| vite-node | 3.2.4 | MIT | https://github.com/vitest-dev/vitest |
| vitest *(direct)* | 3.2.4 | MIT | https://github.com/vitest-dev/vitest |
| w3c-xmlserializer | 5.0.0 | MIT | jsdom/w3c-xmlserializer |
| webgl-constants | 1.1.1 | UNKNOWN | https://www.npmjs.com/package/webgl-constants |
| webgl-sdf-generator | 1.1.1 | MIT | https://github.com/lojjic/webgl-sdf-generator |
| webidl-conversions | 7.0.0 | BSD-2-Clause | jsdom/webidl-conversions |
| whatwg-encoding | 3.1.1 | MIT | jsdom/whatwg-encoding |
| whatwg-mimetype | 4.0.0 | MIT | jsdom/whatwg-mimetype |
| whatwg-url | 14.2.0 | MIT | jsdom/whatwg-url |
| which | 2.0.2 | ISC | git://github.com/isaacs/node-which |
| why-is-node-running | 2.3.0 | MIT | https://github.com/mafintosh/why-is-node-running |
| ws | 8.23.4 | MIT | https://github.com/websockets/ws |
| xml-name-validator | 5.0.0 | Apache-2.0 | jsdom/xml-name-validator |
| xmlchars | 2.2.0 | MIT | https://github.com/lddubeau/xmlchars |
| yallist | 3.1.1 | ISC | https://github.com/isaacs/yallist |
| yaml | 2.9.1 | ISC | github:eemeli/yaml |
| zustand | 5.1.1 | MIT | https://github.com/pmndrs/zustand |

## Reference application (pip)

| Package | Version | License | Upstream |
| --- | --- | --- | --- |
| flask | 3.1.3 | see upstream | https://pypi.org/project/flask/ |
| werkzeug | 3.1.9 | see upstream | https://pypi.org/project/werkzeug/ |
| jinja2 | 3.1.6 | see upstream | https://pypi.org/project/jinja2/ |
| click | 8.1.8 | see upstream | https://pypi.org/project/click/ |
| itsdangerous | 2.2.0 | see upstream | https://pypi.org/project/itsdangerous/ |
| blinker | 1.9.0 | see upstream | https://pypi.org/project/blinker/ |
| pytest | 9.0.2 | see upstream | https://pypi.org/project/pytest/ |
| markupsafe | 3.0.3 | see upstream | https://pypi.org/project/markupsafe/ |

## Notices

Each package above is distributed by its upstream under the listed license. This repository does
not modify or re-embed their sources; `npm ci` / `pip install` fetch them from the official registries.
The playwright browser binaries installed by `npx playwright install` follow Playwright's Apache-2.0
terms. All custom scripts in `scripts/` and `website/` carry MIT headers.
