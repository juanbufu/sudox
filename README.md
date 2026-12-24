# sudox

Website for sudox, home of [MotifLab](https://github.com/juanbufu/motiflab). Live at https://sudox.top

## Home page

`home.js` is built from `src/`. After editing `src/`, rebuild it:

```bash
npm install --no-save three@0.188.0 esbuild
npx esbuild src/home.js --bundle --minify --format=esm --charset=utf8 --legal-comments=eof --outfile=home.js
```

If you run that here, delete `node_modules` before committing. Piano samples come from MuseScore's sound library; see `assets/piano/LICENSE.md`.
