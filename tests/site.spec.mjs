import { test as base, expect } from '@playwright/test';

const categories = ['web-development', 'brand-design', 'video-motion', 'social-growth'];
const footerFilters = { web: 3, brand: 2, video: 2, social: 1, content: 1 };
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
        const submissionId = new URLSearchParams(request.postData()).get('submissionId');
        return route.fulfill({ status: form.status, json: form.receipt ?? { ok: form.status === 200, submissionId } });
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

for (const name of ['index', 'works', ...categories]) {
  test(name + ' layout and header', async ({ page }, info) => {
    await page.goto('/' + name + '.html');
    await expect(page.locator('#preloader')).toBeHidden();
    await expect(page.locator('header .brand-logo')).toBeVisible();
    const mobile = page.viewportSize().width < 960;
    await expect(mobile ? page.locator('#menu-toggle-btn') : page.locator('header nav')).toBeVisible();
    for (const menu of ['.nav-links', '.mobile-nav-links']) {
      const works = page.locator(menu + ' a[href="works.html"]');
      await expect(works).toContainText('Works');
      await expect(page.locator(menu + ' a[href="works.html"] + a')).toContainText('Services');
    }
    const links = page.locator('footer a[href^="works.html?filter="]');
    expect(await links.evaluateAll(items => items.map(a => a.getAttribute('href'))))
      .toEqual(Object.keys(footerFilters).map(key => 'works.html?filter=' + key));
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

test('reduced motion keeps client marks and tools visible and loads one hero image', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  const artwork = [];
  page.on('request', request => {
    const path = new URL(request.url()).pathname;
    if (['/assets/ninja.webp', '/assets/ninja-small.webp'].includes(path)) artwork.push(path);
  });
  await page.goto('/index.html');
  await page.evaluate(() => document.fonts.ready);
  await expect(page.locator('html')).toHaveCSS('scroll-behavior', 'auto');
  const large = page.viewportSize().width >= 1024;
  expect(artwork).toEqual([large ? '/assets/ninja.webp' : '/assets/ninja-small.webp']);
  for (const [track, count] of [['.clients-marquee-track', 6], ['.marquee-track', 8]]) {
    await expect(page.locator(track)).toHaveCSS('animation-name', 'none');
    const items = page.locator(track + ' > :visible');
    await expect(items).toHaveCount(count);
    expect(await items.evaluateAll(elements => elements.every(el => {
      const rect = el.getBoundingClientRect();
      return rect.left >= 0 && rect.right <= window.innerWidth;
    }))).toBe(true);
  }
  await expect(page.locator('.process-step-card')).toHaveCount(5);
  const heroSize = await page.locator('.hero-title').evaluate(el => parseFloat(getComputedStyle(el).fontSize));
  const headingSize = await page.locator('#ndh-services-title').evaluate(el => parseFloat(getComputedStyle(el).fontSize));
  expect(heroSize).toBeGreaterThan(headingSize);
});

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

test('service cards stay on the homepage and only the plus buttons start inquiries', async ({ page }) => {
  await page.goto('/index.html#services');
  const cards = page.locator('#services .ndh-service');
  await expect(cards).toHaveCount(5);
  await expect(cards.locator('a, [role="link"]')).toHaveCount(0);
  for (const card of await cards.all()) {
    await card.click();
    await expect(page).toHaveURL('/index.html#services');
    await expect(page.locator('#contact-service')).toHaveValue('');
  }
  for (const service of ['web-dev', 'brand-design', 'video-editing', 'social-growth', 'content-creation']) {
    await cards.locator('button[data-service="' + service + '"]').click();
    await expect(page.locator('#contact-service')).toHaveValue(service);
    await expect(page.locator('#contact-name')).toBeFocused();
  }
});

for (const [filter, count] of Object.entries(footerFilters)) {
  test(filter + ' footer service opens matching Works projects', async ({ page }) => {
    await page.goto('/index.html');
    await page.locator('footer a[href="works.html?filter=' + filter + '"]').click();
    await expect(page).toHaveURL('/works.html?filter=' + filter);
    await expect(page.locator('.works-filters [aria-pressed="true"]')).toHaveAttribute('data-filter', filter);
    const visible = page.locator('#portfolio-grid .portfolio-card:visible');
    await expect(visible).toHaveCount(count);
    await expect(visible.and(page.locator('[data-category~="' + filter + '"]'))).toHaveCount(count);
    await page.locator('.works-filters [data-filter="all"]').click();
    await expect(visible).toHaveCount(8);
    await expect(page).toHaveURL('/works.html');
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
      await expect(page.locator('#mobile-close-btn')).toBeFocused();
      if (method === 'close') await page.locator('#mobile-close-btn').click();
      if (method === 'escape') await page.keyboard.press('Escape');
      if (method === 'backdrop') await page.locator('#mobile-backdrop').click({ position: { x: 1, y: 100 } });
      if (method === 'link') await page.locator('.mobile-nav-link[href="#services"]').click();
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

test('Works opens from the menu and the homepage call to action', async ({ page }) => {
  await page.goto('/index.html');
  const mobile = page.viewportSize().width < 960;
  if (mobile) await page.locator('#menu-toggle-btn').click();
  const menu = mobile ? '.mobile-nav-links' : '.nav-links';
  await page.locator(menu + ' a[href="works.html"]').click();
  await expect(page).toHaveURL('/works.html');
  await expect(page.locator(menu + ' [aria-current="page"]')).toContainText('Works');
  await expect(page.locator('#portfolio-grid article:visible')).toHaveCount(8);
  await page.goBack();
  await expect(page.locator('#preloader')).toBeHidden();
  await page.locator('.hero-ctas').evaluate(el => Promise.all(el.getAnimations().map(animation => animation.finished)));
  await page.getByRole('link', { name: 'See Our Work' }).click();
  await expect(page).toHaveURL('/works.html');
  await expect(page.locator('[data-filter="all"]')).toHaveAttribute('aria-pressed', 'true');
});

test('Works filters show distinct projects and preserve the selection after closing details', async ({ page }) => {
  await page.goto('/works.html');
  const cards = page.locator('#portfolio-grid .portfolio-card:visible');
  const titles = cards.locator('.portfolio-card-title');
  const all = await titles.allTextContents();
  expect(new Set(all).size).toBe(8);
  const groups = [
    ['web', ['The secretflorist', 'Zaylo — Handloom Menswear', 'Aura Modern Commerce']],
    ['brand', ['Aether AI Identity & Guidelines', 'Zenith Neo-Banking App UI']],
    ['video', ['SaaS Product Launch Reel', 'NextGen AI Brand Anthem']],
    ['social', ['Organic social content campaigns']],
    ['content', ['Organic social content campaigns']],
    ['all', all],
  ];
  for (const [filter, expected] of groups) {
    const button = page.locator('[data-filter="' + filter + '"]');
    await button.focus();
    await page.keyboard.press('Enter');
    await expect(button).toHaveAttribute('aria-pressed', 'true');
    await expect(page.locator('.works-filters [aria-pressed="true"]')).toHaveCount(1);
    await expect(titles).toHaveText(expected);
    await expect(page.locator('#portfolio-count')).toHaveText(expected.length + (expected.length === 1 ? ' project' : ' projects'));
    if (filter === 'web') {
      const zaylo = cards.filter({ hasText: 'Zaylo' });
      const url = 'https://zaylo-clothing.netlify.app/';
      await expect(zaylo.locator('.works-live')).toHaveAttribute('href', url);
      const trigger = zaylo.getByRole('button', { name: 'View Case Study' });
      await trigger.click();
      await expect(page.getByRole('link', { name: 'Visit Live Website' })).toHaveAttribute('href', url);
      await page.keyboard.press('Escape');
      await expect(trigger).toBeFocused();
    }
    if (filter === 'video') {
      for (const trigger of await cards.locator('.open-video-modal').all()) {
        await trigger.click();
        await expect(page.locator('.reel-availability')).toBeVisible();
        await page.keyboard.press('Escape');
      }
    }
    await expect(titles).toHaveText(expected);
    await expect(page).toHaveURL('/works.html');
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
  const zayloUrl = 'https://zaylo-clothing.netlify.app/';
  await page.goto('/web-development.html');
  const project = page.locator('#portfolio-grid .portfolio-card').nth(1);
  await expect(project.locator('.portfolio-card-title')).toHaveText('Zaylo — Handloom Menswear');
  await expect(project.locator('img')).toHaveAttribute('src', 'assets/zaylo-workshop-hero.jpg');
  await expect(project.locator('a[title="Visit Zaylo Live Site"]')).toHaveAttribute(
    'href',
    zayloUrl
  );
  await project.getByRole('button', { name: 'View Case Study' }).click();
  const caseStudy = page.locator('#modal-case-body');
  await expect(caseStudy).toContainText('interactive eight-piece garment selector');
  await expect(caseStudy.getByRole('link', { name: 'Visit Live Website' })).toHaveAttribute('href', zayloUrl);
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
  expect(new URL(guard.endpoint).pathname).toBe('/.netlify/functions/contact');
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
  // Two clicks in the same event loop turn must issue only one POST.
  await submit.evaluate(button => {
    button.click();
    button.click();
  });
  await expect(page.locator('#form-inline-error')).toBeVisible();
  expect(guard.submissions).toHaveLength(1);
  await expect(page.locator('#contact-message')).toHaveValue('Synthetic test enquiry only.');
  guard.status = 200;
  guard.receipt = { ok: true, submissionId: 'wrong-id' };
  await submit.click();
  await expect(page.locator('#form-inline-error')).toBeVisible();
  await expect(page.locator('#form-success-message')).toBeHidden();
  await expect(page.locator('#toast')).not.toHaveClass(/show/);
  guard.receipt = null;
  await submit.click();
  await expect(page.locator('#form-success-message')).toBeVisible();
  await expect(page.locator('#toast.show')).toHaveText('Response submitted successfully!');
  expect(guard.submissions).toHaveLength(3);
  const submissionId = new URLSearchParams(guard.submissions[0]).get('submissionId');
  expect(submissionId).toMatch(/^[\da-f-]{36}$/);
  for (const payload of guard.submissions) {
    expect(Object.fromEntries(new URLSearchParams(payload))).toEqual({
      name: 'Browser Test', email: 'test@example.invalid', service: 'web-dev',
      message: 'Synthetic test enquiry only.', submissionId, 'bot-field': ''
    });
  }
  await page.locator('#reset-form-btn').click();
  await expect(page.locator('#contact-email')).toHaveValue('');
  await expect(submit).toBeVisible();
});
