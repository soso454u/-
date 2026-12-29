import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';

const source = file => readFileSync(new URL('../' + file, import.meta.url), 'utf8').replaceAll('\r\n', '\n');
const digest = file => createHash('sha256').update(source(file)).digest('hex');

test('panel and README publish the same verified installer and matching server files', () => {
    const panel = source('index.js');
    const cmd = panel.match(/const INSTALL_COMMAND = .(node -e .+).;/)?.[1];
    assert.ok(cmd && source('README.md').includes(cmd));
    assert.ok(cmd.includes(digest('install-background.cjs')));
    const script = source('install-background.cjs');
    for (const name of ['index.js', 'package.json']) assert.ok(script.includes(digest('server/' + name)));
    assert.ok(panel.indexOf('<summary>简单说明书') < panel.indexOf('<summary>独立服务端一键安装'));
    assert.ok(panel.indexOf('<summary>独立服务端一键安装') < panel.indexOf('<summary>更新日志'));
    assert.match(panel, /<details class="selene-install">\s*<summary>独立服务端一键安装/);
});
