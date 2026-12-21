import { test as base, expect } from '@playwright/test';

const categories = ['web-development', 'brand-design', 'video-motion', 'social-growth'];
const test = base.extend({
  guard: [async ({ context, page }, use, info) => {
    const errors = [];
    const form = { endpoint: '', status: 200, submissions: [] };
    page.on('pageerror', error => errors.push(error.message));
    page.on('console', msg => {
      if (msg.type() !== 'error') return;
      if (form.status === 503 && msg.location().url === form.endpoint && msg.text().includes('503')) return;
      errors.push(msg.location().url + ' ' + msg.text());
    });
    context.on('response', response => {
      if (response.status() < 400) return;
      if (response.url() === form.endpoint && response.status() === form.status) return;
      errors.push(response.status() + ' ' + response.url());
    });
    context.on('requestfailed', request => {
      const reason = request.failure()?.errorText;
      // Chromium cancels unfinished resources when navigating away.
      if (reason !== 'net::ERR_ABORTED') errors.push(reason + ' ' + request.url());
    });
    await context.route('**/*', async route => {
      const request = route.request();
      if (request.method() === 'POST' && request.url() === form.endpoint) {
        form.submissions.push(request.postData());
        return route.fulfill({ status: form.status, json: { ok: form.status === 200 } });
      }
      if (!['GET', 'HEAD'].includes(request.method())) {
        errors.push('Blocked unexpected ' + request.method() + ' ' + request.url());
        return route.abort();
      }
      if (request.url().startsWith('https://www.youtube.com/embed/')) {
        return route.fulfill({ contentType: 'text/html', body: '<title>Mock player</title>' });
      }
      return route.continue();
    });
    await use(form);
    if (errors.length) {
      await info.attach('Browser diagnostics', { body: errors.join('\n'), contentType: 'text/plain' });
      await info.attach('Browser at diagnostic failure', { body: await page.screenshot(), contentType: 'image/png' });
    }
    expect(errors, 'Browser diagnostics').toEqual([]);
  }, { auto: true }]
});

for (const name of ['index', ...categories]) {
  test(name + ' layout and header', async ({ page }, info) => {
    await page.goto('/' + name + '.html');
    await expect(page.locator('#preloader')).toBeHidden();
    await expect(page.locator('header .brand-logo')).toBeVisible();
    const mobile = page.viewportSize().width < 960;
    await expect(mobile ? page.locator('#menu-toggle-btn') : page.locator('header nav')).toBeVisible();
    await info.attach(name + '-' + info.project.name, { body: await page.screenshot(), contentType: 'image/png' });
    const overflow = await page.locator('.portfolio-card-footer, .portfolio-card-footer .btn, .subpage-cta-actions .btn')
      .evaluateAll(elements => elements.filter(el => el.scrollWidth > el.clientWidth + 1).map(el => el.innerText));
    expect(overflow, 'Portfolio actions must fit inside their containers').toEqual([]);
    if (name === 'index' && page.viewportSize().width >= 768) {
      const grid = page.locator('.testimonials-grid');
      const columns = await grid.evaluate(el => getComputedStyle(el).gridTemplateColumns.split(' ').length);
      await expect(grid.locator('.testimonial-card')).toHaveCount(columns);
    }
    const widths = await page.evaluate(() => [document.documentElement.scrollWidth, document.documentElement.clientWidth]);
    expect(widths[0], 'Document width exceeds layout viewport').toBeLessThanOrEqual(widths[1] + 1);
  });
}

test('published performance figures match verified totals', async ({ page }) => {
  await page.goto('/index.html');
  await page.locator('.results-section').scrollIntoViewIfNeeded();
  await expect(page.locator('.result-number[data-counter-complete="true"]')).toHaveCount(3, { timeout: 10000 });
  await expect(page.locator('.result-card:nth-child(1) .result-number')).toHaveText('₹1 Lakh');
  await expect(page.locator('.result-card:nth-child(2) .result-number')).toHaveText('100k');

  await page.goto('/social-growth.html');
  await expect(page.locator('.subpage-metrics-strip')).toContainText('100k Total Organic Impressions');
  await expect(page.locator('body')).not.toContainText('4.2M');
  await expect(page.locator('body')).not.toContainText('145k');

  await page.goto('/video-motion.html');
  await expect(page.locator('.subpage-metrics-strip')).toContainText('100k Total Organic Impressions');
  await expect(page.locator('body')).not.toContainText('6.0M');
  await expect(page.locator('body')).not.toContainText('4.8M');
  await expect(page.locator('body')).not.toContainText('1.2M');
});

for (const destination of [...categories.map(name => name + '.html'), 'social-growth.html#content-work']) {
  test(destination + ' navigation round trip', async ({ page }) => {
    await page.goto('/index.html#services');
    await page.locator('.ndh-work[href="' + destination + '"]').click();
    await expect(page).toHaveURL('/' + destination);
    await page.locator('.breadcrumb-nav a[href="index.html#services"]').click();
    await expect(page).toHaveURL('/index.html#services');
    await expect(page.locator('#services')).toBeInViewport();
  });
}

