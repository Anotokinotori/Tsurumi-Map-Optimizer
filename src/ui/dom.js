// 小さな DOM ヘルパー。innerHTML を使わず、テキストは常にテキストノードとして入れる。

/**
 * @param {string} tag 'div.class1.class2'
 * @param {Record<string, any>|null} [attrs]
 * @param {...(Node|string|number|null|false|undefined|Array)} children
 */
export function h(tag, attrs, ...children) {
  const [name, ...classes] = tag.split('.');
  const el = document.createElement(name);
  if (classes.length) el.className = classes.join(' ');
  for (const [k, v] of Object.entries(attrs ?? {})) {
    if (v === null || v === undefined || v === false) continue;
    if (k.startsWith('on')) el.addEventListener(k.slice(2).toLowerCase(), v);
    else if (k === 'class') el.className += ` ${v}`;
    else if (k === 'style' && typeof v === 'object') Object.assign(el.style, v);
    else if (k === 'dataset') Object.assign(el.dataset, v);
    else if (v === true) el.setAttribute(k, '');
    else el.setAttribute(k, String(v));
  }
  append(el, children);
  return el;
}

function append(el, children) {
  for (const c of children) {
    if (c === null || c === undefined || c === false) continue;
    if (Array.isArray(c)) append(el, c);
    else el.append(c instanceof Node ? c : String(c));
  }
}

let toastTimer;
export function toast(message) {
  const el = document.getElementById('toast');
  el.textContent = message;
  el.classList.add('is-shown');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('is-shown'), 2600);
}

export async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    const ta = h('textarea', { style: { position: 'fixed', opacity: '0' } });
    ta.value = text;
    document.body.append(ta);
    ta.select();
    const ok = document.execCommand('copy');
    ta.remove();
    return ok;
  }
}

/** A/B/C/どれでもよい のセグメントボタン */
export function segmented({ value, options, label, onChange, size }) {
  return h(
    'div.seg',
    { role: 'radiogroup', 'aria-label': label, class: size ? `seg--${size}` : null },
    options.map((opt) =>
      h(
        'button',
        {
          type: 'button',
          role: 'radio',
          'aria-checked': String(opt.value === value),
          class: `seg__opt seg__opt--${opt.tone ?? opt.value}`,
          title: opt.title,
          'data-focus-key': `${label}:${opt.value}`,
          onclick: () => onChange(opt.value),
        },
        opt.label,
      ),
    ),
  );
}

/** 再描画の前後でフォーカスを保つ（data-focus-key が同じ要素へ戻す） */
export function preserveFocus(root, render) {
  const key = root.contains(document.activeElement) ? document.activeElement?.dataset?.focusKey : null;
  render();
  if (key) root.querySelector(`[data-focus-key="${CSS.escape(key)}"]`)?.focus();
}
