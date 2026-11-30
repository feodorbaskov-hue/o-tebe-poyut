const assert = require('node:assert/strict');
const { chromium, webkit, devices } = require(
  process.env.PLAYWRIGHT_MODULE || 'playwright',
);

const engine = process.env.ENGINE || 'chromium';
const url = process.env.BASE_URL || 'http://127.0.0.1:8000';
const assets = require('node:path').resolve(__dirname, '../assets/audio');
const expectVisible = (locator) => locator.waitFor({ state: 'visible' });
const click = (page, id) => page.locator('#' + id).click();

(async () => {
  const browser = await { chromium, webkit }[engine].launch(
    process.env.CHROMIUM_PATH && engine === 'chromium'
      ? { executablePath: process.env.CHROMIUM_PATH }
      : {},
  );
  try {
    const desktop = await browser.newPage({
      viewport: { width: 1440, height: 950 },
      ignoreHTTPSErrors: true,
    });
    const errors = [];
    const mp3 = [];
    desktop.on('pageerror', (error) => errors.push(error.message));
    desktop.on('request', (request) => {
      if (request.url().endsWith('.mp3')) mp3.push(request.url());
    });
    await desktop.goto(url, { waitUntil: 'domcontentloaded' });
    await desktop.locator('.record-player').waitFor();

    for (const width of [1440, 1024, 820, 768, 610, 430, 390, 360, 320]) {
      await desktop.setViewportSize({ width, height: 900 });
      const layout = await desktop.evaluate(() => {
        const bounds = (selector) =>
          document.querySelector(selector).getBoundingClientRect();
        const disc = bounds('.record-player');
        const slogan = bounds('.hero-slogan');
        return [
          document.documentElement.scrollWidth,
          disc.bottom <= slogan.top + 1,
        ];
      });
      assert.ok(layout[0] <= width, `Overflow at ${width}: ${layout[0]}`);
      assert.ok(layout[1], `Record overlaps slogan at ${width}`);
    }

    assert.equal(mp3.length, 0, 'Initial load downloaded audio');
    if (engine === 'chromium') {
      await desktop.setViewportSize({ width: 1440, height: 950 });
      await desktop.locator('.example-play').first().click();
      await desktop.waitForFunction(
        () => document.querySelector('.example-card audio').currentTime > 0,
      );
      const nativePlayer = desktop.locator('.example-card audio').first();
      await nativePlayer.click({ position: { x: 18, y: 18 } });
      await desktop.waitForFunction(
        () => document.querySelector('.example-card audio').paused,
      );
      await nativePlayer.click({ position: { x: 18, y: 18 } });
      await desktop.waitForFunction(
        () => !document.querySelector('.example-card audio').paused,
      );
      await desktop.close();
    }

    const mobile = await browser.newPage({
      ...devices['iPhone 13'],
      ignoreHTTPSErrors: true,
    });
    mobile.on('pageerror', (error) => errors.push(error.message));
    await mobile.goto(url);
    const errorStatus = mobile.locator('#voice-audio-status');
    assert.equal(await errorStatus.textContent(), '');
    await click(mobile, 'voice-disc-button');
    await mobile.waitForFunction(() => {
      const audio = document.querySelector('#voice-greeting-audio');
      return (
        audio.currentTime > 0 &&
        document
          .querySelector('.record-player')
          .classList.contains('is-playing')
      );
    });
    assert.equal(
      await mobile
        .locator('.record-player .disc')
        .evaluate((el) => getComputedStyle(el).animationPlayState),
      'running',
    );
    await click(mobile, 'voice-disc-button');
    await mobile.waitForFunction(
      () =>
        document
          .querySelector('#voice-disc-button')
          .getAttribute('aria-pressed') === 'false',
    );
    assert.equal(
      await mobile
        .locator('.record-player .disc')
        .evaluate((el) => getComputedStyle(el).animationPlayState),
      'paused',
    );

    for (let index = 0; index < 6; index++) {
      await mobile.locator('.example-play').nth(index).click();
      await mobile.waitForFunction((i) => {
        const players = [...document.querySelectorAll('audio')];
        return (
          !players[i].paused &&
          players[i].currentTime > 0.05 &&
          players.every((player, index) => index === i || player.paused)
        );
      }, index);
    }
    await mobile.locator('.fba-toggle').click();
    await mobile.keyboard.press('Escape');
    assert.equal(
      await mobile.locator('.fba-toggle').getAttribute('aria-expanded'),
      'false',
    );

    await mobile.locator('[data-occasion="День рождения"]').click();
    assert.equal(
      await mobile.locator('#occasion').inputValue(),
      'День рождения',
    );
    await click(mobile, 'wizard-next');
    assert.equal(await mobile.locator('#wizard-num').textContent(), '1');
    await mobile.locator('#name').fill('Анна');
    await click(mobile, 'wizard-next');
    await mobile.locator('[data-template="birthday"]').click();
    assert.match(await mobile.locator('#story').inputValue(), /\[имя\]/);
    await mobile.locator('#story').fill(' Слишком ');
    await click(mobile, 'wizard-next');
    assert.equal(await mobile.locator('#wizard-num').textContent(), '2');
    await mobile
      .locator('#story')
      .fill('Мы познакомились на концерте и часто поём вместе.');
    await click(mobile, 'wizard-next');
    await mobile.locator('#genre').selectOption('Поп');
    await click(mobile, 'wizard-next');
    await mobile.locator('#contact').fill('anna@example.test');
    await click(mobile, 'wizard-submit');
    assert.equal(await mobile.locator('#created').isVisible(), false);
    await mobile.locator('#agree').check();
    await click(mobile, 'wizard-submit');
    await expectVisible(mobile.locator('#created'));
    await click(mobile, 'toadmin');
    assert.match(await mobile.locator('#brief').textContent(), /Анна/);
    await mobile.locator('#audio1').setInputFiles(assets + '/birthday.mp3');
    await mobile.locator('#audio2').setInputFiles(assets + '/love.mp3');
    await click(mobile, 'publish');
    const first = mobile.locator('#tracks audio').first();
    const player = await first.elementHandle();
    await mobile.getByRole('radio', { name: 'Выбрать вариант 2' }).check();
    assert.equal(
      await player.evaluate(
        (el) => el === document.querySelector('#tracks audio'),
      ),
      true,
    );
    await click(mobile, 'mockpay');
    assert.equal(await mobile.locator('#links a').count(), 0);
    await click(mobile, 'simulate');
    assert.equal(
      await mobile.locator('#links a').getAttribute('download'),
      'love.mp3',
    );
    const [download] = await Promise.all([
      mobile.waitForEvent('download'),
      mobile.locator('#links a').click(),
    ]);
    assert.equal(download.suggestedFilename(), 'love.mp3');
    const [postcard] = await Promise.all([
      mobile.waitForEvent('download'),
      click(mobile, 'downloadpostcard'),
    ]);
    assert.equal(postcard.suggestedFilename(), 'FBAsonG-otkrytka.png');
    await click(mobile, 'wizard-submit');
    assert.equal(await mobile.locator('#links a').count(), 0);
    assert.equal(await mobile.locator('#simulate').isDisabled(), true);
    assert.deepEqual(errors, []);
    console.log(
      engine +
        ': 9 ширин, MP3 без предзагрузки, 7 аудио, меню с Escape, анкета, демооплата, скачивания и сброс заказа — пройдены',
    );
  } finally {
    await browser.close();
  }
})().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