test('mobile drawer dismissal and focus', async ({ page }) => {
  test.skip(page.viewportSize().width >= 960, 'Desktop navigation');
  for (const name of ['index', 'brand-design', 'social-growth', 'video-motion']) {
    await page.goto('/' + name + '.html');
    const drawer = page.locator('#mobile-drawer');
    await expect(drawer).toHaveAttribute('aria-hidden', 'true');
    expect(await drawer.evaluate(element => element.inert)).toBe(true);

    if (name !== 'index') continue;
    const toggle = page.locator('#menu-toggle-btn');
    for (const method of ['close', 'escape', 'backdrop', 'link']) {
      await toggle.click();
      await expect(toggle).toHaveAttribute('aria-expanded', 'true');
      if (method === 'close') await page.locator('#mobile-close-btn').click();
      if (method === 'escape') await page.keyboard.press('Escape');
      if (method === 'backdrop') await page.locator('#mobile-backdrop').click({ position: { x: 1, y: 100 } });
      if (method === 'link') await page.locator('.mobile-nav-link').first().click();
      await expect(toggle).toHaveAttribute('aria-expanded', 'false');
    }

    await toggle.focus();
    await page.keyboard.press('Enter');
    await expect(drawer).toHaveAttribute('aria-hidden', 'false');
    expect(await drawer.evaluate(element => element.inert)).toBe(false);
    await expect(page.locator('#mobile-close-btn')).toBeFocused();
    await page.keyboard.press('Shift+Tab');
    await expect(page.locator('.mobile-nav-link').last()).toBeFocused();
    await page.keyboard.press('Tab');
    await expect(page.locator('#mobile-close-btn')).toBeFocused();
    await page.keyboard.press('Escape');
    await expect(drawer).toHaveAttribute('aria-hidden', 'true');
    expect(await drawer.evaluate(element => element.inert)).toBe(true);
    await expect(toggle).toBeFocused();
  }
});

test('web filters', async ({ page }) => {
  await page.goto('/web-development.html');
  for (const [filter, count] of [['commerce', 3], ['all', 3]]) {
    await page.locator('[data-filter="' + filter + '"]').click();
    await expect(page.locator('#portfolio-grid .portfolio-card:visible')).toHaveCount(count);
  }
});

test('Zaylo is the second web project', async ({ page }) => {
  await page.goto('/web-development.html');
  const project = page.locator('#portfolio-grid .portfolio-card').nth(1);
  await expect(project.locator('.portfolio-card-title')).toHaveText('Zaylo — Handloom Menswear');
  await expect(project.locator('img')).toHaveAttribute('src', 'assets/zaylo-workshop-hero.jpg');
  await expect(project.locator('a[title="Visit Zaylo Live Site"]')).toHaveAttribute(
    'href',
    'https://6b1c0bc30a63083539080b57--zaylo-clothing.netlify.app/'
  );
  await project.getByRole('button', { name: 'View Case Study' }).click();
  const caseStudy = page.locator('#modal-case-body');
  await expect(caseStudy).toContainText('interactive eight-piece garment selector');
  await expect(caseStudy).toContainText('Visit Live Website');
  await expect(caseStudy.locator('.mono')).toHaveCount(0);
});

for (const [category, expectedService] of [['web-development', 'web-dev'], ['brand-design', 'brand-design']]) {
  test(category + ' case study inquiry', async ({ page }) => {
    await page.goto('/' + category + '.html');
    const trigger = page.locator('.open-case-study').first();
    await trigger.click();
    const dialog = page.locator('#case-study-modal');
    await expect(dialog).toHaveAttribute('aria-hidden', 'false');
    await expect(page.locator('body')).toHaveClass(/modal-open/);
    await page.keyboard.press('Escape');
    await expect(dialog).toHaveAttribute('aria-hidden', 'true');
    await expect(page.locator('body')).not.toHaveClass(/modal-open/);
    await trigger.click();
    await dialog.getByText('Contact About Similar Project').click();
    await expect(page).toHaveURL(new RegExp('index\\.html\\?service=' + expectedService + '#contact$'));
    await expect(page.locator('#contact-service')).toHaveValue(expectedService);
    await expect(page.locator('#contact-name')).toBeFocused();
    await expect(page.locator('#contact')).toBeInViewport();
  });
}

