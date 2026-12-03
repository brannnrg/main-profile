/**
 * Ergi Gibrani — Dribbble Motion-UI & Kinetic Interaction Engine (?v=9)
 * 1. Neon Lime Preloader + Staggered Hero Entrance
 * 2. Live Mojokerto (WIB) Clock & Top Scroll Progress Bar
 * 3. Fixed 2-Side Adaptive Header + Fullscreen Deep Olive Overlay + Active Squiggle
 * 4. Interactive 60fps Canvas Magnetic Dot-Wave Field in Hero (auto-pauses offscreen)
 * 5. Spring-Lerped Hero Visor Mask + Touch-Drag + 3D Tilt + "TAP TO LOCK"
 * 6. Contextual Smart Cursor Pill (VIEW / SCAN / GO) + Card Spotlight + Magnetic Buttons
 * 7. Kinetic Text Scramble on Hover (Telemetry Feel)
 * 8. Scroll-Velocity Kinetic Skew + Opposing Marquees + Smooth Color-Shifting Timeline
 * 9. Block-Wipe 4-Direction Reveals, Stacked->Spread 7-Card Deck & Sliding Segmented Filter Pill
 * 10. Spring Morphing Project Spec Modal + Seamless Page Curtain Transition
 */
(function () {
    var reducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var finePointer = window.matchMedia && window.matchMedia('(pointer: fine)').matches;

    // 1. Preloader clear + Hero entrance trigger
    var preloader = document.getElementById('preloader');
    function finishPreloader() {
        if (preloader && !preloader.classList.contains('done')) {
            preloader.classList.add('done');
        }
        document.body.classList.add('hero-ready');
    }
    if (preloader) {
        window.addEventListener('load', function () { setTimeout(finishPreloader, 340); });
        setTimeout(finishPreloader, 950);
    } else {
        document.body.classList.add('hero-ready');
    }

    // 2. Live Mojokerto (WIB) Clock
    var clockEl = document.getElementById('liveClock');
    function tickClock() {
        if (!clockEl) return;
        try {
            var f = new Intl.DateTimeFormat('id-ID', {
                timeZone: 'Asia/Jakarta',
                hour: '2-digit',
                minute: '2-digit',
                second: '2-digit',
                hour12: false
            });
            clockEl.textContent = f.format(new Date()).replace(/\./g, ':') + ' WIB';
        } catch (e) {
            clockEl.textContent = 'MOJOKERTO // ONLINE';
        }
    }
    tickClock();
    setInterval(tickClock, 1000);

    // 3. Fullscreen Menu Overlay Toggle + Dynamic Active Squiggle Tracker
    var menuBtn = document.getElementById('menuToggle');
    var overlay = document.getElementById('navOverlay');
    var overlayLinks = overlay ? overlay.querySelectorAll('.overlay-link[data-nav-target]') : [];

    function setActiveNav(targetId) {
        overlayLinks.forEach(function (link) {
            link.classList.toggle('is-active', link.getAttribute('data-nav-target') === targetId);
        });
    }

    function syncActiveNavFromScroll() {
        var ids = ['contact', 'archive', 'journey', 'top'];
        var vh = window.innerHeight || 900;
        for (var i = 0; i < ids.length; i++) {
            var el = document.getElementById(ids[i]);
            if (el && el.getBoundingClientRect().top <= vh * 0.45) {
                setActiveNav(ids[i]);
                return;
            }
        }
        setActiveNav('top');
    }

    function setMenu(open) {
        if (!menuBtn || !overlay) return;
        if (open) syncActiveNavFromScroll();
        menuBtn.classList.toggle('is-open', open);
        overlay.classList.toggle('is-open', open);
        document.body.classList.toggle('menu-open', open);
        menuBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
        document.body.style.overflow = open ? 'hidden' : '';
    }
    if (menuBtn && overlay) {
        menuBtn.addEventListener('click', function () {
            setMenu(!overlay.classList.contains('is-open'));
        });
        overlayLinks.forEach(function (a) {
            a.addEventListener('click', function () {
                setActiveNav(a.getAttribute('data-nav-target'));
                setMenu(false);
            });
        });
        overlay.querySelectorAll('.overlay-socials a').forEach(function (a) {
            a.addEventListener('click', function () { setMenu(false); });
        });
        document.addEventListener('keydown', function (e) {
            if (e.key === 'Escape') setMenu(false);
        });
    }

    // 4. Interactive 60fps Canvas Magnetic Dot-Wave Field in Hero
    var heroStage = document.getElementById('top');
    var heroCanvas = document.getElementById('heroCanvas');
    if (heroCanvas && heroStage && !reducedMotion) {
        var ctx = heroCanvas.getContext('2d');
        var cw = 0, ch = 0, dpr = Math.min(window.devicePixelRatio || 1, 2);
        var pointerX = -9999, pointerY = -9999;
        var heroVisible = true;

        function resizeCanvas() {
            var rect = heroStage.getBoundingClientRect();
            cw = Math.max(1, rect.width);
            ch = Math.max(1, rect.height);
            heroCanvas.width = Math.round(cw * dpr);
            heroCanvas.height = Math.round(ch * dpr);
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        }
        resizeCanvas();
        window.addEventListener('resize', resizeCanvas, { passive: true });

        heroStage.addEventListener('mousemove', function (e) {
            var r = heroStage.getBoundingClientRect();
            pointerX = e.clientX - r.left;
            pointerY = e.clientY - r.top;
        }, { passive: true });
        heroStage.addEventListener('mouseleave', function () {
            pointerX = -9999;
            pointerY = -9999;
        });

        if ('IntersectionObserver' in window) {
            new IntersectionObserver(function (entries) {
                heroVisible = entries[0] ? entries[0].isIntersecting : true;
            }, { threshold: 0.01 }).observe(heroStage);
        }

        var startTime = performance.now();
        (function renderHeroField(now) {
            if (heroVisible && ctx) {
                var t = (now - startTime) * 0.0012;
                ctx.clearRect(0, 0, cw, ch);

                var spacing = cw < 640 ? 44 : 52;
                var cols = Math.ceil(cw / spacing) + 1;
                var rows = Math.ceil(ch / spacing) + 1;
                var influence = cw < 640 ? 110 : 175;

                for (var gy = 0; gy < rows; gy++) {
                    for (var gx = 0; gx < cols; gx++) {
                        var bx = gx * spacing;
                        var by = gy * spacing;

                        // Gentle autonomous organic breathing wave
                        var wave = Math.sin(gx * 0.45 + t) * Math.cos(gy * 0.45 - t * 0.8) * 5;
                        var px = bx + wave;
                        var py = by + Math.sin(gx * 0.35 - t) * 4;

                        var dx = px - pointerX;
                        var dy = py - pointerY;
                        var dist = Math.sqrt(dx * dx + dy * dy);
                        var strength = dist < influence ? (1 - dist / influence) : 0;

                        if (strength > 0) {
                            var push = strength * strength * 22;
                            var angle = Math.atan2(dy, dx);
                            px += Math.cos(angle) * push;
                            py += Math.sin(angle) * push;

                            // Subtle lime kinetic connector toward cursor
                            if (strength > 0.35) {
                                ctx.beginPath();
                                ctx.moveTo(px, py);
                                ctx.lineTo(pointerX, pointerY);
                                ctx.strokeStyle = 'rgba(166, 184, 70, ' + ((strength - 0.35) * 0.36).toFixed(3) + ')';
                                ctx.lineWidth = 1;
                                ctx.stroke();
                            }
                        }

                        var radius = 1.35 + strength * 2.8;
                        ctx.beginPath();
                        ctx.arc(px, py, radius, 0, Math.PI * 2);
                        ctx.fillStyle = strength > 0.25
                            ? 'rgba(17, 18, 14, ' + (0.25 + strength * 0.65).toFixed(2) + ')'
                            : 'rgba(17, 18, 14, 0.14)';
                        ctx.fill();

                        if (strength > 0.52) {
                            ctx.beginPath();
                            ctx.arc(px, py, radius + 3.2, 0, Math.PI * 2);
                            ctx.strokeStyle = 'rgba(210, 255, 0, ' + (strength * 0.7).toFixed(2) + ')';
                            ctx.lineWidth = 1.2;
                            ctx.stroke();
                        }
                    }
                }
            }
            window.requestAnimationFrame(renderHeroField);
        })(startTime);
    }

    // 5. Spring-Lerped Hero Visor Mask + 3D Tilt + Living Topo Wallpaper + "TAP TO LOCK"
    var heroBox = document.getElementById('heroCenter');
    var heroReveal = document.getElementById('heroReveal');
    var lockBtn = document.getElementById('tapLock');
    var isLocked = false;

    var lensTargetX = 50, lensTargetY = 48, lensCurX = 50, lensCurY = 48;

    if (heroStage && !reducedMotion) {
        var curX = 0, curY = 0, tgtX = 0, tgtY = 0;
        heroStage.addEventListener('mousemove', function (e) {
            var r = heroStage.getBoundingClientRect();
            var rx = (e.clientX - r.left) / r.width;
            var ry = (e.clientY - r.top) / r.height;
            tgtX = (0.5 - rx) * 68;
            tgtY = (0.5 - ry) * 48;
            heroStage.style.setProperty('--hlx', (rx * 100).toFixed(1) + '%');
            heroStage.style.setProperty('--hly', (ry * 100).toFixed(1) + '%');
        }, { passive: true });

        (function animateTopoAndLens() {
            curX += (tgtX - curX) * 0.08;
            curY += (tgtY - curY) * 0.08;
            heroStage.style.setProperty('--hpx', curX.toFixed(2) + 'px');
            heroStage.style.setProperty('--hpy', curY.toFixed(2) + 'px');

            if (heroReveal && !isLocked) {
                lensCurX += (lensTargetX - lensCurX) * 0.16;
                lensCurY += (lensTargetY - lensCurY) * 0.16;
                heroReveal.style.setProperty('--mx', lensCurX.toFixed(2) + '%');
                heroReveal.style.setProperty('--my', lensCurY.toFixed(2) + '%');
            }
            window.requestAnimationFrame(animateTopoAndLens);
        })();
    }

    function updateHeroLens(clientX, clientY, applyTilt) {
        if (!heroBox || !heroReveal || isLocked) return;
        var r = heroBox.getBoundingClientRect();
        var nx = Math.min(1, Math.max(0, (clientX - r.left) / r.width));
        var ny = Math.min(1, Math.max(0, (clientY - r.top) / r.height));
        lensTargetX = nx * 100;
        lensTargetY = ny * 100;
        if (reducedMotion) {
            heroReveal.style.setProperty('--mx', lensTargetX.toFixed(1) + '%');
            heroReveal.style.setProperty('--my', lensTargetY.toFixed(1) + '%');
        }
        heroReveal.classList.add('is-active');

        if (applyTilt && !reducedMotion) {
            var rx = (0.5 - ny) * 8.5;
            var ry = (nx - 0.5) * 8.5;
            heroBox.style.transform = 'perspective(900px) rotateX(' + rx.toFixed(2) + 'deg) rotateY(' + ry.toFixed(2) + 'deg)';
        }
    }

    function resetHeroLens() {
        if (!heroBox || !heroReveal || isLocked) return;
        heroReveal.classList.remove('is-active');
        heroBox.style.transform = '';
    }

    if (heroBox && heroReveal) {
        heroBox.addEventListener('mousemove', function (e) {
            updateHeroLens(e.clientX, e.clientY, finePointer);
        });
        heroBox.addEventListener('mouseleave', resetHeroLens);

        heroBox.addEventListener('touchstart', function (e) {
            if (e.touches[0]) updateHeroLens(e.touches[0].clientX, e.touches[0].clientY, false);
        }, { passive: true });
        heroBox.addEventListener('touchmove', function (e) {
            if (e.touches[0]) updateHeroLens(e.touches[0].clientX, e.touches[0].clientY, false);
        }, { passive: true });
        heroBox.addEventListener('touchend', function () {
            if (!isLocked) setTimeout(resetHeroLens, 350);
        });
    }

    if (lockBtn && heroReveal) {
        lockBtn.addEventListener('click', function () {
            isLocked = !isLocked;
            lockBtn.classList.toggle('is-locked', isLocked);
            heroReveal.classList.toggle('is-locked', isLocked);
            document.documentElement.classList.toggle('is-locked', isLocked);
            if (heroBox) heroBox.style.transform = '';
            var txt = lockBtn.querySelector('.lock-label');
            if (txt) txt.textContent = isLocked ? 'LOCKED' : 'TAP TO LOCK';
            if (isLocked) {
                heroReveal.style.setProperty('--mx', '50%');
                heroReveal.style.setProperty('--my', '50%');
            }
        });
    }

    // 6. Contextual Smart Cursor + Full-Page Card Spotlight & 3D Tilt + Magnetic Buttons
    if (finePointer && !reducedMotion) {
        var cDot = document.getElementById('cursorDot');
        var cRing = document.getElementById('cursorRing');
        var cLabel = document.getElementById('cursorLabel');
        if (cDot && cRing) {
            var mx = -100, my = -100, rx = -100, ry = -100;
            window.addEventListener('mousemove', function (e) {
                mx = e.clientX;
                my = e.clientY;
                cDot.style.left = mx + 'px';
                cDot.style.top = my + 'px';
                cDot.classList.add('is-visible');
                cRing.classList.add('is-visible');
            }, { passive: true });

            document.addEventListener('mouseleave', function () {
                cDot.classList.remove('is-visible');
                cRing.classList.remove('is-visible');
            });

            var hoverSelector = 'a, button, .notched-card, .collage-card, .fan-card, .champ-card-main, .portrait-card';
            document.addEventListener('mouseover', function (e) {
                var labelled = e.target.closest('[data-cursor]');
                if (labelled && cLabel) {
                    cLabel.textContent = labelled.getAttribute('data-cursor') || '';
                    cRing.classList.add('has-label');
                    cDot.classList.add('has-label');
                }
                if (e.target.closest(hoverSelector)) {
                    cDot.classList.add('is-hover');
                    cRing.classList.add('is-hover');
                }
            });
            document.addEventListener('mouseout', function (e) {
                if (e.target.closest('[data-cursor]')) {
                    cRing.classList.remove('has-label');
                    cDot.classList.remove('has-label');
                }
                if (e.target.closest(hoverSelector)) {
                    cDot.classList.remove('is-hover');
                    cRing.classList.remove('is-hover');
                }
            });

            (function animateRing() {
                rx += (mx - rx) * 0.18;
                ry += (my - ry) * 0.18;
                cRing.style.left = rx.toFixed(1) + 'px';
                cRing.style.top = ry.toFixed(1) + 'px';
                window.requestAnimationFrame(animateRing);
            })();
        }

        // Card Spotlight & 3D Tilt
        document.querySelectorAll('.notched-card, .collage-card, .portrait-card, .champ-card-main, .ln-footer-card').forEach(function (card) {
            var enableTilt = !card.classList.contains('ln-footer-card');
            card.addEventListener('mousemove', function (e) {
                var r = card.getBoundingClientRect();
                var px = ((e.clientX - r.left) / r.width) * 100;
                var py = ((e.clientY - r.top) / r.height) * 100;
                card.style.setProperty('--cx', px.toFixed(1) + '%');
                card.style.setProperty('--cy', py.toFixed(1) + '%');
                card.style.setProperty('--spot', '1');

                if (enableTilt) {
                    var tx = (0.5 - py / 100) * 6.5;
                    var ty = (px / 100 - 0.5) * 6.5;
                    card.style.transform = 'perspective(850px) rotateX(' + tx.toFixed(2) + 'deg) rotateY(' + ty.toFixed(2) + 'deg)';
                }
            }, { passive: true });

            card.addEventListener('mouseleave', function () {
                card.style.setProperty('--spot', '0');
                if (enableTilt) card.style.transform = '';
            });
        });

        // Magnetic Hover Buttons
        document.querySelectorAll('.ln-btn, .menu-btn').forEach(function (btn) {
            btn.addEventListener('mousemove', function (e) {
                var r = btn.getBoundingClientRect();
                var dx = ((e.clientX - r.left) / r.width - 0.5) * 12;
                var dy = ((e.clientY - r.top) / r.height - 0.5) * 9;
                btn.style.transform = 'translate(' + dx.toFixed(1) + 'px, ' + dy.toFixed(1) + 'px)';
            });
            btn.addEventListener('mouseleave', function () {
                btn.style.transform = '';
            });
        });

        // 7. Kinetic Telemetry Text Scramble on Button Hover
        var SCRAMBLE_CHARS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
        document.querySelectorAll('.ln-btn > span:first-child').forEach(function (label) {
            var original = label.textContent;
            var timer = null;
            label.parentElement.addEventListener('mouseenter', function () {
                if (timer) clearInterval(timer);
                var frame = 0;
                var total = original.length;
                timer = setInterval(function () {
                    frame++;
                    var out = '';
                    for (var i = 0; i < total; i++) {
                        if (original[i] === ' ' || i < frame / 1.5) {
                            out += original[i];
                        } else {
                            out += SCRAMBLE_CHARS[Math.floor(Math.random() * SCRAMBLE_CHARS.length)];
                        }
                    }
                    label.textContent = out;
                    if (frame >= total * 1.6) {
                        clearInterval(timer);
                        label.textContent = original;
                    }
                }, 22);
            });
            label.parentElement.addEventListener('mouseleave', function () {
                if (timer) clearInterval(timer);
                label.textContent = original;
            });
        });
    }

    // 8. Unified Scroll Engine + Scroll-Velocity Kinetic Skew
    var progressBar = document.getElementById('scrollProgress');
    var siteHeader = document.getElementById('siteHeader');
    var msgSec = document.getElementById('messageSec');
    var rowTop = document.getElementById('bgMarqueeTop');
    var rowBot = document.getElementById('bgMarqueeBot');
    var timelineSec = document.getElementById('timelineSec');
    var diagWord = document.getElementById('diagAccentWord');
    var champMain = document.querySelector('.champ-card-main');
    var champSide = document.querySelector('.champ-card-side');
    var themeZones = document.querySelectorAll('[data-nav-theme]');
    var skewTargets = document.querySelectorAll('.collage-stack, .hof-grid');

    function lerp(a, b, t) {
        return Math.round(a + (b - a) * t);
    }
    function blendHex(c1, c2, t) {
        return 'rgb(' + lerp(c1[0], c2[0], t) + ',' + lerp(c1[1], c2[1], t) + ',' + lerp(c1[2], c2[2], t) + ')';
    }

    var C_OLIVE = [40, 43, 30];
    var C_SAGE = [169, 171, 159];
    var C_LIGHT = [243, 244, 236];

    var lastScrollY = window.scrollY || 0;
    var skewDecayTimer = null;

    var ticking = false;
    function runScrollFrame() {
        ticking = false;
        var y = window.scrollY || document.documentElement.scrollTop;
        var vh = window.innerHeight || 900;
        var maxScroll = Math.max(1, document.documentElement.scrollHeight - vh);

        // Scroll-Velocity Kinetic Skew (subtle spring lean on fast scroll)
        if (!reducedMotion && finePointer && skewTargets.length) {
            var delta = y - lastScrollY;
            var skew = Math.max(-2.1, Math.min(2.1, delta * 0.032));
            skewTargets.forEach(function (el) {
                el.style.setProperty('--vskew', skew.toFixed(2) + 'deg');
            });
            clearTimeout(skewDecayTimer);
            skewDecayTimer = setTimeout(function () {
                skewTargets.forEach(function (el) {
                    el.style.setProperty('--vskew', '0deg');
                });
            }, 95);
        }
        lastScrollY = y;

        // Scroll progress bar
        if (progressBar) {
            progressBar.style.width = Math.min(100, (y / maxScroll) * 100).toFixed(2) + '%';
        }

        // Adaptive header & menu button theme
        if (themeZones.length) {
            var activeTheme = 'light';
            themeZones.forEach(function (sec) {
                var rect = sec.getBoundingClientRect();
                if (rect.top <= 64 && rect.bottom > 64) {
                    activeTheme = sec.getAttribute('data-nav-theme') || 'light';
                }
            });
            if (menuBtn) menuBtn.setAttribute('data-theme', activeTheme);
            if (siteHeader) siteHeader.setAttribute('data-theme', activeTheme);
        }

        // About Ergi: opposing marquees
        if (msgSec) {
            var mr = msgSec.getBoundingClientRect();
            var prog = Math.min(1, Math.max(0, (vh - mr.top) / (vh + mr.height)));
            if (!reducedMotion) {
                if (rowTop) rowTop.style.transform = 'translateX(' + (-prog * 220).toFixed(1) + 'px)';
                if (rowBot) rowBot.style.transform = 'translateX(' + ((prog - 0.5) * 220).toFixed(1) + 'px)';
            }
        }

        // Diagonal giant neon-lime script parallax behind Focus & Interests
        if (!reducedMotion && diagWord) {
            var dr = diagWord.parentElement.getBoundingClientRect();
            var dp = Math.min(1, Math.max(-1, (vh * 0.5 - dr.top) / vh));
            diagWord.style.transform = 'translate(calc(-50% + ' + (dp * 70).toFixed(1) + 'px), -50%) rotate(-10deg)';
        }

        // Flagship parallax (desktop only)
        if (!reducedMotion && window.innerWidth > 980 && champMain && champSide) {
            var cr = champMain.getBoundingClientRect();
            var cp = Math.min(1, Math.max(-1, (vh * 0.5 - cr.top) / vh));
            champMain.style.transform = 'translateY(' + (-28 + cp * 18).toFixed(1) + 'px)';
            champSide.style.transform = 'translateY(' + (cp * -16).toFixed(1) + 'px)';
        }

        // Timeline smooth background interpolation (Olive -> Sage -> Off-White)
        if (timelineSec) {
            var tr = timelineSec.getBoundingClientRect();
            var tp = Math.min(1, Math.max(0, (vh * 0.45 - tr.top) / Math.max(1, tr.height - vh * 0.35)));
            var bg = tp < 0.5
                ? blendHex(C_OLIVE, C_SAGE, tp * 2)
                : blendHex(C_SAGE, C_LIGHT, (tp - 0.5) * 2);
            timelineSec.style.setProperty('--tl-bg', bg);
            var lightZone = tp > 0.48;
            timelineSec.classList.toggle('is-light-zone', lightZone);
            timelineSec.style.setProperty('--tl-ink', lightZone ? '#11120E' : '#EAECE2');
            timelineSec.style.setProperty('--tl-muted', lightZone ? '#5A6326' : '#A6B846');
            timelineSec.setAttribute('data-nav-theme', lightZone ? 'light' : 'olive');
        }
    }

    window.addEventListener('scroll', function () {
        if (!ticking) {
            ticking = true;
            window.requestAnimationFrame(runScrollFrame);
        }
    }, { passive: true });
    runScrollFrame();

    // 9a. Block-Wipe Highlight Reveal Observer
    var wipeLines = document.querySelectorAll('.wipe-line');
    if (!reducedMotion && 'IntersectionObserver' in window) {
        wipeLines.forEach(function (el) { el.classList.add('is-armed'); });
        var wipeIO = new IntersectionObserver(function (entries) {
            entries.forEach(function (entry) {
                if (entry.isIntersecting) {
                    entry.target.classList.add('is-wiped');
                    wipeIO.unobserve(entry.target);
                }
            });
        }, { threshold: 0.08, rootMargin: '0px 0px -30px 0px' });
        wipeLines.forEach(function (el) { wipeIO.observe(el); });
    } else {
        wipeLines.forEach(function (el) { el.classList.add('is-wiped'); });
    }

    // 9b. Stacked -> Spread 7-Card Fanned Deck Observer
    var fannedDeck = document.getElementById('fannedDeck');
    if (fannedDeck) {
        fannedDeck.querySelectorAll('.fan-card').forEach(function (card, idx) {
            var dist = Math.abs(idx - 3);
            card.style.setProperty('--fd', (dist * 55) + 'ms');
        });
        if (!reducedMotion && 'IntersectionObserver' in window) {
            var deckIO = new IntersectionObserver(function (entries) {
                entries.forEach(function (entry) {
                    if (entry.isIntersecting) {
                        fannedDeck.classList.remove('is-stacked');
                        deckIO.unobserve(fannedDeck);
                    }
                });
            }, { threshold: 0.25 });
            deckIO.observe(fannedDeck);
        } else {
            fannedDeck.classList.remove('is-stacked');
        }
    }

    // 9c. Staggered Scroll Reveal Observer
    var reveals = document.querySelectorAll('.reveal');
    reveals.forEach(function (el) {
        var siblingIndex = Array.prototype.indexOf.call(el.parentNode.children, el);
        if (siblingIndex > 0 && siblingIndex < 6) {
            el.style.setProperty('--delay', (siblingIndex * 70) + 'ms');
        }
    });

    if ('IntersectionObserver' in window) {
        var io = new IntersectionObserver(function (entries) {
            entries.forEach(function (entry) {
                if (entry.isIntersecting) {
                    entry.target.classList.add('is-visible');
                    io.unobserve(entry.target);
                }
            });
        }, { threshold: 0.02, rootMargin: '0px 0px -20px 0px' });
        reveals.forEach(function (el) { io.observe(el); });
    } else {
        reveals.forEach(function (el) { el.classList.add('is-visible'); });
    }

    // 9d. Sliding Segmented Filter Pill + Spring Card Filtering (Dribbble Motion-UI)
    var filterBar = document.getElementById('hofFilters');
    var pillSlider = document.getElementById('hofPillSlider');
    var pills = document.querySelectorAll('[data-hof-filter]');
    var cards = document.querySelectorAll('[data-hof-card]');

    function moveSliderTo(pill) {
        if (!pillSlider || !filterBar || !pill) return;
        var br = filterBar.getBoundingClientRect();
        var pr = pill.getBoundingClientRect();
        pillSlider.style.width = pr.width.toFixed(1) + 'px';
        pillSlider.style.height = pr.height.toFixed(1) + 'px';
        pillSlider.style.transform = 'translate(' + (pr.left - br.left - 5).toFixed(1) + 'px, ' + (pr.top - br.top - 5).toFixed(1) + 'px)';
        pillSlider.classList.add('is-ready');
    }

    var activePill = filterBar ? filterBar.querySelector('.hof-pill.active') : null;
    if (activePill) {
        setTimeout(function () { moveSliderTo(activePill); }, 80);
        window.addEventListener('resize', function () {
            moveSliderTo(filterBar.querySelector('.hof-pill.active'));
        }, { passive: true });
    }

    pills.forEach(function (pill) {
        pill.addEventListener('click', function () {
            var cat = pill.getAttribute('data-hof-filter');
            pills.forEach(function (p) { p.classList.toggle('active', p === pill); });
            moveSliderTo(pill);

            var delayIdx = 0;
            cards.forEach(function (c) {
                var show = cat === 'ALL' || c.getAttribute('data-cat') === cat;
                c.classList.toggle('hidden', !show);
                c.classList.remove('is-filtering-in');
                if (show && !reducedMotion) {
                    void c.offsetWidth;
                    c.style.animationDelay = (delayIdx * 55) + 'ms';
                    c.classList.add('is-filtering-in');
                    delayIdx++;
                }
            });
        });
    });

    // 10. Spring Morphing Project Detail Modal (with staggered stack-tag pop-in)
    var modal = document.getElementById('projectModal');
    var modalClose = document.getElementById('modalClose');

    function closeModal() {
        if (!modal) return;
        modal.classList.remove('open');
        modal.setAttribute('aria-hidden', 'true');
    }

    document.addEventListener('click', function (e) {
        var trigger = e.target.closest('.js-open-project');
        if (!trigger || !modal) return;
        e.preventDefault();

        document.getElementById('mKode').textContent = (trigger.getAttribute('data-kode') || '') + ' · ' + (trigger.getAttribute('data-tahun') || '');
        document.getElementById('mJudul').textContent = trigger.getAttribute('data-judul') || '';
        document.getElementById('mRingkasan').textContent = trigger.getAttribute('data-ringkasan') || '';

        var stackWrap = document.getElementById('mStack');
        stackWrap.innerHTML = '';
        var tagIdx = 0;
        (trigger.getAttribute('data-stack') || '').split(',').forEach(function (item) {
            var s = item.trim();
            if (!s) return;
            var span = document.createElement('span');
            span.className = 'stack-tag';
            span.style.setProperty('--ti', String(tagIdx++));
            span.textContent = s;
            stackWrap.appendChild(span);
        });

        var liveLink = document.getElementById('mLive');
        var repoLink = document.getElementById('mRepo');
        var liveUrl = trigger.getAttribute('data-live') || '';
        var repoUrl = trigger.getAttribute('data-repo') || '';
        liveLink.style.display = liveUrl ? '' : 'none';
        if (liveUrl) liveLink.href = liveUrl;
        repoLink.style.display = repoUrl ? '' : 'none';
        if (repoUrl) repoLink.href = repoUrl;

        modal.classList.add('open');
        modal.setAttribute('aria-hidden', 'false');
    });

    if (modalClose) modalClose.addEventListener('click', closeModal);
    if (modal) {
        modal.addEventListener('click', function (e) {
            if (e.target === modal) closeModal();
        });
    }
    document.addEventListener('keydown', function (e) {
        if (e.key === 'Escape') closeModal();
    });

    // 11. Seamless Page Transition Curtain for internal links (/admin)
    var curtain = document.getElementById('pageCurtain');
    if (curtain && !reducedMotion) {
        document.addEventListener('click', function (e) {
            var a = e.target.closest('a[href]');
            if (!a) return;
            var href = a.getAttribute('href') || '';
            if (href.startsWith('/') && !href.startsWith('//') && !href.startsWith('/#') && a.target !== '_blank') {
                e.preventDefault();
                curtain.classList.add('is-leaving');
                setTimeout(function () {
                    window.location.href = href;
                }, 420);
            }
        });
    }
})();
