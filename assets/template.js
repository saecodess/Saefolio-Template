(() => {
  const config = window.PORTFOLIO_CONFIG;
  if (!config) return;
  const text = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  while (text.nextNode()) {
    const node = text.currentNode;
    if (node.parentElement.closest('script, style')) continue;
    node.nodeValue = node.nodeValue
      .replaceAll('Your Name', config.name)
      .replaceAll('Your city, Country', config.location)
      .replaceAll('hello@example.com', config.email);
  }
  document.title = document.title.replaceAll('Your Name', config.name);
  for (const element of document.querySelectorAll('[aria-label], [title], [alt]')) {
    for (const attribute of ['aria-label', 'title', 'alt']) {
      if (element.hasAttribute(attribute)) element.setAttribute(attribute, element.getAttribute(attribute).replaceAll('Your Name', config.name));
    }
  }
  for (const meta of document.querySelectorAll('meta[content]')) {
    meta.content = meta.content.replaceAll('Your Name', config.name).replaceAll('Your city, Country', config.location);
  }
  for (const el of document.querySelectorAll('.brand-text, .preloader-title')) {
    el.replaceChildren(document.createTextNode(config.brand.first));
    const accent = document.createElement('span');
    accent.className = 'brand-accent';
    accent.textContent = config.brand.last;
    el.append(accent);
  }
  for (const el of document.querySelectorAll('.brand-mark, .preloader-mark')) el.textContent = config.brand.initial;
  const heading = document.querySelector('#hero-title');
  if (heading) {
    const accent = document.createElement('span');
    accent.className = 'accent';
    accent.textContent = config.brand.last;
    heading.replaceChildren(document.createTextNode(config.brand.first + ' '), accent);
  }
  const lead = document.querySelector('.hero-lead');
  if (lead) lead.textContent = config.headline;
  for (const img of document.querySelectorAll('img[src="assets/avatar.svg"]')) img.src = config.portrait;
  for (const source of document.querySelectorAll('source[srcset="assets/avatar.svg"]')) source.srcset = config.portrait;
  for (const img of document.querySelectorAll('img[src="assets/banner.svg"]')) img.src = config.banner;
  for (const el of document.querySelectorAll('a[href^="mailto:"]')) {
    el.href = 'mailto:' + config.email;
    if (el.textContent.includes('hello@example.com')) el.textContent = config.email;
  }
  const form = document.querySelector('#contact-form');
  if (form) {
    form.action = 'https://formsubmit.co/' + encodeURIComponent(config.email);
    form.addEventListener('submit', event => {
      if (!config.contactEnabled || config.email.endsWith('@example.com')) {
        event.preventDefault();
        event.stopImmediatePropagation();
        const status = document.querySelector('#form-status');
        status.hidden = false;
        document.querySelector('#form-status-text').textContent = 'This is a template preview. Configure your contact email before sending messages.';
      }
    }, true);
  }
  for (const [network, social] of Object.entries(config.socials)) {
    const prefix = {github:'https://github.com/yourhandle',instagram:'https://instagram.com/yourhandle',discord:'https://example.com/discord'}[network];
    for (const link of document.querySelectorAll('a[href="' + prefix + '"]')) {
      link.href = social.url;
      if (link.hasAttribute('aria-label')) link.setAttribute('aria-label', network + ' ' + social.username);
      const copy = document.createTreeWalker(link, NodeFilter.SHOW_TEXT);
      while (copy.nextNode()) copy.currentNode.nodeValue = copy.currentNode.nodeValue
        .replaceAll('@yourhandle', social.username)
        .replaceAll('github.com/yourhandle', social.url.replace(/^https?:\/\//, ''));
      if (link.textContent.includes('@yourhandle')) {
        for (const child of link.querySelectorAll('strong')) child.textContent = social.username;
      }
    }
  }
  const discordName = document.querySelector('#discord-name');
  if (discordName) discordName.textContent = config.socials.discord.username;
  const caption = document.querySelector('.portrait-caption span');
  if (caption) caption.textContent = config.socials.discord.username;
  const watermark = document.querySelector('.comms-watermark');
  if (watermark) watermark.textContent = config.socials.discord.username;
  for (const meta of document.querySelectorAll('meta[property="og:image"]')) meta.content = config.portrait;
  for (const input of document.querySelectorAll('input[name="_subject"]')) input.value = 'New portfolio inquiry for ' + config.name;
  for (const [key, project] of Object.entries(config.projectsModalData)) {
    const card = document.getElementById('work-' + key);
    if (!card) continue;
    card.querySelector('h3').textContent = project.title;
    card.querySelector('.minimal-desc').textContent = project.summary;
    const stack = card.querySelector('.project-stack');
    if (stack) stack.textContent = project.tech.join(' · ');
    for (const img of card.querySelectorAll('.minimal-media img')) {
      img.src = project.banner;
      img.alt = project.bannerAlt;
    }
  }
})();
