import test from "node:test";

import assert from "node:assert/strict";

import { readFile } from "node:fs/promises";

import vm from "node:vm";

const html = await readFile(new URL("../dashboard/index.html", import.meta.url), "utf8");

const sample = await readFile(new URL("../dashboard/sample-data.js", import.meta.url), "utf8");

const vendor = await readFile(new URL("../dashboard/vendor/d3.v7.min.js", import.meta.url), "utf8");

const context = {
    window: {}
};

vm.runInNewContext(sample, context);

test("the dashboard source and local dependency parse", () => {
    for (const [, script] of html.matchAll(/<script(?:\s[^>]*)?>([\s\S]*?)<\/script>/gi)) if (script.trim()) new vm.Script(script);
    new vm.Script(sample);
    new vm.Script(vendor);
    assert.match(html, /src="vendor\/d3\.v7\.min\.js"/);
    assert.match(html, /src="sample-data\.js"/);
});

test("the sample uses only fictional channel and video identifiers", () => {
    const data = context.window.DASHBOARD_SAMPLE;
    assert.equal(data.channels.length, 8);
    assert.ok(data.channels.every(c => /^example-\d+$/.test(c.id) && /^Пример \d+$/.test(c.name) && !c.link));
    assert.ok(context.window.RAIN_VIDEO_EVENTS.every(v => /^example-video-\d+-\d+$/.test(v.id) && v.link === "" && v.channelLink === ""));
    assert.equal(context.window.RAIN_VIDEO_EVENTS.length, data.videoCount);
});

test("each public chart dataset has valid synthetic frames", () => {
    const frames = context.window.RACE_FRAMES;
    assert.equal(Object.keys(frames).length, 11);
    for (const series of Object.values(frames)) {
        assert.equal(series.length, 24);
        assert.ok(series.every((frame, i) => /^\d{4}-\d{2}-01$/.test(frame.date) && (!i || series[i - 1].date < frame.date) && frame.items.every(item => item.id && Number.isFinite(item.value))));
    }
});

test("source has no real channel IDs or obvious credentials", () => {
    const source = html + "\n" + sample + "\n" + vendor;
    assert.doesNotMatch(source, /\bUC[A-Za-z0-9_-]{22}\b/);
    assert.doesNotMatch(source, /-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----/);
    assert.doesNotMatch(source, /[A-Z]:\\(?:Users|Пользователи)\\/i);
});