/**
 * ============================================================================
 * SITE SURVEY BOOKING CONFIGURATION — PHASE 2 LIVE GOOGLE CALENDAR & SHEET SYNC
 * ============================================================================
 * Pure Vanilla JS (no ES modules) — works directly on file:// and GitHub Pages.
 * Exposes window.BOOKING_CONFIG globally.
 */
(function (global) {
  'use strict';

  var GOOGLE_SHEET_API_URL =
    'https://script.google.com/macros/s/AKfycbyJU19R0d77bE5PwF2MgnlqNTPDQIaotED4zJ7S2BjzQCSwQtk6U2uRMNPOwIUZAYI/exec';

  var OWNER_WHATSAPP_NUMBER = '918652168748';

  var SURVEY_TIME_SLOTS = [
    '10:00 AM',
    '11:30 AM',
    '02:00 PM',
    '04:00 PM',
    '05:30 PM',
  ];

  var DAY_NAMES = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  var MONTH_NAMES = [
    'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
    'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec',
  ];

  function generate14DaySchedule() {
    var today = new Date();
    var days = [];

    for (var offset = 0; offset < 14; offset++) {
      var d = new Date(today.getFullYear(), today.getMonth(), today.getDate() + offset);
      var m = String(d.getMonth() + 1);
      if (m.length < 2) m = '0' + m;
      var dayStr = String(d.getDate());
      if (dayStr.length < 2) dayStr = '0' + dayStr;

      var isoKey = d.getFullYear() + '-' + m + '-' + dayStr;
      var dayName = DAY_NAMES[d.getDay()];
      var monthName = MONTH_NAMES[d.getMonth()];
      var dayNum = d.getDate();

      days.push({
        offset: offset,
        isoKey: isoKey,
        dayName: dayName,
        monthName: monthName,
        dayNum: dayNum,
        fullLabel: dayName + ', ' + dayNum + ' ' + monthName + ' ' + d.getFullYear(),
      });
    }

    return days;
  }

  /**
   * Fetches live booked slots from Google Apps Script:
   * GET ${GOOGLE_SHEET_API_URL}?action=getBookedSlots
   * Expected response: { status: "success", bookedSlots: ["YYYY-MM-DD|10:00 AM", ...] }
   */
  function fetchLiveBookedSlots() {
    if (!GOOGLE_SHEET_API_URL || typeof fetch !== 'function') {
      return Promise.resolve({ ok: false, bookedSlots: [] });
    }

    var url =
      GOOGLE_SHEET_API_URL +
      '?action=getBookedSlots&_ts=' +
      encodeURIComponent(String(Date.now()));

    return fetch(url, { method: 'GET' })
      .then(function (res) {
        if (!res.ok) throw new Error('HTTP ' + res.status);
        return res.json();
      })
      .then(function (data) {
        if (data && data.status === 'success' && Array.isArray(data.bookedSlots)) {
          return { ok: true, bookedSlots: data.bookedSlots };
        }
        return { ok: false, bookedSlots: [] };
      })
      .catch(function () {
        return { ok: false, bookedSlots: [] };
      });
  }

  /**
   * Books a slot in real time via Google Apps Script POST:
   * Uses text/plain;charset=utf-8 to avoid CORS preflight on file:// and GitHub Pages.
   */
  function bookSlotInSheet(payload) {
    if (!GOOGLE_SHEET_API_URL || typeof fetch !== 'function') {
      return Promise.resolve({ status: 'error', message: 'Network API unavailable.' });
    }

    var body = {
      action: 'bookSlot',
      date: payload.date,
      timeSlot: payload.timeSlot,
      name: payload.name,
      phone: payload.phone,
      city: payload.city,
      monthlyBill: payload.monthlyBill,
    };

    return fetch(GOOGLE_SHEET_API_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify(body),
    })
      .then(function (res) {
        if (!res.ok) throw new Error('HTTP ' + res.status);
        return res.json();
      })
      .catch(function () {
        return {
          status: 'network_error',
          message: 'Could not reach the live calendar server. Please check your internet connection and try again.',
        };
      });
  }

  /**
   * Builds the pre-filled WhatsApp alert URL to OWNER_WHATSAPP_NUMBER.
   */
  function buildWhatsAppBookingUrl(data) {
    var msg =
      'New Solar Site Visit Booked!\n' +
      'Name: ' + data.name + '\n' +
      'Phone: ' + data.phone + '\n' +
      'Location: ' + data.city + '\n' +
      'Date: ' + data.date + '\n' +
      'Time Slot: ' + data.timeSlot + '\n' +
      'Est. Bill: ₹' + data.monthlyBill + '/month';

    return (
      'https://wa.me/' +
      OWNER_WHATSAPP_NUMBER +
      '?text=' +
      encodeURIComponent(msg)
    );
  }

  global.BOOKING_CONFIG = {
    GOOGLE_SHEET_API_URL: GOOGLE_SHEET_API_URL,
    OWNER_WHATSAPP_NUMBER: OWNER_WHATSAPP_NUMBER,
    WHATSAPP_NUMBER: OWNER_WHATSAPP_NUMBER,
    SURVEY_TIME_SLOTS: SURVEY_TIME_SLOTS,
    generate14DaySchedule: generate14DaySchedule,
    fetchLiveBookedSlots: fetchLiveBookedSlots,
    bookSlotInSheet: bookSlotInSheet,
    buildWhatsAppBookingUrl: buildWhatsAppBookingUrl,
  };
})(window);
