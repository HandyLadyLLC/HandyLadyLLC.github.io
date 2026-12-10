const BUSY_FEED_URL = 'https://script.google.com/macros/s/AKfycbyflnyueoMZ33bEue2cl33nyoQaKIuZ78L8YfsA_LTnaVbQYJOaR4Minij2Ygw-5k3tJQ/exec';

(function () {
  var ZONE = 'America/New_York';
  var OPEN_HOUR = 8;
  var CLOSE_HOUR = 23;
  var BUSY_COLOR = '#C9A6F5';
  var BUSY_TEXT = '#211E2C';
  var PHONE_QUERY = '(max-width: 700px)';

  function feedIsReady() {
    return typeof BUSY_FEED_URL === 'string'
      && BUSY_FEED_URL.indexOf('PASTE_WEB_APP_URL_HERE') === -1
      && /^https?:\/\//.test(BUSY_FEED_URL);
  }

  function phoneView() {
    return window.matchMedia(PHONE_QUERY).matches;
  }

  // Keep only the slice of a busy block that falls inside 8:00–23:00
  // Eastern. A block that runs 23:00 to 08:00 the next morning sits
  // entirely outside that window, so it does not stretch across the day.
  function clipBusy(item) {
    if (!item) return [];
    if (item.allDay === true) {
      return [{ title: 'Busy', start: item.start, end: item.end, allDay: true }];
    }
    var DateTime = window.luxon && window.luxon.DateTime;
    if (!DateTime) return [];
    var start = DateTime.fromISO(item.start, { setZone: true }).setZone(ZONE);
    var end = DateTime.fromISO(item.end, { setZone: true }).setZone(ZONE);
    if (!start.isValid || !end.isValid || end <= start) return [];

    var segments = [];
    var day = start.startOf('day');
    var lastDay = end.startOf('day');
    while (day <= lastDay) {
      var open = day.set({ hour: OPEN_HOUR, minute: 0, second: 0, millisecond: 0 });
      var close = day.set({ hour: CLOSE_HOUR, minute: 0, second: 0, millisecond: 0 });
      var segStart = start > open ? start : open;
      var segEnd = end < close ? end : close;
      if (segEnd > segStart) {
        segments.push({
          title: 'Busy',
          start: segStart.toISO(),
          end: segEnd.toISO(),
          allDay: false
        });
      }
      day = day.plus({ days: 1 });
    }
    return segments;
  }

  function labelDayClose(root) {
    var slots = root.querySelector('.fc-timegrid-slots');
    if (!slots || slots.querySelector('.schedule-close-label')) return;
    var label = document.createElement('div');
    label.className = 'schedule-close-label';
    label.textContent = '11:00pm';
    slots.appendChild(label);
  }

  function showFallback() {
    var frame = document.getElementById('schedule-fallback');
    var mount = document.getElementById('handy-calendar');
    if (frame) frame.hidden = false;
    if (mount) mount.hidden = true;
  }

  function showCalendar() {
    var frame = document.getElementById('schedule-fallback');
    var mount = document.getElementById('handy-calendar');
    if (frame) frame.hidden = true;
    if (mount) mount.hidden = false;
  }

  document.addEventListener('DOMContentLoaded', function () {
    var mount = document.getElementById('handy-calendar');
    if (!mount || !window.FullCalendar || !window.luxon || !feedIsReady()) {
      showFallback();
      return;
    }

    fetch(BUSY_FEED_URL)
      .then(function (response) {
        if (!response.ok) throw new Error('status');
        return response.json();
      })
      .then(function (data) {
        if (!data || !Array.isArray(data.busy)) throw new Error('shape');
        var events = [];
        data.busy.forEach(function (item) {
          clipBusy(item).forEach(function (segment) { events.push(segment); });
        });
        var calendar = new FullCalendar.Calendar(mount, {
          initialView: phoneView() ? 'timeGridDay' : 'timeGridWeek',
          headerToolbar: {
            left: 'prev,next today',
            center: 'title',
            right: ''
          },
          firstDay: 1,
          timeZone: ZONE,
          slotMinTime: '08:00:00',
          slotMaxTime: '23:00:00',
          slotDuration: '00:30:00',
          slotLabelInterval: '01:00:00',
          allDaySlot: events.some(function (event) { return event.allDay; }),
          height: 'auto',
          expandRows: false,
          displayEventEnd: true,
          dayHeaderFormat: { weekday: 'short', month: 'numeric', day: 'numeric' },
          slotLabelFormat: {
            hour: 'numeric',
            minute: '2-digit',
            meridiem: 'short',
            hour12: true
          },
          eventTimeFormat: {
            hour: 'numeric',
            minute: '2-digit',
            meridiem: 'short',
            hour12: true
          },
          events: events,
          eventBackgroundColor: BUSY_COLOR,
          eventBorderColor: BUSY_COLOR,
          eventTextColor: BUSY_TEXT,
          eventDisplay: 'block',
          datesSet: function () { labelDayClose(mount); }
        });
        showCalendar();
        calendar.render();
        labelDayClose(mount);

        var media = window.matchMedia(PHONE_QUERY);
        function syncView() {
          var next = media.matches ? 'timeGridDay' : 'timeGridWeek';
          if (calendar.view.type !== next) calendar.changeView(next);
        }
        if (media.addEventListener) media.addEventListener('change', syncView);
        else if (media.addListener) media.addListener(syncView);
      })
      .catch(function () {
        showFallback();
      });
  });
})();
