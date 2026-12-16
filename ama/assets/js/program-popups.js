/* Load once through Divi Integration. The two page partials supply the links. */
(() => {
  function init() {
    const links = document.querySelectorAll('.ama-home a[data-ama-popup="video"], #ama-request-kit a[data-ama-popup="kit"], .ama-prog .prog-hero a[data-ama-popup="kit"]');
    if (!links.length || typeof HTMLDialogElement === 'undefined' ||
        !HTMLDialogElement.prototype.showModal || document.getElementById('ama-program-popup')) return;

    const dialog = document.createElement('dialog');
    dialog.id = 'ama-program-popup';
    dialog.setAttribute('aria-labelledby', 'ama-popup-title');
    dialog.innerHTML = `
      <div class="ama-popup-head">
        <h2 id="ama-popup-title"></h2>
        <button type="button" class="ama-popup-close" aria-label="Close popup" autofocus>&times;</button>
      </div>
      <div class="ama-popup-content"></div>
    `;
    const style = document.createElement('style');
    style.textContent = `
      html:has(#ama-program-popup[open]) { overflow: hidden; }
      #ama-program-popup {
        position: fixed; inset: 0; margin: auto; padding: 0; box-sizing: border-box;
        width: min(960px, calc(100% - 24px)); max-width: none; max-height: 92vh;
        max-height: 92dvh; overflow: hidden; color: #3d3d58; background: white;
        border: 0; border-radius: 18px; box-shadow: 0 20px 80px rgba(23,24,44,.36);
      }
      #ama-program-popup::backdrop { background: rgba(21,22,42,.8); }
      #ama-program-popup .ama-popup-head {
        display: flex; justify-content: space-between; align-items: center;
        gap: 12px; padding: 8px 12px 8px 20px; box-sizing: border-box;
      }
      #ama-popup-title {
        margin: 0; padding: 0; color: #3d3d58; text-transform: none; letter-spacing: normal;
        font: 600 clamp(16px, 3.5vw, 22px)/1.2 Faustina, Georgia, serif;
      }
      #ama-program-popup .ama-popup-close {
        flex: 0 0 44px; width: 44px; height: 44px; padding: 0;
        display: grid; place-items: center; border: 0; border-radius: 50%;
        cursor: pointer; background: #f0f0f8; color: #494d81; font: 32px/1 Arial, sans-serif;
      }
      #ama-program-popup .ama-popup-close:hover { background: #e1e2f1; }
      #ama-program-popup .ama-popup-close:focus-visible { outline: 3px solid #52568c; }
      #ama-program-popup iframe {
        display: block; position: static; width: 100%; height: auto; aspect-ratio: 16/9;
        max-height: calc(90vh - 76px); max-height: calc(90dvh - 76px); border: 0;
      }
      #ama-program-popup[data-kind="portrait"] { width: min(420px, calc(100% - 24px)); }
      #ama-program-popup[data-kind="portrait"] iframe { aspect-ratio: 9/16; }
      #ama-program-popup[data-kind="kit"] { width: min(610px, calc(100% - 24px)); }
      #ama-program-popup[data-kind="kit"] iframe { aspect-ratio: auto; height: 76vh; height: 76dvh; }
      #ama-program-popup[data-kind="kit"] .ama-popup-content { padding: 0 16px 8px; }
    `;
    document.head.append(style);
    document.body.append(dialog);

    const content = dialog.querySelector('.ama-popup-content');
    const heading = dialog.querySelector('h2');
    const close = dialog.querySelector('button');
    let opener;
    let kitFrame;

    function makeFrame(src, title, video) {
      const frame = document.createElement('iframe');
      frame.title = title;
      if (video) {
        frame.allow = 'autoplay; encrypted-media; fullscreen; picture-in-picture';
        frame.allowFullscreen = true;
        frame.referrerPolicy = 'strict-origin-when-cross-origin';
      }
      frame.src = src;
      return frame;
    }

    for (const link of links) {
      const kit = link.dataset.amaPopup === 'kit';
      const url = new URL(link.href);
      const short = url.pathname.startsWith('/shorts/');
      const id = short ? url.pathname.slice('/shorts/'.length) : url.searchParams.get('v');
      if (kit && link.href !== 'https://ameliamolloysangels.dm.networkforgood.com/forms/289833?iframe=1') continue;
      if (!kit && (url.origin !== 'https://www.youtube.com' || !id || !/^[\w-]{11}$/.test(id))) continue;
      const title = kit ? 'Request a Comfort Kit' : link.querySelector('.title').textContent;
      link.setAttribute('aria-haspopup', 'dialog');
      link.setAttribute('aria-controls', dialog.id);
      link.addEventListener('click', event => {
        if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || event.button !== 0) return;
        event.preventDefault();
        opener = link;
        heading.textContent = title;
        dialog.dataset.kind = kit ? 'kit' : short ? 'portrait' : 'video';
        dialog.showModal();
        if (kit) {
          if (!kitFrame) {
            kitFrame = makeFrame(link.href, title, false);
            content.append(kitFrame);
          }
        } else {
          content.replaceChildren(makeFrame('https://www.youtube-nocookie.com/embed/' + id + '?autoplay=1&playsinline=1&rel=0', title, true));
        }
        close.focus({ preventScroll: true });
      });
    }
    close.addEventListener('click', () => dialog.close());
    dialog.addEventListener('click', event => {
      if (event.target !== dialog) return;
      const r = dialog.getBoundingClientRect();
      if (event.clientX < r.left || event.clientX > r.right || event.clientY < r.top || event.clientY > r.bottom) dialog.close();
    });
    dialog.addEventListener('close', () => {
      if (dialog.dataset.kind !== 'kit') content.replaceChildren();
      opener?.focus({ preventScroll: true });
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init, { once: true });
  else init();
})();
