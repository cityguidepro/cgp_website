import { chromium } from 'playwright-core';

const origin = process.env.GUEST_TEST_ORIGIN;
if (!origin || !/^https?:\/\/(localhost|127\.0\.0\.1):[0-9]+$/.test(origin))
  throw Error('Use a local isolated test site');
const browser = await chromium.launch({ channel: 'chrome', headless: true });
const stamp = String(Date.now());
let current;
async function open(path, mobile = false) {
  const page = await browser.newPage({
    viewport: mobile
      ? { width: 390, height: 850 }
      : { width: 1280, height: 900 },
  });
  current = page;
  page.setDefaultTimeout(14000);
  page.on('pageerror', (e) => console.log(e.message.slice(0, 150)));
  await page.addInitScript(() => {
    window.prompt =
      window.confirm =
      window.alert =
        () => {
          throw Error('Native dialogs disabled');
        };
  });
  await page.goto(origin + path, { timeout: 60000 });
  return page;
}
async function verify(page) {
  const modal = page.getByRole('dialog', { name: '人机验证' });
  const match = (await modal.locator('label').innerText()).match(
    /(\d+) \+ (\d+)/,
  );
  await modal
    .locator('input')
    .fill(String(Number(match[1]) + Number(match[2])));
  await modal.getByText('验证并提交').click();
}
const click = (p, text) => p.getByText(text, { exact: true }).first().click();
try {
  const a = await open('/dock/publications/edit/');
  await a.getByPlaceholder('输入帖子标题').fill('访客测试');
  await a.locator('main textarea').fill('访客发帖 ' + Date.now());
  await a.getByPlaceholder(/大温生活/).fill('#社区 #跨境＃社区 #移除我');
  const tag = a.getByPlaceholder(/大温生活/);
  let challenges = 0;
  a.on('request', (req) => {
    if (
      req.url().includes('/api/guest') &&
      req.postData()?.includes('challenge')
    )
      challenges++;
  });
  await tag.press('Enter');
  await a.waitForTimeout(350);
  if (
    challenges ||
    (await tag.inputValue()) !== '' ||
    (await a.getByRole('button', { name: /移除标签/ }).count()) !== 3
  )
    throw Error('Tag Enter submitted the form');
  await a.getByRole('button', { name: '移除标签 移除我' }).click();
  await tag.fill('电商');
  await tag.press('Enter');
  console.log('multi-tag Enter, removal and deduplication ok');
  await click(a, '立即发布');
  await a.getByRole('dialog', { name: '人机验证' }).getByText('取消').click();
  await a.getByText('已取消验证，内容尚未提交。').waitFor();
  await click(a, '立即发布');
  await verify(a);
  const password = await a.locator('main code').innerText();
  const path = new URL(
    await a.locator('main a[href*="/post/"]').getAttribute('href'),
  ).pathname;
  if (!/^[0-9a-f]{24}$/.test(password))
    throw Error('Missing management password');
  await a
    .context()
    .grantPermissions(['clipboard-read', 'clipboard-write'], { origin });
  await click(a, '复制密码');
  await a.getByText('已复制').waitFor();
  if ((await a.evaluate(() => navigator.clipboard.readText())) !== password)
    throw Error('Clipboard mismatch');
  await click(a, '复制链接');
  await a.waitForFunction(
    (url) => navigator.clipboard.readText().then((value) => value === url),
    origin + path,
  );
  console.log('receipt copied');
  await a.goto(origin + path);
  await a.getByText('Manage Post · 管理帖子').waitFor();
  for (const label of ['社区', '跨境', '电商'])
    await a.getByLabel('标签：' + label, { exact: true }).waitFor();
  const b = await open(path, true);
  await b.getByPlaceholder(/昵称/).fill('小北');
  await b.locator('#comments textarea').fill('想了解详情' + stamp);
  await click(b, '发布评论');
  await verify(b);
  await b.getByText('想了解详情' + stamp).waitFor();
  console.log('mobile comment ok');
  current = a;
  await a.reload();
  await click(a, '回复');
  await a.locator('#comments textarea').fill('欢迎留言' + stamp);
  await click(a, '发布回复');
  await verify(a);
  await a.getByText('楼主', { exact: true }).waitFor();
  console.log('reply ok');
  current = b;
  await click(b, '编辑');
  await b
    .getByRole('dialog', { name: '编辑评论' })
    .locator('textarea')
    .fill('修改后的评论' + stamp);
  await click(b, '保存修改');
  await verify(b);
  await b.getByText('修改后的评论' + stamp).waitFor();
  await click(b, '删除');
  await click(b, '确认删除');
  await b.getByText('修改后的评论' + stamp).waitFor({ state: 'hidden' });
  console.log('comment management ok');
  const c = await open(path);
  await click(c, 'Manage Post · 管理帖子');
  await c.locator('dialog[open] input').fill(password);
  await click(c, '验证');
  await click(c, '编辑帖子');
  await c.getByRole('button', { name: '移除标签 跨境' }).waitFor();
  await c.getByPlaceholder('输入帖子标题').fill('已修改');
  await c.locator('main textarea').fill('更新正文' + stamp);
  await click(c, '更新帖子');
  await verify(c);
  await c.getByText('已修改', { exact: true }).first().waitFor();
  await click(c, 'Manage Post · 管理帖子');
  await click(c, '删除帖子');
  await click(c, '确认删除');
  await c.waitForURL('**/explore/');
  console.log('remote edit/delete ok');
} catch (e) {
  console.error('Browser flow failed', current?.url(), e.name);
  process.exitCode = 1;
} finally {
  await browser.close();
}
