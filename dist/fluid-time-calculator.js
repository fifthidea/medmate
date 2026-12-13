/*
 * MedMate - Fluid Time Calculator
 * محاسبه حجم سرم مورد نیاز در یک بازه زمانی مشخص.
 * این فایل به‌صورت افزونه‌ی مستقل بعد از dist/app.bundle.js بارگذاری می‌شود
 * تا فایل bundle تولیدشده و منبع فعلی پروژه بدون تغییر باقی بمانند.
 */
(function () {
    'use strict';

    var translations = {
        'box.fluidTime': {
            fa: 'محاسبه میزان سرم در طی زمان',
            en: 'IV Fluid Volume Over Time'
        },
        'fluidTime.interval': {
            fa: 'بازه زمانی دریافت سرم:',
            en: 'Fluid administration interval:'
        },
        'fluidTime.from': {
            fa: 'از ساعت',
            en: 'From'
        },
        'fluidTime.to': {
            fa: 'تا ساعت',
            en: 'To'
        },
        'fluidTime.hour': {
            fa: 'ساعت',
            en: 'Hour'
        },
        'fluidTime.minute': {
            fa: 'دقیقه',
            en: 'Minute'
        },
        'fluidTime.hourPh': {
            fa: 'ساعت',
            en: 'HH'
        },
        'fluidTime.minutePh': {
            fa: 'دقیقه',
            en: 'MM'
        },
        'fluidTime.startHourAria': {
            fa: 'ساعت شروع',
            en: 'Start hour'
        },
        'fluidTime.startMinuteAria': {
            fa: 'دقیقه شروع',
            en: 'Start minute'
        },
        'fluidTime.endHourAria': {
            fa: 'ساعت پایان',
            en: 'End hour'
        },
        'fluidTime.endMinuteAria': {
            fa: 'دقیقه پایان',
            en: 'End minute'
        },
        'fluidTime.prescription': {
            fa: 'دستور تجویزی:',
            en: 'Prescribed order:'
        },
        'fluidTime.volume': {
            fa: 'حجم سرم در دستور (cc):',
            en: 'Prescribed fluid volume (cc):'
        },
        'fluidTime.volumePh': {
            fa: 'مثال: 1000',
            en: 'e.g. 1000'
        },
        'fluidTime.duration': {
            fa: 'مدت دستور (ساعت):',
            en: 'Prescribed duration (hours):'
        },
        'fluidTime.durationPh': {
            fa: 'مثال: 24',
            en: 'e.g. 24'
        },
        'fluidTime.overnightHint': {
            fa: 'اگر بازه از نیمه‌شب عبور کند، ساعت پایان مربوط به روز بعد در نظر گرفته می‌شود.',
            en: 'If the interval crosses midnight, the end time is treated as the following day.'
        },
        'fluidTime.resultVolume': {
            fa: 'حجم سرم مورد نیاز:',
            en: 'Required fluid volume:'
        },
        'fluidTime.resultDuration': {
            fa: 'مدت بازه:',
            en: 'Interval duration:'
        },
        'fluidTime.durationHours': {
            fa: '{hours} ساعت',
            en: '{hours} {unit}'
        },
        'fluidTime.durationMinutes': {
            fa: '{minutes} دقیقه',
            en: '{minutes} {unit}'
        },
        'fluidTime.durationBoth': {
            fa: '{hours} ساعت و {minutes} دقیقه',
            en: '{hours} {hoursUnit} and {minutes} {minutesUnit}'
        },
        'fluidTime.errorRequired': {
            fa: 'لطفاً تمام مقادیر را وارد کنید.',
            en: 'Please enter all values.'
        },
        'fluidTime.errorTime': {
            fa: 'ساعت باید عدد صحیح بین ۰ تا ۲۳ و دقیقه عدد صحیح بین ۰ تا ۵۹ باشد.',
            en: 'Hours must be whole numbers from 0 to 23, and minutes from 0 to 59.'
        },
        'fluidTime.errorPositive': {
            fa: 'حجم سرم و مدت دستور باید بزرگ‌تر از صفر باشند.',
            en: 'Fluid volume and prescribed duration must be greater than zero.'
        },
        'fluidTime.errorSameTime': {
            fa: 'زمان پایان نباید با زمان شروع یکسان باشد.',
            en: 'The end time must be different from the start time.'
        },
        'fluidTime.errorCalculation': {
            fa: 'محاسبه انجام نشد. لطفاً مقادیر واردشده را بررسی کنید.',
            en: 'Could not complete the calculation. Please check the entered values.'
        }
    };

    // Extend the existing dictionary before MedMate's DOMContentLoaded
    // translation pass runs. Existing language switching will then work too.
    window.TRANSLATIONS = window.TRANSLATIONS || {};
    Object.keys(translations).forEach(function (key) {
        window.TRANSLATIONS[key] = translations[key];
    });

    function t(key, vars) {
        if (window.MedMateI18n && typeof window.MedMateI18n.t === 'function') {
            return window.MedMateI18n.t(key, vars);
        }

        var language = document.documentElement.lang === 'en' ? 'en' : 'fa';
        var template = (translations[key] && (translations[key][language] || translations[key].fa)) || key;
        if (vars) {
            template = template.replace(/\{(\w+)\}/g, function (match, name) {
                return vars[name] === undefined ? match : String(vars[name]);
            });
        }
        return template;
    }

    function getNumber(id) {
        var element = document.getElementById(id);
        if (!element || element.value.trim() === '') return null;
        var value = Number(element.value);
        return Number.isFinite(value) ? value : null;
    }

    function showError(resultElement, message) {
        resultElement.innerHTML = '<div class="error"></div>';
        resultElement.querySelector('.error').textContent = message;
    }

    function formatVolume(value) {
        var formatted = value.toFixed(3);
        // Keep 0.000 when a positive amount is smaller than the display precision.
        if (Number(formatted) === 0 && value > 0) return '0.000';
        return formatted.replace(/\.?0+$/, '');
    }

    function formatDuration(totalMinutes) {
        var hours = Math.floor(totalMinutes / 60);
        var minutes = totalMinutes % 60;

        if (hours > 0 && minutes > 0) {
            return t('fluidTime.durationBoth', {
                hours: hours,
                minutes: minutes,
                hoursUnit: hours === 1 ? 'hour' : 'hours',
                minutesUnit: minutes === 1 ? 'minute' : 'minutes'
            });
        }
        if (hours > 0) {
            return t('fluidTime.durationHours', {
                hours: hours,
                unit: hours === 1 ? 'hour' : 'hours'
            });
        }
        return t('fluidTime.durationMinutes', {
            minutes: minutes,
            unit: minutes === 1 ? 'minute' : 'minutes'
        });
    }

    window.calculateFluidTimeMain = function () {
        var result = document.getElementById('fluidTimeResult');
        if (!result) return;

        var startHour = getNumber('fluidTimeStartHour');
        var startMinute = getNumber('fluidTimeStartMinute');
        var endHour = getNumber('fluidTimeEndHour');
        var endMinute = getNumber('fluidTimeEndMinute');
        var prescribedVolume = getNumber('fluidTimeOrderVolume');
        var prescribedHours = getNumber('fluidTimeOrderHours');

        if ([startHour, startMinute, endHour, endMinute, prescribedVolume, prescribedHours].some(function (value) {
            return value === null;
        })) {
            showError(result, t('fluidTime.errorRequired'));
            return;
        }

        if (!Number.isInteger(startHour) || startHour < 0 || startHour > 23 ||
            !Number.isInteger(endHour) || endHour < 0 || endHour > 23 ||
            !Number.isInteger(startMinute) || startMinute < 0 || startMinute > 59 ||
            !Number.isInteger(endMinute) || endMinute < 0 || endMinute > 59) {
            showError(result, t('fluidTime.errorTime'));
            return;
        }

        if (prescribedVolume <= 0 || prescribedHours <= 0) {
            showError(result, t('fluidTime.errorPositive'));
            return;
        }

        var startTotalMinutes = (startHour * 60) + startMinute;
        var endTotalMinutes = (endHour * 60) + endMinute;

        // If the end time is earlier than the start time, the interval crosses midnight.
        if (endTotalMinutes < startTotalMinutes) {
            endTotalMinutes += 24 * 60;
        }

        var intervalMinutes = endTotalMinutes - startTotalMinutes;
        if (intervalMinutes <= 0) {
            showError(result, t('fluidTime.errorSameTime'));
            return;
        }

        // Required volume = prescribed volume × (actual interval / prescribed duration).
        var requiredVolume = prescribedVolume * intervalMinutes / (prescribedHours * 60);
        if (!Number.isFinite(requiredVolume) || requiredVolume <= 0) {
            showError(result, t('fluidTime.errorCalculation'));
            return;
        }

        var durationText = formatDuration(intervalMinutes);
        result.innerHTML =
            '<div class="fluid-time-result-content">' +
                '<div class="fluid-time-result-row">' +
                    '<span>' + t('fluidTime.resultVolume') + '</span>' +
                    '<strong><bdi dir="ltr">' + formatVolume(requiredVolume) + ' cc</bdi></strong>' +
                '</div>' +
                '<div class="fluid-time-result-row">' +
                    '<span>' + t('fluidTime.resultDuration') + '</span>' +
                    '<strong>' + durationText + '</strong>' +
                '</div>' +
            '</div>';

        if (typeof window.fixAllNumbers === 'function') {
            window.fixAllNumbers();
        }
    };

    function init() {
        var button = document.getElementById('calculateFluidTimeBtn');
        if (!button || button.dataset.fluidTimeBound === 'true') return;

        button.dataset.fluidTimeBound = 'true';
        button.addEventListener('click', function () {
            window.calculateFluidTimeMain();
            if (typeof window.fixAllNumbers === 'function') {
                window.fixAllNumbers();
            }
        });
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
})();
