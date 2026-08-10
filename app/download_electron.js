const https = require('https');
const fs = require('fs');
const path = require('path');
const extract = require('extract-zip');

const zipUrl = 'https://cdn.npmmirror.com/binaries/electron/v28.2.0/electron-v28.2.0-win32-x64.zip';
const zipPath = path.join(__dirname, 'electron.zip');
const distPath = path.join(__dirname, 'node_modules', 'electron', 'dist');

console.log('⏳ Baixando o binário do Electron...');

function download(url, dest, callback) {
    const file = fs.createWriteStream(dest);
    https.get(url, (response) => {
        if (response.statusCode === 302 || response.statusCode === 301) {
            return download(response.headers.location, dest, callback);
        }
        response.pipe(file);
        file.on('finish', () => {
            file.close(callback);
        });
    }).on('error', (err) => {
        fs.unlink(dest, () => {});
        console.error('❌ Erro no download:', err.message);
    });
}

download(zipUrl, zipPath, async () => {
    console.log('📦 Extraindo binário em node_modules/electron/dist...');
    try {
        await extract(zipPath, { dir: distPath });
        fs.writeFileSync(path.join(__dirname, 'node_modules', 'electron', 'path.txt'), 'electron.exe');
        if (fs.existsSync(zipPath)) fs.unlinkSync(zipPath);
        console.log('✅ Electron instalado e configurado com SUCESSO!');
    } catch (e) {
        console.error('❌ Erro ao extrair:', e);
    }
});
