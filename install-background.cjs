// Run from a stopped SillyTavern installation. Only the standalone server is installed.
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const { createHash, randomUUID } = require('node:crypto');
const { createRequire } = require('node:module');
const base = 'https://raw.githubusercontent.com/soso454u/-/v2.11.24/server/';
const files = {
    'index.js': 'b255db9b449b36bc20605886c961ee30b788250b248fea95505fae3d46718838',
    'package.json': 'db06ea5010f7dd49eaeededc7ad3ea74decb36887c37341426b7c6ba18a3968b',
};
const hash = value => createHash('sha256').update(value).digest('hex');
const stat = file => fs.lstatSync(file, { throwIfNoEntry: false });
const target = 'plugins/selene-background';
const config = 'config.yaml';

function prepareConfig() {
    if (!stat('server.js')?.isFile() || !stat('package.json')?.isFile()
        || JSON.parse(fs.readFileSync('package.json', 'utf8')).name !== 'sillytavern'
        || !stat(config)?.isFile()) throw Error('请在含有 server.js 和 config.yaml 的酒馆根目录运行。');
    const yaml = createRequire(path.resolve('package.json'))('yaml');
    const original = fs.readFileSync(config, 'utf8');
    const doc = yaml.parseDocument(original);
    if (doc.errors.length || !yaml.isMap(doc.contents)) throw Error('配置文件无法安全解析，请先检查 config.yaml。');
    const node = doc.get('enableServerPlugins', true);
    if (node?.value === true) return;
    let updated;
    if (!doc.has('enableServerPlugins')) {
        const newline = original.includes('\r\n') ? '\r\n' : '\n';
        updated = original + newline + 'enableServerPlugins: true' + newline;
    } else if (node?.value === false && !node.anchor && node.range) {
        updated = original.slice(0, node.range[0]) + 'true' + original.slice(node.range[1]);
    }
    if (!updated || yaml.parse(updated)?.enableServerPlugins !== true)
        throw Error('请手动开启 enableServerPlugins 后重试。');
    return () => {
        const backup = config + '.selene-' + Date.now() + '.bak';
        const temp = config + '.' + randomUUID();
        if (!stat(config)?.isFile() || fs.readFileSync(config, 'utf8') !== original)
            throw Error('配置已变化，未改写，请重试。');
        fs.writeFileSync(backup, original, { flag: 'wx', mode: 0o600 });
        console.log('原配置已备份到 ' + backup);
        fs.writeFileSync(temp, updated, { flag: 'wx', mode: stat(config).mode & 0o777 });
        try { fs.renameSync(temp, config); }
        finally { fs.rmSync(temp, { force: true }); }
    };
}

async function install() {
    const enable = prepareConfig();
    if (stat('plugins') && !stat('plugins').isDirectory()) throw Error('plugins 必须为真实目录。');
    if (stat(target)) {
        if (!stat(target).isDirectory() || !Object.entries(files).every(([name, expected]) => {
            const file = path.join(target, name);
            return stat(file)?.isFile() && hash(fs.readFileSync(file, 'utf8').replaceAll('\r\n', '\n')) === expected;
        })) throw Error('已有不同版本或本地修改，未覆盖。请先核对 ' + target);
    } else {
        const verified = await Promise.all(Object.entries(files).map(async ([name, expected]) => {
            const response = await fetch(base + name, { signal: AbortSignal.timeout(30000) });
            if (!response.ok) throw Error('下载失败 ' + name + ' HTTP ' + response.status);
            const bytes = Buffer.from(await response.arrayBuffer());
            if (hash(bytes) !== expected) throw Error('文件校验失败 ' + name);
            return [name, bytes];
        }));
        fs.mkdirSync('plugins', { recursive: true });
        const staging = fs.mkdtempSync('.selene-install-');
        try {
            for (const [name, bytes] of verified) fs.writeFileSync(path.join(staging, name), bytes, { flag: 'wx' });
            fs.renameSync(staging, target);
        } finally { fs.rmSync(staging, { recursive: true, force: true }); }
    }
    enable?.();
    console.log('Selene 服务端已就绪。请重启酒馆、刷新页面，再到「静音保活」下选择服务端托管。');
}

install().catch(error => { console.error('安装中止：' + error.message); process.exitCode = 1; });