test('video lightbox', async ({ page }) => {
  await page.goto('/video-motion.html');
  const triggers = page.locator('.open-video-modal');
  await expect(triggers).toHaveCount(4);
  for (const trigger of await triggers.all()) {
    await trigger.click();
    const source = await trigger.getAttribute('data-video-url');
    const title = await trigger.getAttribute('data-video-title');
    const views = await trigger.getAttribute('data-views');
    const duration = await trigger.getAttribute('data-duration');
    await expect(page.locator('#lightbox-video-title')).toHaveText(title);
    await expect(page.locator('#lightbox-video-meta')).toContainText(views);
    await expect(page.locator('#lightbox-video-meta')).toContainText(duration);
    if (source) {
      await expect(page.locator('#video-iframe')).toHaveAttribute('src', source);
    } else {
      await expect(page.locator('.reel-availability')).toBeVisible();
      expect(await page.locator('#video-iframe').evaluate(iframe => iframe.parentElement.hidden)).toBe(true);
    }
    await page.keyboard.press('Escape');
    await expect(page.locator('#video-lightbox-modal')).toHaveAttribute('aria-hidden', 'true');
  }

  await triggers.first().click();
  await page.locator('#video-lightbox-modal a[href*="service=video-editing"]').click();
  await expect(page).toHaveURL(/index\.html\?service=video-editing#contact$/);
  await expect(page.locator('#contact-service')).toHaveValue('video-editing');
  await expect(page.locator('#contact-name')).toBeFocused();
  await expect(page.locator('#contact')).toBeInViewport();
});

test('modal headers keep their content and close buttons aligned', async ({ page }) => {
  const checkHeader = async selector => {
    const header = page.locator(selector);
    const geometry = await header.evaluate(element => {
      const content = element.firstElementChild.getBoundingClientRect();
      const close = element.querySelector('.modal-close-btn').getBoundingClientRect();
      const bounds = element.getBoundingClientRect();
      return {
        contentRight: content.right,
        closeLeft: close.left,
        closeRight: close.right,
        headerLeft: bounds.left,
        headerRight: bounds.right,
        closeTop: close.top,
        closeBottom: close.bottom,
        headerTop: bounds.top,
        headerBottom: bounds.bottom,
        scrollWidth: element.scrollWidth,
        clientWidth: element.clientWidth
      };
    });

    expect(geometry.contentRight).toBeLessThanOrEqual(geometry.closeLeft + 1);
    expect(geometry.closeRight).toBeLessThanOrEqual(geometry.headerRight + 1);
    expect(geometry.closeTop).toBeGreaterThanOrEqual(geometry.headerTop);
    expect(geometry.closeBottom).toBeLessThanOrEqual(geometry.headerBottom);
    expect(geometry.scrollWidth).toBeLessThanOrEqual(geometry.clientWidth);
  };

  await page.goto('/web-development.html');
  await page.locator('.open-case-study').first().click();
  await checkHeader('#case-study-modal .modal-header');

  await page.goto('/video-motion.html');
  await page.locator('button.open-video-modal').first().click();
  await checkHeader('#video-lightbox-modal .modal-header');
});

test('FAQ accordion', async ({ page }) => {
  await page.goto('/index.html#faq');
  const buttons = page.locator('.faq-question-btn');
  await buttons.first().click();
  await expect(buttons.first()).toHaveAttribute('aria-expanded', 'true');
  await buttons.nth(1).click();
  await expect(buttons.first()).toHaveAttribute('aria-expanded', 'false');
  await expect(buttons.nth(1)).toHaveAttribute('aria-expanded', 'true');
});

test('inquiry validation, mocked failure, retry and reset', async ({ page, guard }) => {
  await page.goto('/index.html#services');
  guard.endpoint = await page.locator('#smart-contact-form').evaluate(form => form.action);
  await page.locator('.select-service-inquiry[data-service="web-dev"]').first().click();
  await expect(page.locator('#contact-service')).toHaveValue('web-dev');
  await expect(page.locator('#contact-name')).toBeFocused();
  const submit = page.locator('#form-submit-btn');
  await submit.click();
  await expect(page.locator('#error-email')).toBeVisible();
  expect(guard.submissions).toHaveLength(0);
  await page.locator('#contact-name').fill('Browser Test');
  await page.locator('#contact-email').fill('test@example.invalid');
  await page.locator('#contact-message').fill('Synthetic test enquiry only.');
  guard.status = 503;
  await submit.click();
  await expect(page.locator('#form-inline-error')).toBeVisible();
  guard.status = 200;
  await submit.click();
  await expect(page.locator('#form-success-message')).toBeVisible();
  expect(guard.submissions).toHaveLength(2);
  for (const payload of guard.submissions) {
    expect(Object.fromEntries(new URLSearchParams(payload))).toMatchObject({
      name: 'Browser Test', email: 'test@example.invalid', service: 'web-dev',
      message: 'Synthetic test enquiry only.', 'form-name': 'ndh-contact', 'bot-field': ''
    });
  }
  await page.locator('#reset-form-btn').click();
  await expect(page.locator('#contact-email')).toHaveValue('');
  await expect(submit).toBeVisible();
});
