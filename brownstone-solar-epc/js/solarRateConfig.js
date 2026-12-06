/**
 * ============================================================================
 * SOLAR RATE & SUBSIDY CONFIGURATION — PHASE 2 LIVE GOOGLE SHEET INTEGRATION
 * ============================================================================
 * Pure Vanilla JS (no ES modules) — works directly on file:// and GitHub Pages.
 * Exposes window.SOLAR_CONFIG and window.SOLAR_RATE_CONFIG globally.
 */
(function (global) {
  'use strict';

  var SOLAR_CONFIG = {
    GOOGLE_SHEET_API_URL:
      'https://script.google.com/macros/s/AKfycbyJU19R0d77bE5PwF2MgnlqNTPDQIaotED4zJ7S2BjzQCSwQtk6U2uRMNPOwIUZAYI/exec',
    WHATSAPP_NUMBER: '918652168748',

    // Immediate Indian default fallback rates (overridden silently by Google Sheet GET on load)
    tariff_per_unit: 8,
    panel_wattage: 540,
    rate_1_to_2_kw: 60000,
    rate_3_to_5_kw: 58000,
    rate_6_plus_kw: 55000,
    units_per_kw_month: 120,

    // Additional engineering constants
    roof_area_sqft_per_kw: 90,
    commercial_tariff_multiplier: 1.35,
    co2_kg_per_unit: 0.82,
  };

  var CITY_DISCOM_OPTIONS = [
    { id: 'mumbai-adani', label: 'Mumbai — Adani Electricity (AEML)', tariffOffset: 0 },
    { id: 'mumbai-tata', label: 'Mumbai — Tata Power / BEST', tariffOffset: 0 },
    { id: 'maharashtra-msedcl', label: 'Thane / Navi Mumbai / Pune — MSEDCL', tariffOffset: 0 },
    { id: 'nashik-nagpur-msedcl', label: 'Nashik / Aurangabad / Nagpur — MSEDCL', tariffOffset: 0 },
    { id: 'gujarat-discom', label: 'Surat / Ahmedabad / Vadodara — UGVCL / DGVCL / Torrent', tariffOffset: 0 },
  ];

  var PM_SURYA_GHAR_SUBSIDY_TABLE = [
    { kw: 1, panels540W: 2, roofAreaSqFt: 90, approxAnnualUnits: 1440, subsidyInr: 30000 },
    { kw: 2, panels540W: 4, roofAreaSqFt: 180, approxAnnualUnits: 2880, subsidyInr: 60000 },
    { kw: 3, panels540W: 6, roofAreaSqFt: 270, approxAnnualUnits: 4320, subsidyInr: 78000 },
    { kw: 5, panels540W: 10, roofAreaSqFt: 450, approxAnnualUnits: 7200, subsidyInr: 78000 },
  ];

  function getRatePerKw(systemKw) {
    if (systemKw <= 2) return Number(SOLAR_CONFIG.rate_1_to_2_kw) || 60000;
    if (systemKw <= 5) return Number(SOLAR_CONFIG.rate_3_to_5_kw) || 58000;
    return Number(SOLAR_CONFIG.rate_6_plus_kw) || 55000;
  }

  function calculatePmSuryaGharSubsidy(segment, systemKw) {
    if (segment !== 'residential') return 0;
    if (systemKw <= 0) return 0;
    if (systemKw <= 1) return 30000;
    if (systemKw <= 2) return 60000;
    return 78000;
  }

  function calculateSolarEstimate(params) {
    var segment = params.segment || 'residential';
    var safeBill = Math.max(500, Number(params.monthlyBillInr) || 0);
    var discom = CITY_DISCOM_OPTIONS[0];

    for (var i = 0; i < CITY_DISCOM_OPTIONS.length; i++) {
      if (CITY_DISCOM_OPTIONS[i].id === params.cityDiscomId) {
        discom = CITY_DISCOM_OPTIONS[i];
        break;
      }
    }

    var baseTariff = Number(SOLAR_CONFIG.tariff_per_unit) || 8;
    var tariff =
      segment === 'commercial'
        ? Number((baseTariff * SOLAR_CONFIG.commercial_tariff_multiplier).toFixed(1))
        : baseTariff;

    var monthlyUnitsPerKw = Number(SOLAR_CONFIG.units_per_kw_month) || 120;
    var panelWattage = Number(SOLAR_CONFIG.panel_wattage) || 540;
    var monthlyUnitsConsumed = safeBill / tariff;

    var rawKw = monthlyUnitsConsumed / monthlyUnitsPerKw;
    var minKw = segment === 'commercial' ? 5 : 1;
    var recommendedKw = Math.max(minKw, Math.ceil(rawKw));

    var exactPanels540W = Math.ceil((recommendedKw * 1000) / panelWattage);
    var roofAreaSqFt = recommendedKw * SOLAR_CONFIG.roof_area_sqft_per_kw;

    var ratePerKw = getRatePerKw(recommendedKw);
    var grossCostInr = recommendedKw * ratePerKw;
    var subsidyInr = calculatePmSuryaGharSubsidy(segment, recommendedKw);
    var netCostInr = Math.max(0, grossCostInr - subsidyInr);

    var annualGenerationUnits = Math.round(recommendedKw * monthlyUnitsPerKw * 12);
    var annualSavingsInr = Math.round(annualGenerationUnits * tariff);
    var paybackYears =
      annualSavingsInr > 0 ? Number((netCostInr / annualSavingsInr).toFixed(1)) : 0;
    var lifetimeSavings25YrInr = Math.round(annualSavingsInr * 25 * 0.92);
    var annualCo2OffsetTons = Number(
      ((annualGenerationUnits * SOLAR_CONFIG.co2_kg_per_unit) / 1000).toFixed(1)
    );

    return {
      segment: segment,
      discomLabel: discom.label,
      tariffPerUnit: tariff,
      monthlyBillInr: safeBill,
      recommendedKw: recommendedKw,
      exactPanels540W: exactPanels540W,
      panelWattage: panelWattage,
      roofAreaSqFt: roofAreaSqFt,
      ratePerKw: ratePerKw,
      grossCostInr: grossCostInr,
      subsidyInr: subsidyInr,
      netCostInr: netCostInr,
      annualGenerationUnits: annualGenerationUnits,
      annualSavingsInr: annualSavingsInr,
      paybackYears: paybackYears,
      lifetimeSavings25YrInr: lifetimeSavings25YrInr,
      annualCo2OffsetTons: annualCo2OffsetTons,
    };
  }

  /**
   * Fetches live rate overrides via GET from GOOGLE_SHEET_API_URL on page load.
   * Silently falls back to local defaults if offline or if the request errors.
   */
  function syncLiveRates(onUpdated) {
    var apiUrl = SOLAR_CONFIG.GOOGLE_SHEET_API_URL;
    if (!apiUrl || typeof fetch !== 'function') return;

    fetch(apiUrl, { method: 'GET' })
      .then(function (res) {
        if (!res.ok) throw new Error('Non-OK response');
        return res.json();
      })
      .then(function (payload) {
        if (!payload || typeof payload !== 'object') return;
        var src = payload.rates || payload.data || payload;
        var numericKeys = [
          'tariff_per_unit',
          'panel_wattage',
          'rate_1_to_2_kw',
          'rate_3_to_5_kw',
          'rate_6_plus_kw',
          'units_per_kw_month',
        ];
        var updated = false;
        numericKeys.forEach(function (key) {
          var val = Number(src[key]);
          if (!isNaN(val) && val > 0) {
            SOLAR_CONFIG[key] = val;
            updated = true;
          }
        });
        if (updated && typeof onUpdated === 'function') {
          onUpdated(SOLAR_CONFIG);
        }
      })
      .catch(function () {
        // Silently retain local Indian default fallback rates
      });
  }

  /**
   * Saves lead details + Base64 PDF copy to Google Sheet & Google Drive via Apps Script POST.
   * Uses text/plain;charset=utf-8 to avoid CORS preflight failures on file:// & GitHub Pages.
   */
  function saveLeadAndPdfToSheet(leadPayload) {
    var apiUrl = SOLAR_CONFIG.GOOGLE_SHEET_API_URL;
    if (!apiUrl || typeof fetch !== 'function') {
      return Promise.resolve({ ok: false, skipped: true });
    }

    return fetch(apiUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify(leadPayload),
    })
      .then(function (res) {
        return { ok: res.ok };
      })
      .catch(function () {
        return { ok: false };
      });
  }

  function formatINR(amount) {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0,
    }).format(Number(amount) || 0);
  }

  function formatINRAscii(amount) {
    return 'Rs. ' + new Intl.NumberFormat('en-IN', { maximumFractionDigits: 0 }).format(Number(amount) || 0);
  }

  global.SOLAR_CONFIG = SOLAR_CONFIG;
  global.SOLAR_RATE_CONFIG = {
    SOLAR_CONFIG: SOLAR_CONFIG,
    GOOGLE_SHEET_API_URL: SOLAR_CONFIG.GOOGLE_SHEET_API_URL,
    WHATSAPP_NUMBER: SOLAR_CONFIG.WHATSAPP_NUMBER,
    CITY_DISCOM_OPTIONS: CITY_DISCOM_OPTIONS,
    PM_SURYA_GHAR_SUBSIDY_TABLE: PM_SURYA_GHAR_SUBSIDY_TABLE,
    calculateSolarEstimate: calculateSolarEstimate,
    syncLiveRates: syncLiveRates,
    saveLeadAndPdfToSheet: saveLeadAndPdfToSheet,
    formatINR: formatINR,
    formatINRAscii: formatINRAscii,
  };
})(window);
