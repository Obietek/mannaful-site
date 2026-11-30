// Mannaful homepage interactions. Plain JavaScript: no libraries, no cookies,
// no storage, no network requests. The page still works if this file doesn't load.
(function () {
  'use strict';

  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var money = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 });
  var $ = function (id) { return document.getElementById(id); };

  // ---- Sticky header shadow ----
  var header = document.querySelector('.site-header');
  function onScroll() { header.classList.toggle('scrolled', window.scrollY > 8); }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // ---- Open the Terms dropdown when linked to /support/#terms ----
  function openFromHash() {
    var target = location.hash && document.getElementById(location.hash.slice(1));
    var details = target && target.nextElementSibling && target.nextElementSibling.nextElementSibling;
    if (details && details.tagName === 'DETAILS') details.open = true;
  }
  window.addEventListener('hashchange', openFromHash);
  openFromHash();

  // ---- Scroll reveal ----
  var reveals = document.querySelectorAll('.reveal');
  // Stagger items that share a parent (cards in a grid, steps in a row).
  reveals.forEach(function (el) {
    var siblings = Array.prototype.filter.call(el.parentElement.children, function (c) { return c.classList.contains('reveal'); });
    var index = siblings.indexOf(el);
    if (index > 0) el.style.setProperty('--delay', (index * 0.08) + 's');
  });
  if ('IntersectionObserver' in window && !reduceMotion) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) { entry.target.classList.add('in'); io.unobserve(entry.target); }
      });
    }, { threshold: 0.15, rootMargin: '0px 0px -40px 0px' });
    reveals.forEach(function (el) { io.observe(el); });
  } else {
    reveals.forEach(function (el) { el.classList.add('in'); });
  }

  // ---- Count-up number in the phone mockup ----
  function countUp(el, target, duration) {
    if (reduceMotion) { el.textContent = money.format(target); return; }
    var start = null;
    function frame(t) {
      if (start === null) start = t;
      var p = Math.min((t - start) / duration, 1);
      var eased = 1 - Math.pow(1 - p, 3);
      el.textContent = money.format(Math.round(target * eased));
      if (p < 1) requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  }
  document.querySelectorAll('[data-count]').forEach(function (el) {
    countUp(el, Number(el.getAttribute('data-count')), 1400);
  });

  // ---- Safe to Spend calculator ----
  var calc = $('calc');
  if (calc) {
    var fields = ['balance', 'bills', 'goals', 'cushion'];
    var displayed = 610;
    var tween = null;

    function animateTo(el, value) {
      if (reduceMotion) { el.textContent = money.format(value); displayed = value; return; }
      if (tween) cancelAnimationFrame(tween);
      var from = displayed, start = null;
      function frame(t) {
        if (start === null) start = t;
        var p = Math.min((t - start) / 300, 1);
        displayed = from + (value - from) * (1 - Math.pow(1 - p, 3));
        el.textContent = money.format(Math.round(displayed));
        if (p < 1) tween = requestAnimationFrame(frame);
      }
      tween = requestAnimationFrame(frame);
    }

    function updateCalc() {
      var v = {};
      fields.forEach(function (f) {
        v[f] = Number($(f).value);
        calc.querySelector('output[for="' + f + '"]').textContent = money.format(v[f]);
      });
      var days = Number(calc.querySelector('input[name="days"]:checked').value);
      var safe = v.balance - v.bills - v.goals - v.cushion;

      var safeEl = $('safe');
      animateTo(safeEl, safe);
      safeEl.classList.toggle('short', safe < 0);
      $('perday').textContent = safe >= 0
        ? 'About ' + money.format(Math.floor(safe / days)) + ' a day for the next ' + days + ' days'
        : "You'd be " + money.format(-safe) + ' short. Mannaful warns you before it happens.';

      // Stacked bar: how the balance is divided up.
      var total = Math.max(v.balance, v.bills + v.goals + v.cushion, 1);
      $('bar-bills').style.flexGrow = v.bills / total;
      $('bar-goals').style.flexGrow = v.goals / total;
      $('bar-cushion').style.flexGrow = v.cushion / total;
      $('bar-safe').style.flexGrow = Math.max(safe, 0) / total;
    }

    calc.addEventListener('input', updateCalc);
    calc.addEventListener('change', updateCalc);
    updateCalc();
  }

  // ---- Debt payoff demo ----
  var chart = $('d-chart');
  if (chart) {
    var debts = [
      // Chosen so the two strategies pay debts off in different orders.
      { name: 'Medical bill', balance: 850, apr: 0, min: 45 },
      { name: 'Store card', balance: 3200, apr: 29.99, min: 95 },
      { name: 'Car loan', balance: 6400, apr: 6.9, min: 240 },
      { name: 'Visa', balance: 9800, apr: 24.9, min: 245 }
    ];
    var monthName = new Intl.DateTimeFormat('en-US', { month: 'short', year: 'numeric' });

    // Same approach as the app: a fixed monthly budget (all minimums + extra),
    // so each paid-off debt's payment rolls into the next one.
    function simulate(strategy, extra) {
      var bal = debts.map(function (d) { return d.balance; });
      var order = debts.map(function (_, i) { return i; }).sort(function (a, b) {
        return strategy === 'avalanche'
          ? debts[b].apr - debts[a].apr
          : debts[a].balance - debts[b].balance;
      });
      var budget = debts.reduce(function (s, d) { return s + d.min; }, 0) + extra;
      var paidOff = [], interest = 0, month = 0;
      var timeline = [bal.reduce(function (s, b) { return s + b; }, 0)];

      while (bal.some(function (b) { return b > 0.005; }) && month < 600) {
        month++;
        debts.forEach(function (d, i) {
          if (bal[i] > 0) { var x = bal[i] * d.apr / 1200; bal[i] += x; interest += x; }
        });
        var left = budget;
        debts.forEach(function (d, i) {
          if (bal[i] > 0) { var p = Math.min(bal[i], d.min, left); bal[i] -= p; left -= p; }
        });
        order.forEach(function (i) {
          if (bal[i] > 0 && left > 0) { var p = Math.min(bal[i], left); bal[i] -= p; left -= p; }
        });
        debts.forEach(function (d, i) {
          if (bal[i] <= 0.005 && paidOff[i] === undefined) { bal[i] = 0; paidOff[i] = month; }
        });
        timeline.push(bal.reduce(function (s, b) { return s + b; }, 0));
      }
      return { months: month, interest: interest, paidOff: paidOff, timeline: timeline };
    }

    function addMonths(n) {
      var d = new Date();
      d.setDate(1);
      d.setMonth(d.getMonth() + n);
      return d;
    }

    function pathFor(timeline, maxMonths, maxBal) {
      var w = 600, h = 220, pad = 6;
      return timeline.map(function (b, i) {
        var x = (i / maxMonths) * w;
        var y = pad + (1 - b / maxBal) * (h - pad * 2);
        return (i ? 'L' : 'M') + x.toFixed(1) + ' ' + y.toFixed(1);
      }).join(' ');
    }

    function updateDebt() {
      var strategy = document.querySelector('input[name="strategy"]:checked').value;
      var extra = Number($('extra').value);
      document.querySelector('output[for="extra"]').textContent = money.format(extra);

      var plan = simulate(strategy, extra);
      var base = simulate(strategy, 0);
      var maxMonths = Math.max(base.months, 1);
      var maxBal = base.timeline[0];

      var line = pathFor(plan.timeline, maxMonths, maxBal);
      $('d-line').setAttribute('d', line);
      $('d-area').setAttribute('d', line + ' L' + ((plan.months / maxMonths) * 600).toFixed(1) + ' 220 L0 220 Z');
      $('d-base').setAttribute('d', pathFor(base.timeline, maxMonths, maxBal));

      $('d-date').textContent = monthName.format(addMonths(plan.months));
      $('d-interest').textContent = money.format(plan.interest);
      $('d-saved').textContent = extra > 0 ? money.format(base.interest - plan.interest) : '—';

      // Compare with the other strategy so switching modes shows the trade-off.
      var otherName = strategy === 'snowball' ? 'avalanche' : 'snowball';
      var other = simulate(otherName, extra);
      var diff = other.interest - plan.interest;
      var firstWin = Math.min.apply(null, plan.paidOff);
      var otherFirstWin = Math.min.apply(null, other.paidOff);
      var label = function (n) { return n.charAt(0).toUpperCase() + n.slice(1); };
      var text;
      if (Math.abs(diff) < 1) {
        text = 'Both strategies cost about the same here.';
      } else if (diff > 0) {
        text = label(strategy) + ' saves ' + money.format(diff) + ' in interest compared with ' + label(otherName) + '.';
      } else {
        text = label(otherName) + ' would save ' + money.format(-diff) + ' more in interest';
        text += firstWin < otherFirstWin
          ? ', but ' + label(strategy) + ' gets your first debt gone ' + (otherFirstWin - firstWin) + ' months sooner.'
          : '.';
      }
      $('d-compare').textContent = text;

      var list = debts.map(function (d, i) { return { d: d, m: plan.paidOff[i] }; })
        .sort(function (a, b) { return a.m - b.m; });
      $('d-order').innerHTML = '';
      list.forEach(function (item) {
        var li = document.createElement('li');
        li.textContent = item.d.name + ' · ' + money.format(item.d.balance) + ' · ' + item.d.apr + '%';
        var when = document.createElement('span');
        when.textContent = 'paid off ' + monthName.format(addMonths(item.m));
        li.appendChild(when);
        $('d-order').appendChild(li);
      });
    }

    document.querySelectorAll('input[name="strategy"]').forEach(function (r) { r.addEventListener('change', updateDebt); });
    $('extra').addEventListener('input', updateDebt);
    updateDebt();
  }
})();
