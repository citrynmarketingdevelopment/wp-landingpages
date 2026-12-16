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
      #ama-program-popup:not([data-kind="kit"]) { overflow: visible; }
      #ama-program-popup:not([data-kind="kit"]) .ama-popup-content {
        position: relative; width: 100%; aspect-ratio: 16/9; background: black;
        max-height: calc(90vh - 76px); max-height: calc(90dvh - 76px);
        clip-path: inset(0 round 0 0 18px 18px);
      }
      #ama-program-popup:not([data-kind="kit"]) iframe {
        position: absolute; top: 0; left: 0;
        width: var(--ama-player-size, 100%); height: var(--ama-player-size, 100%);
        max-width: none; max-height: none;
      }
      #ama-program-popup[data-kind="portrait"] {
        width: min(420px, calc(100% - 24px), calc((90dvh - 76px) * 9 / 16));
      }
      #ama-program-popup[data-kind="portrait"] .ama-popup-content { aspect-ratio: 9/16; }
      @media (max-width: 600px) {
        #ama-program-popup[data-kind="video"] { width: calc(100% - 12px); }
      }
      #ama-program-popup[data-expanded-player] {
        inset: 0 auto auto 0; margin: 0; width: var(--ama-screen-width); height: var(--ama-screen-height);
        max-height: none; border-radius: 0; background: #11121b; color: white;
      }
      #ama-program-popup[data-expanded-player] .ama-popup-content {
        position: absolute; top: 0; left: 0;
        width: calc(100% - var(--ama-control-space)); height: calc(100% - var(--ama-control-space));
        max-height: none; clip-path: none; mask-image: linear-gradient(black, black);
      }
      #ama-program-popup[data-expanded-player] .ama-popup-head {
        position: absolute; inset: 0; z-index: 1; padding: 0; pointer-events: none;
      }
      #ama-program-popup[data-expanded-player] #ama-popup-title {
        position: absolute; left: 14px; bottom: 12px; color: white; zoom: var(--ama-control-zoom);
      }
      #ama-program-popup[data-expanded-player] .ama-popup-close {
        position: absolute; top: 4px; right: 4px; pointer-events: auto; zoom: var(--ama-control-zoom);
      }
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
    let openerScroll;
    let kitFrame;
    let restoreViewport;

    const playerOrigin = 'https://www.youtube-nocookie.com';
    function fitUndersizedPlayer(frame, ratio) {
      const visibleArea = window.visualViewport;
      if (!visibleArea || visibleArea.scale !== 1 || restoreViewport) return;
      const viewport = Array.from(document.querySelectorAll('meta[name="viewport"]')).pop();
      if (!viewport) return;
      const originalViewport = viewport.content;
      function fit() {
        const width = Math.round(visibleArea.width);
        const height = Math.round(visibleArea.height);
        const viewportContent = 'width=' + Math.ceil(width * ratio) + ',initial-scale=1,maximum-scale=1';
        dialog.style.setProperty('--ama-screen-width', width + 'px');
        dialog.style.setProperty('--ama-screen-height', height + 'px');
        dialog.style.setProperty('--ama-control-space', 52 / visibleArea.scale + 'px');
        dialog.style.setProperty('--ama-control-zoom', 1 / visibleArea.scale);
        if (viewport.content !== viewportContent) viewport.content = viewportContent;
      }
      frame.style.setProperty('--ama-player-size', ratio * 100 + '%');
      // A density-mismatched embedded frame needs both paint and touch coordinates
      // relative to the viewport origin. Keep the close button outside its surface.
      dialog.setAttribute('data-expanded-player', '');
      fit();
      visibleArea.addEventListener('resize', fit);
      restoreViewport = () => {
        visibleArea.removeEventListener('resize', fit);
        viewport.content = originalViewport;
        dialog.removeAttribute('data-expanded-player');
        dialog.style.removeProperty('--ama-screen-width');
        dialog.style.removeProperty('--ama-screen-height');
        dialog.style.removeProperty('--ama-control-space');
        dialog.style.removeProperty('--ama-control-zoom');
        window.scrollTo(openerScroll);
      };
    }

    window.addEventListener('message', event => {
      if (!dialog.open || event.origin !== playerOrigin || typeof event.data !== 'string') return;
      const frame = content.querySelector('iframe');
      if (!frame || event.source !== frame.contentWindow) return;
      let message;
      try { message = JSON.parse(event.data); } catch { return; }
      const size = message?.info?.size;
      if (message?.event !== 'initialDelivery' || !(size?.width > 0 && size.height > 0)) return;

      // Some mobile displays give the embedded player a fraction of its host's viewport.
      // Adjust only when YouTube reports the same shortfall in both dimensions.
      const widthRatio = content.clientWidth / size.width;
      const heightRatio = content.clientHeight / size.height;
      if (widthRatio > 1.15 && widthRatio <= 5 && Math.abs(widthRatio - heightRatio) < 0.08) {
        const ratio = Math.abs(widthRatio - window.devicePixelRatio) < 0.025 ? window.devicePixelRatio : widthRatio;
        fitUndersizedPlayer(frame, ratio);
      }
    });

    function makeFrame(src, title, video) {
      const frame = document.createElement('iframe');
      frame.title = title;
      if (video) {
        frame.id = 'ama-popup-video';
        frame.allow = 'autoplay; encrypted-media; fullscreen; picture-in-picture';
        frame.allowFullscreen = true;
        frame.referrerPolicy = 'strict-origin-when-cross-origin';
        frame.addEventListener('load', () => {
          frame.contentWindow?.postMessage(JSON.stringify({
            event: 'listening', id: frame.id, channel: 'widget'
          }), playerOrigin);
        }, { once: true });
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
        openerScroll = { left: window.scrollX, top: window.scrollY, behavior: 'instant' };
        heading.textContent = title;
        dialog.dataset.kind = kit ? 'kit' : short ? 'portrait' : 'video';
        dialog.showModal();
        if (kit) {
          if (!kitFrame) {
            kitFrame = makeFrame(link.href, title, false);
            content.append(kitFrame);
          }
        } else {
          const embed = new URL('/embed/' + id, playerOrigin);
          embed.search = new URLSearchParams({ autoplay: '1', playsinline: '1', rel: '0', enablejsapi: '1' });
          if (location.protocol === 'https:' || location.protocol === 'http:') embed.searchParams.set('origin', location.origin);
          content.replaceChildren(makeFrame(embed.href, title, true));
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
      if (restoreViewport) {
        restoreViewport();
        restoreViewport = null;
      }
      opener?.focus({ preventScroll: true });
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init, { once: true });
  else init();
})();
