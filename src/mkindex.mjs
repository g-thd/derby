import fs from 'fs';import {logo} from './src/toon/logo.js';
let h=fs.readFileSync('src/index.html','utf8').replace('__LOGO__',logo());fs.writeFileSync('site/index.html',h);
fs.writeFileSync('site/assets/logo.svg',logo().replace('<svg ','<svg xmlns="http://www.w3.org/2000/svg" width="1416" height="648" '));
